/** JavaScript counterparts of the shared CSS motion tokens. */
const easeOutPoints = [0.22, 1, 0.36, 1] as const

export const motionDurationMs = {
  fast: 150,
  base: 250,
  slow: 400,
  draw: 900,
  figmaSpring: 645.56,
  todoStagger: 40,
} as const

export const motionEasing = {
  out: `cubic-bezier(${easeOutPoints.join(', ')})`,
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  sheet: 'cubic-bezier(0.32, 0.72, 0, 1)',
  figmaSpring: 'linear(0, 0.3061 10%, 0.6502 20%, 0.8436 30%, 0.9342 40%, 0.9734 50%, 0.9895 60%, 0.996 70%, 0.9986 80%, 0.9996 90%, 1)',
} as const

export function easeOutProgress(progress: number) {
  if (progress <= 0 || progress >= 1) return Math.max(0, Math.min(1, progress))
  const [x1, y1, x2, y2] = easeOutPoints
  const cubic = (t: number, first: number, second: number) =>
    3 * (1 - t) ** 2 * t * first + 3 * (1 - t) * t ** 2 * second + t ** 3
  let low = 0
  let high = 1
  let parameter = progress
  for (let step = 0; step < 14; step += 1) {
    parameter = (low + high) / 2
    if (cubic(parameter, x1, x2) < progress) low = parameter
    else high = parameter
  }
  return cubic(parameter, y1, y2)
}

/** Use these values in CSS-in-JS so components can share the CSS token definitions. */
export const motionCss = {
  duration: {
    fast: 'var(--mira-dur-fast)',
    base: 'var(--mira-dur-base)',
    slow: 'var(--mira-dur-slow)',
    draw: 'var(--mira-dur-draw)',
    figmaSpring: 'var(--mira-dur-figma-spring)',
  },
  easing: {
    out: 'var(--mira-ease-out)',
    inOut: 'var(--mira-ease-inout)',
    sheet: 'var(--mira-ease-sheet)',
    figmaSpring: 'var(--mira-ease-figma-spring)',
  },
} as const
