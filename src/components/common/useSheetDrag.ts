import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent as ReactPointerEvent, type RefObject, type WheelEvent } from 'react'

type SheetStops = { collapsed: number; expanded: number }
type DragSession = {
  pointerId: number
  startY: number
  startOffset: number
  samples: Array<{ time: number; y: number }>
  pendingOffset: number
  moved: boolean
}

interface UseSheetDragOptions {
  expanded: boolean
  onExpandedChange: (expanded: boolean) => void
  getStops: (sheet: HTMLElement) => SheetStops
  scrollerRef?: RefObject<HTMLElement | null>
  canDrag?: (expanded: boolean) => boolean
  enableWheel?: boolean
}

const DRAG_THRESHOLD = 6
const FLICK_VELOCITY = 0.45

function pageScale(element: HTMLElement) {
  return element.offsetWidth > 0 ? element.getBoundingClientRect().width / element.offsetWidth || 1 : 1
}

/** Shared, ref-driven drag behavior for the home and records sheets. */
export function useSheetDrag<T extends HTMLElement = HTMLElement>({ expanded, onExpandedChange, getStops, scrollerRef, canDrag, enableWheel = false }: UseSheetDragOptions) {
  const ref = useRef<T>(null)
  const drag = useRef<DragSession | null>(null)
  const raf = useRef<number | null>(null)
  const suppressClick = useRef(false)
  const mounted = useRef(false)
  const lastWheel = useRef(0)
  const getStopsRef = useRef(getStops)
  getStopsRef.current = getStops
  const [dragging, setDragging] = useState(false)
  const [layoutVersion, setLayoutVersion] = useState(0)

  const currentStops = () => {
    const sheet = ref.current
    return sheet ? getStopsRef.current(sheet) : { collapsed: 0, expanded: 0 }
  }
  const targetOffset = () => {
    const stops = currentStops()
    return expanded ? stops.expanded : stops.collapsed
  }

  useLayoutEffect(() => {
    const sheet = ref.current
    if (!sheet || dragging) return
    const offset = `${targetOffset()}px`
    if (!mounted.current) {
      // 初回は最初の位置へ直接置く（0px から滑り込む動きを出さない）
      mounted.current = true
      sheet.style.transition = 'none'
      sheet.style.setProperty('--sheet-offset', offset)
      void sheet.offsetHeight
      sheet.style.transition = ''
      return
    }
    sheet.style.setProperty('--sheet-offset', offset)
  }, [expanded, dragging, layoutVersion])

  useEffect(() => {
    const sheet = ref.current
    // position: fixed のシートは offsetParent が null になるので、アプリの外枠で代用する
    const parent = (sheet?.offsetParent ?? sheet?.closest('[data-screen]') ?? sheet?.parentElement) as HTMLElement | null
    if (!sheet || !parent || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setLayoutVersion((version) => version + 1))
    observer.observe(parent)
    return () => observer.disconnect()
  }, [])

  const flushMove = useCallback(() => {
    raf.current = null
    const session = drag.current
    const sheet = ref.current
    if (session && sheet) sheet.style.setProperty('--sheet-offset', `${session.pendingOffset}px`)
  }, [])

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLButtonElement>) => {
    if ((event.pointerType === 'mouse' && event.button > 0) || canDrag?.(expanded) === false) return
    const sheet = ref.current
    if (!sheet) return
    const stops = currentStops()
    const startOffset = expanded ? stops.expanded : stops.collapsed
    drag.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startOffset,
      samples: [{ time: event.timeStamp, y: event.clientY }],
      pendingOffset: startOffset,
      moved: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }, [canDrag, expanded])

  const onPointerMove = useCallback((event: ReactPointerEvent<HTMLButtonElement>) => {
    const session = drag.current
    const sheet = ref.current
    if (!session || session.pointerId !== event.pointerId || !sheet) return
    const scale = pageScale(sheet)
    const delta = (event.clientY - session.startY) / scale
    if (!session.moved) {
      if (Math.abs(delta) < DRAG_THRESHOLD) return
      session.moved = true
      setDragging(true)
    }
    session.samples.push({ time: event.timeStamp, y: event.clientY })
    if (session.samples.length > 6) session.samples.shift()
    const stops = currentStops()
    session.pendingOffset = Math.max(Math.min(stops.collapsed, stops.expanded), Math.min(Math.max(stops.collapsed, stops.expanded), session.startOffset + delta))
    if (raf.current === null) raf.current = requestAnimationFrame(flushMove)
  }, [flushMove])

  const settle = useCallback((session: DragSession) => {
    const sheet = ref.current
    if (!sheet) return
    if (raf.current !== null) cancelAnimationFrame(raf.current)
    raf.current = null
    if (!session.moved) {
      drag.current = null
      return
    }
    suppressClick.current = true
    window.setTimeout(() => { suppressClick.current = false }, 0)
    const first = session.samples[0]
    const last = session.samples[session.samples.length - 1]
    const velocity = (last.y - first.y) / Math.max(1, last.time - first.time) / pageScale(sheet)
    const stops = currentStops()
    const low = Math.min(stops.collapsed, stops.expanded)
    const high = Math.max(stops.collapsed, stops.expanded)
    let nextOffset = Math.abs(velocity) > FLICK_VELOCITY
      ? (velocity > 0 ? high : low)
      : (Math.abs(session.pendingOffset - low) <= Math.abs(session.pendingOffset - high) ? low : high)
    const nextExpanded = nextOffset === stops.expanded
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      sheet.style.setProperty('--sheet-offset', `${nextOffset}px`)
    }
    drag.current = null
    onExpandedChange(nextExpanded)
    setDragging(false)
    // Keep the snap even when the selected stop matches the previous React value.
    requestAnimationFrame(() => {
      const currentSheet = ref.current
      if (currentSheet) currentSheet.style.setProperty('--sheet-offset', `${nextOffset}px`)
    })
  }, [onExpandedChange])

  const onPointerUp = useCallback((event: ReactPointerEvent<HTMLButtonElement>) => {
    const session = drag.current
    if (!session || session.pointerId !== event.pointerId) return
    const stops = currentStops()
    const scale = ref.current ? pageScale(ref.current) : 1
    session.pendingOffset = Math.max(Math.min(stops.collapsed, stops.expanded), Math.min(Math.max(stops.collapsed, stops.expanded), session.startOffset + (event.clientY - session.startY) / scale))
    settle(session)
  }, [settle])

  const onPointerCancel = useCallback((event: ReactPointerEvent<HTMLButtonElement>) => {
    const session = drag.current
    if (!session || session.pointerId !== event.pointerId) return
    drag.current = null
    if (raf.current !== null) cancelAnimationFrame(raf.current)
    raf.current = null
    setDragging(false)
  }, [])

  const onClickCapture = useCallback((event: MouseEvent<HTMLElement>) => {
    if (!suppressClick.current) return
    event.stopPropagation()
    event.preventDefault()
  }, [])

  const onWheel = useCallback((event: WheelEvent<HTMLElement>) => {
    if (!enableWheel) return
    const now = event.timeStamp
    if (now - lastWheel.current < 400) return
    if (!expanded && event.deltaY > 4) {
      lastWheel.current = now
      onExpandedChange(true)
    } else if (expanded && event.deltaY < -4 && (scrollerRef?.current?.scrollTop ?? 0) <= 0) {
      lastWheel.current = now
      onExpandedChange(false)
    }
  }, [enableWheel, expanded, onExpandedChange, scrollerRef])

  const target = targetOffset()
  return {
    ref,
    dragging,
    style: { '--sheet-offset': `${target}px` } as CSSProperties,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
    onClickCapture,
    onWheel,
  }
}
