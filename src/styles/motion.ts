/** JavaScript counterparts of the motion CSS variables. Keep values aligned with motion.css. */
export const motionDurationMs = {
  fast: 150,
  base: 250,
  slow: 400,
  draw: 900,
} as const

export const motionEasing = {
  out: 'cubic-bezier(0.22, 1, 0.36, 1)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  sheet: 'cubic-bezier(0.32, 0.72, 0, 1)',
} as const

/** Use these values in CSS-in-JS so components can share the CSS token definitions. */
export const motionCss = {
  duration: {
    fast: 'var(--mira-dur-fast)',
    base: 'var(--mira-dur-base)',
    slow: 'var(--mira-dur-slow)',
    draw: 'var(--mira-dur-draw)',
  },
  easing: {
    out: 'var(--mira-ease-out)',
    inOut: 'var(--mira-ease-inout)',
    sheet: 'var(--mira-ease-sheet)',
  },
} as const
