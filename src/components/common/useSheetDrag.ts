import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type RefObject, type WheelEvent as ReactWheelEvent } from 'react'

type SheetStops = { collapsed: number; expanded: number }
type DragInput = 'pointer' | 'touch'
type DragSession = {
  input: DragInput
  id: number
  startX: number
  startY: number
  lastX: number
  lastY: number
  startOffset: number
  pendingOffset: number
  expandedAtStart: boolean
  startedInScroller: boolean
  waitingForScrollerTop: boolean
  moved: boolean
  axis: 'undecided' | 'vertical' | 'horizontal'
  samples: Array<{ time: number; y: number }>
}

interface UseSheetDragOptions {
  expanded: boolean
  onExpandedChange: (expanded: boolean) => void
  getStops: (sheet: HTMLElement) => SheetStops
  /** Re-measure stops after profile, period, or calendar view changes. */
  layoutKey?: string | number
  scrollerRef?: RefObject<HTMLElement | null>
  /** Kept for existing callers; scroll position is checked by the shared gesture handler. */
  canDrag?: (expanded: boolean) => boolean
  enableWheel?: boolean
}

const DRAG_THRESHOLD = 8
const WHEEL_THRESHOLD = 40
const FLICK_VELOCITY = 0.45
const WHEEL_IDLE_MS = 240

function pageScale(element: HTMLElement) {
  return element.offsetWidth > 0 ? element.getBoundingClientRect().width / element.offsetWidth || 1 : 1
}

function clamp(value: number, first: number, second: number) {
  return Math.max(Math.min(first, second), Math.min(Math.max(first, second), value))
}

function progressForOffset(offset: number, stops: SheetStops) {
  const span = stops.expanded - stops.collapsed
  return span === 0 ? 0 : Math.max(0, Math.min(1, (offset - stops.collapsed) / span))
}

function eventElement(target: EventTarget | null) {
  return target instanceof Element ? target : null
}

/** Height of the app surface currently visible above Safari's collapsing browser chrome. */
export function getVisibleAppHeight(element: HTMLElement) {
  const appShell = element.closest<HTMLElement>('.appShell')
  const layoutHeight = appShell?.clientHeight ?? window.innerHeight
  if (!window.matchMedia('(max-width: 599px)').matches || !window.visualViewport) return layoutHeight

  const shellTop = appShell?.getBoundingClientRect().top ?? 0
  const viewportBottom = window.visualViewport.offsetTop + window.visualViewport.height
  return Math.max(0, Math.min(layoutHeight, viewportBottom - shellTop))
}

/** Convert a Figma screen-space sheet top into this sheet's local translate offset. */
export function getSheetOffsetForFigmaTop(element: HTMLElement, figmaTop: number) {
  const appShell = element.closest<HTMLElement>('.appShell')
  const shellRect = appShell?.getBoundingClientRect()
  const shellScale = appShell && shellRect && appShell.offsetWidth > 0
    ? shellRect.width / appShell.offsetWidth || 1
    : 1
  const transform = getComputedStyle(element).transform
  const currentOffset = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42
  const baseTop = ((element.getBoundingClientRect().top - (shellRect?.top ?? 0)) / shellScale) - currentOffset
  const statusBarHeight = Number.parseFloat(
    appShell ? getComputedStyle(appShell).getPropertyValue('--mira-status-bar-height') : '',
  ) || 0

  return figmaTop - statusBarHeight - baseTop
}

/** Place a collapsed sheet a Figma-measured distance below protected content. */
export function getSheetOffsetForProtectedBottom(
  element: HTMLElement,
  protectedSelector: string,
  gap: number,
  fallbackFigmaTop: number,
) {
  const appShell = element.closest<HTMLElement>('.appShell')
  const protectedElement = appShell?.querySelector<HTMLElement>(protectedSelector)
  const shellRect = appShell?.getBoundingClientRect()
  if (!appShell || !protectedElement || !shellRect) return getSheetOffsetForFigmaTop(element, fallbackFigmaTop)

  const shellScale = appShell.offsetWidth > 0 ? shellRect.width / appShell.offsetWidth || 1 : 1
  const transform = getComputedStyle(element).transform
  const currentOffset = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42
  const baseTop = ((element.getBoundingClientRect().top - shellRect.top) / shellScale) - currentOffset
  const protectedBottom = (protectedElement.getBoundingClientRect().bottom - shellRect.top) / shellScale

  return protectedBottom + gap - baseTop
}

