import type { ComponentProps, ReactNode } from 'react'
import { Glass } from 'glisse'
import styles from './GlassSurface.module.css'

export type GlassPreset = 'default' | 'card'

type GlassSurfaceProps = Omit<ComponentProps<typeof Glass>, 'children' | 'className' | 'tint'> & {
  preset: GlassPreset
  children: ReactNode
  className?: string
}

/** Shared Figma-mapped liquid-glass surface presets. */
export default function GlassSurface({ preset, children, className, ...props }: GlassSurfaceProps) {
  return (
    <Glass
      {...props}
      className={[styles.surface, styles[preset], className].filter(Boolean).join(' ')}
      variant="regular"
      data-preset={preset}
    >
      {children}
    </Glass>
  )
}
