import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import styles from './Sheet.module.css'

const EXIT_MS_VAR = '--mira-dur-slow'

function readDurationMs(el: HTMLElement | null): number {
  if (!el) return 0
  const raw = getComputedStyle(el).getPropertyValue(EXIT_MS_VAR).trim()
  return raw.endsWith('ms') ? parseFloat(raw) : raw.endsWith('s') ? parseFloat(raw) * 1000 : 0
}

function shellElement(): HTMLElement {
  return (document.querySelector('main.appShell') as HTMLElement | null) ?? document.body
}

export interface SheetProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  /** Accessible label when there is no visible title. */
  label?: string
}

/**
 * M04: bottom sheet / modal. Slides up (dur-slow, ease-sheet) over a fading scrim.
 * Closes on scrim tap, Escape, or a downward swipe on the handle/header.
 */
export function Sheet({ open, onClose, title, children, label }: SheetProps) {
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  const [dragY, setDragY] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ startY: number; startT: number } | null>(null)

  useEffect(() => {
    if (open) {
      setMounted(true)
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
      return () => cancelAnimationFrame(id)
    }
    setShown(false)
    const ms = readDurationMs(rootRef.current)
    const id = window.setTimeout(() => setMounted(false), ms + 30)
    return () => window.clearTimeout(id)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const onPointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
    drag.current = { startY: event.clientY, startT: event.timeStamp }
    event.currentTarget.setPointerCapture(event.pointerId)
  }, [])
  const onPointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    setDragY(Math.max(0, event.clientY - drag.current.startY))
  }, [])
  const onPointerUp = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const d = drag.current
      drag.current = null
      if (!d) return
      const dy = event.clientY - d.startY
      const velocity = dy / Math.max(1, event.timeStamp - d.startT) // px/ms
      setDragY(0)
      if (dy > 80 || velocity > 0.6) onClose()
    },
    [onClose],
  )

  if (!mounted) return null

  return createPortal(
    <div ref={rootRef} className={`${styles.root} ${shown ? styles.shown : ''}`} role="presentation">
      <div className={styles.scrim} onClick={onClose} aria-hidden="true" />
      <div
        className={`${styles.panel} ${dragY > 0 ? styles.dragging : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title ?? label}
        style={dragY > 0 ? { transform: `translateY(${dragY}px)` } : undefined}
      >
        <div
          className={styles.grabber}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <span className={styles.handle} />
          {title && <h2 className={styles.title}>{title}</h2>}
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </div>,
    shellElement(),
  )
}

export interface SubScreenProps {
  /** Called after the exit animation finishes. */
  onClosed: () => void
  children: (requestClose: () => void) => ReactNode
}

/**
 * M03: sub-screen enter/exit. Slides in from the right and out to the right (dur-slow, ease-out).
 * Children receive `requestClose` which plays the exit and then calls `onClosed`.
 */
export function SubScreen({ onClosed, children }: SubScreenProps) {
  const [leaving, setLeaving] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const requestClose = useCallback(() => {
    if (leaving) return
    setLeaving(true)
    window.setTimeout(onClosed, readDurationMs(ref.current) + 20)
  }, [leaving, onClosed])

  return (
    <div ref={ref} className={`${styles.screen} ${leaving ? styles.screenOut : styles.screenIn}`}>
      {children(requestClose)}
    </div>
  )
}

export default Sheet