/**
 * Shared, ref-driven sheet interaction. Pointer and touch gestures start from the
 * app surface; touch scrolling remains native until the inner scroller reaches 0.
 */
export function useSheetDrag<T extends HTMLElement = HTMLElement>({ expanded, onExpandedChange, getStops, layoutKey, scrollerRef, enableWheel = true }: UseSheetDragOptions) {
  const ref = useRef<T>(null)
  const expandedRef = useRef(expanded)
  const onExpandedChangeRef = useRef(onExpandedChange)
  const getStopsRef = useRef(getStops)
  const enableWheelRef = useRef(enableWheel)
  const suppressClick = useRef(false)
  expandedRef.current = expanded
  onExpandedChangeRef.current = onExpandedChange
  getStopsRef.current = getStops
  enableWheelRef.current = enableWheel

  const [dragging, setDragging] = useState(false)
  const [layoutVersion, setLayoutVersion] = useState(0)

  const currentStops = useCallback(() => {
    const sheet = ref.current
    return sheet ? getStopsRef.current(sheet) : { collapsed: 0, expanded: 0 }
  }, [])

  const targetOffset = useCallback(() => {
    const stops = currentStops()
    return expandedRef.current ? stops.expanded : stops.collapsed
  }, [currentStops])

  useLayoutEffect(() => {
    const sheet = ref.current
    if (!sheet || dragging) return
    const offset = targetOffset()
    if (sheet.dataset.sheetMounted !== 'true') {
      // Start at the collapsed or expanded stop without animating in from zero.
      sheet.style.transition = 'none'
      sheet.style.setProperty('--sheet-offset', `${offset}px`)
      sheet.dataset.sheetMounted = 'true'
      void sheet.offsetHeight
      sheet.style.transition = ''
    } else {
      sheet.style.setProperty('--sheet-offset', `${offset}px`)
    }
    const surface = sheet.closest<HTMLElement>('.homeScroll') ?? sheet.closest<HTMLElement>('.appShell')
    const stops = currentStops()
    surface?.style.setProperty('--sheet-progress', String(progressForOffset(offset, stops)))
  }, [currentStops, dragging, expanded, layoutKey, layoutVersion, targetOffset])

  // Re-measure after layout-key animations have reached their final geometry.
  // getBoundingClientRect includes transforms, so measuring during an entrance
  // scale/slide would bake a transient position into the collapsed stop.
  useEffect(() => {
    const timer = window.setTimeout(() => setLayoutVersion((version) => version + 1), 360)
    return () => window.clearTimeout(timer)
  }, [expanded, layoutKey])

  useEffect(() => {
    const sheet = ref.current
    const root = sheet?.closest<HTMLElement>('.appShell')
    if (!sheet || !root) return

    const surface = sheet.closest<HTMLElement>('.homeScroll') ?? root
    let activeDrag = false
    let wheelDirection: 'expand' | 'collapse' | null = null
    let wheelAmount = 0
    let wheelLastTime = 0
    let wheelTimer: number | undefined
    let clickTimer: number | undefined
    let frame: number | null = null
    const session = { current: null as DragSession | null }

    const stopsNow = () => getStopsRef.current(sheet)
    const setSheetDragging = (next: boolean) => {
      if (activeDrag === next) return
      activeDrag = next
      setDragging(next)
      if (next) surface.setAttribute('data-sheet-dragging', 'true')
      else surface.removeAttribute('data-sheet-dragging')
    }

    const paintOffset = (offset: number) => {
      sheet.style.setProperty('--sheet-offset', `${offset}px`)
      surface.style.setProperty('--sheet-progress', String(progressForOffset(offset, stopsNow())))
    }

    const requestExpanded = (next: boolean) => {
      expandedRef.current = next
      onExpandedChangeRef.current(next)
    }

    const clearWheel = () => {
      wheelDirection = null
      wheelAmount = 0
      if (wheelTimer !== undefined) window.clearTimeout(wheelTimer)
      wheelTimer = undefined
    }

    const begin = (input: DragInput, id: number, x: number, y: number, time: number, target: EventTarget | null) => {
      if (session.current) return
      const targetNode = eventElement(target)
      if (!targetNode || targetNode.closest('nav, [role="tablist"]')) return
      const stops = stopsNow()
      const isExpanded = expandedRef.current
      const scroller = scrollerRef?.current ?? null
      const startedInScroller = !!(scroller && scroller.contains(targetNode))
      const offset = isExpanded ? stops.expanded : stops.collapsed
      session.current = {
        input,
        id,
        startX: x,
        startY: y,
        lastX: x,
        lastY: y,
        startOffset: offset,
        pendingOffset: offset,
        expandedAtStart: isExpanded,
        startedInScroller,
        waitingForScrollerTop: isExpanded && startedInScroller && (scroller?.scrollTop ?? 0) > 0,
        moved: false,
        axis: 'undecided',
        samples: [{ time, y }],
      }
    }

    const chooseAxis = (current: DragSession, x: number, y: number, scale: number) => {
      if (current.axis !== 'undecided') return current.axis
      const deltaX = (x - current.startX) / scale
      const deltaY = (y - current.startY) / scale
      if (Math.abs(deltaX) > DRAG_THRESHOLD && Math.abs(deltaX) >= Math.abs(deltaY)) {
        current.axis = 'horizontal'
        session.current = null
        return 'horizontal'
      }
      if (Math.abs(deltaY) > DRAG_THRESHOLD && Math.abs(deltaY) > Math.abs(deltaX)) current.axis = 'vertical'
      return current.axis
    }

    const applySheetMove = (current: DragSession, x: number, y: number, time: number, scale: number) => {
      const axis = chooseAxis(current, x, y, scale)
      const deltaY = (y - current.startY) / scale
      if (axis !== 'vertical') return false
      if (!current.expandedAtStart && deltaY >= 0) return true
      if (current.expandedAtStart && deltaY <= 0 && !current.moved) return false
      const scroller = scrollerRef?.current
      if (current.expandedAtStart && !current.moved && (scroller?.scrollTop ?? 0) > 0) return false

      current.moved = true
      current.samples.push({ time, y })
      if (current.samples.length > 6) current.samples.shift()
      const stops = stopsNow()
      current.pendingOffset = clamp(current.startOffset + deltaY, stops.collapsed, stops.expanded)
      setSheetDragging(true)
      if (frame === null) frame = requestAnimationFrame(() => {
        frame = null
        const latest = session.current
        if (latest?.moved) paintOffset(latest.pendingOffset)
      })
      return true
    }

    const rebaseAtScrollerTop = (current: DragSession, x: number, y: number, overrun: number, time: number) => {
      const stops = stopsNow()
      current.startX = x
      current.startY = y - overrun
      current.lastX = x
      current.lastY = y
      current.startOffset = stops.expanded
      current.pendingOffset = stops.expanded
      current.waitingForScrollerTop = false
      current.axis = 'undecided'
      current.samples = [{ time, y: current.startY }]
    }

    const moveTouch = (event: TouchEvent) => {
      const current = session.current
      if (!current || current.input !== 'touch') return
      const touch = Array.from(event.changedTouches).find((item) => item.identifier === current.id)
      if (!touch) return
      const scale = pageScale(sheet)
      const scroller = scrollerRef?.current
      if (chooseAxis(current, touch.clientX, touch.clientY, scale) === 'horizontal') return

      if (current.expandedAtStart && current.startedInScroller && !current.moved && scroller) {
        const stepY = (touch.clientY - current.lastY) / scale
        if (current.waitingForScrollerTop || (scroller.scrollTop > 0 && stepY >= 0)) {
          const scrollTop = scroller.scrollTop
          const wouldReachTop = stepY > 0 && scrollTop - stepY <= 0
          if (wouldReachTop) {
            event.preventDefault()
            const overrun = Math.max(0, stepY - scrollTop)
            scroller.scrollTop = 0
            rebaseAtScrollerTop(current, touch.clientX, touch.clientY, overrun * scale, event.timeStamp)
            if (applySheetMove(current, touch.clientX, touch.clientY, event.timeStamp, scale)) event.preventDefault()
            return
          }
          if (scrollTop > 0) {
            current.lastX = touch.clientX
            current.lastY = touch.clientY
            return
          }
          current.waitingForScrollerTop = false
        }
      }

      const handled = applySheetMove(current, touch.clientX, touch.clientY, event.timeStamp, scale)
      if (handled && (current.moved || !current.expandedAtStart)) event.preventDefault()
      current.lastX = touch.clientX
      current.lastY = touch.clientY
    }

    const movePointer = (event: PointerEvent) => {
      const current = session.current
      if (!current || current.input !== 'pointer' || current.id !== event.pointerId) return
      const scale = pageScale(sheet)
      const scroller = scrollerRef?.current
      const stepY = (event.clientY - current.lastY) / scale
      if (chooseAxis(current, event.clientX, event.clientY, scale) === 'horizontal') return

      if (current.expandedAtStart && current.startedInScroller && !current.moved && scroller) {
        if (scroller.scrollTop > 0) {
          if (stepY >= 0) {
            const before = scroller.scrollTop
            const after = before - stepY
            scroller.scrollTop = Math.max(0, after)
            if (after <= 0) {
              const overrun = Math.max(0, -after)
              rebaseAtScrollerTop(current, event.clientX, event.clientY, overrun * scale, event.timeStamp)
              const handled = applySheetMove(current, event.clientX, event.clientY, event.timeStamp, scale)
              if (handled && current.moved) event.preventDefault()
              return
            }
            current.lastX = event.clientX
            current.lastY = event.clientY
            return
          }
          if (stepY < 0) {
            scroller.scrollTop += -stepY
            current.lastX = event.clientX
            current.lastY = event.clientY
            return
          }
        } else if (!current.moved && stepY < 0) {
          scroller.scrollTop += -stepY
          current.lastX = event.clientX
          current.lastY = event.clientY
          return
        }
      }

      const handled = applySheetMove(current, event.clientX, event.clientY, event.timeStamp, scale)
      if (handled && current.moved) event.preventDefault()
      current.lastX = event.clientX
      current.lastY = event.clientY
    }

    const settle = (current: DragSession) => {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      if (!current.moved) {
        session.current = null
        return
      }
      suppressClick.current = true
      if (clickTimer !== undefined) window.clearTimeout(clickTimer)
      clickTimer = window.setTimeout(() => { suppressClick.current = false }, 300)
      const first = current.samples[0]
      const last = current.samples[current.samples.length - 1]
      const velocity = (last.y - first.y) / Math.max(1, last.time - first.time) / pageScale(sheet)
      const stops = stopsNow()
      const low = Math.min(stops.collapsed, stops.expanded)
      const high = Math.max(stops.collapsed, stops.expanded)
      const nextOffset = Math.abs(velocity) > FLICK_VELOCITY
        ? (velocity > 0 ? high : low)
        : (Math.abs(current.pendingOffset - low) <= Math.abs(current.pendingOffset - high) ? low : high)
      const nextExpanded = Math.abs(nextOffset - stops.expanded) < Math.abs(nextOffset - stops.collapsed)
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (reducedMotion) sheet.style.transition = 'none'
      paintOffset(nextOffset)
      session.current = null
      setSheetDragging(false)
      expandedRef.current = nextExpanded
      onExpandedChangeRef.current(nextExpanded)
      if (reducedMotion) requestAnimationFrame(() => { sheet.style.transition = '' })
      requestAnimationFrame(() => {
        if (ref.current) paintOffset(nextOffset)
      })
    }

    const endPointer = (event: PointerEvent) => {
      const current = session.current
      if (!current || current.input !== 'pointer' || current.id !== event.pointerId) return
      settle(current)
    }

    const endTouch = (event: TouchEvent) => {
      const current = session.current
      if (!current || current.input !== 'touch') return
      if (![...event.changedTouches].some((touch) => touch.identifier === current.id)) return
      settle(current)
    }

    const startPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !event.isPrimary || event.button !== 0) return
      begin('pointer', event.pointerId, event.clientX, event.clientY, event.timeStamp, event.target)
    }

    const startTouch = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        session.current = null
        return
      }
      const touch = event.touches[0]
      begin('touch', touch.identifier, touch.clientX, touch.clientY, event.timeStamp, event.target)
    }

    const captureClick = (event: MouseEvent) => {
      if (!suppressClick.current) return
      event.preventDefault()
      event.stopPropagation()
      suppressClick.current = false
    }

    const handleWheel = (event: WheelEvent) => {
      if (!enableWheelRef.current || Math.abs(event.deltaY) < 1) return
      const isExpanded = expandedRef.current
      const scroller = scrollerRef?.current
      const inScroller = !!(scroller && event.target instanceof Node && scroller.contains(event.target))
      let direction: 'expand' | 'collapse' | null = null
      if (!isExpanded) direction = event.deltaY > 0 ? 'expand' : null
      else if (event.deltaY < 0 && (!inScroller || (scroller?.scrollTop ?? 0) <= 0)) direction = 'collapse'

      if (!isExpanded || direction) event.preventDefault()
      if (!direction) {
        clearWheel()
        return
      }

      const now = event.timeStamp
      if (direction !== wheelDirection || now - wheelLastTime > WHEEL_IDLE_MS) wheelAmount = 0
      wheelDirection = direction
      wheelLastTime = now
      wheelAmount += Math.abs(event.deltaY)
      if (wheelTimer !== undefined) window.clearTimeout(wheelTimer)
      if (clickTimer !== undefined) window.clearTimeout(clickTimer)
      wheelTimer = window.setTimeout(clearWheel, WHEEL_IDLE_MS)
      if (wheelAmount >= WHEEL_THRESHOLD) {
        clearWheel()
        requestExpanded(direction === 'expand')
      }
    }

    const handleResize = () => setLayoutVersion((version) => version + 1)
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(handleResize)
    observer?.observe(root)
    const visualViewport = window.visualViewport
    window.addEventListener('resize', handleResize)
    visualViewport?.addEventListener('resize', handleResize)
    visualViewport?.addEventListener('scroll', handleResize)

    root.addEventListener('pointerdown', startPointer)
    window.addEventListener('pointermove', movePointer, { passive: false })
    window.addEventListener('pointerup', endPointer)
    window.addEventListener('pointercancel', endPointer)
    root.addEventListener('touchstart', startTouch, { passive: true })
    root.addEventListener('touchmove', moveTouch, { passive: false })
    root.addEventListener('touchend', endTouch)
    root.addEventListener('touchcancel', endTouch)
    root.addEventListener('wheel', handleWheel, { passive: false })
    root.addEventListener('click', captureClick, true)

    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', handleResize)
      visualViewport?.removeEventListener('resize', handleResize)
      visualViewport?.removeEventListener('scroll', handleResize)
      root.removeEventListener('pointerdown', startPointer)
      window.removeEventListener('pointermove', movePointer)
      window.removeEventListener('pointerup', endPointer)
      window.removeEventListener('pointercancel', endPointer)
      root.removeEventListener('touchstart', startTouch)
      root.removeEventListener('touchmove', moveTouch)
      root.removeEventListener('touchend', endTouch)
      root.removeEventListener('touchcancel', endTouch)
      root.removeEventListener('wheel', handleWheel)
      root.removeEventListener('click', captureClick, true)
      if (wheelTimer !== undefined) window.clearTimeout(wheelTimer)
      if (frame !== null) cancelAnimationFrame(frame)
      session.current = null
      surface.removeAttribute('data-sheet-dragging')
      surface.style.removeProperty('--sheet-progress')
    }
  }, [scrollerRef])

  const onPointerDown = useCallback((_event: ReactPointerEvent<HTMLButtonElement>) => {}, [])
  const onPointerMove = useCallback((_event: ReactPointerEvent<HTMLButtonElement>) => {}, [])
  const onPointerUp = useCallback((_event: ReactPointerEvent<HTMLButtonElement>) => {}, [])
  const onPointerCancel = useCallback((_event: ReactPointerEvent<HTMLButtonElement>) => {}, [])
  const onWheel = useCallback((_event: ReactWheelEvent<HTMLElement>) => {}, [])
  const onClickCapture = useCallback((_event: ReactMouseEvent<HTMLElement>) => {}, [])

  return {
    ref,
    dragging,
    style: { '--sheet-offset': `${targetOffset()}px` } as CSSProperties,
    // Compatibility while screen lanes remove the old handle-only wiring.
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
    onClickCapture,
    onWheel,
  }
}
