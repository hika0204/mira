import type { ComponentProps, ReactNode } from 'react'
import { Button } from 'glisse'

type GlassButtonProps = Omit<ComponentProps<typeof Button>, 'children' | 'icon'> & {
  children: ReactNode
}

/** Figma icon-btn wrapper around Glisse's native glass Button. */
export default function GlassButton({ children, size = 'lg', style, ...buttonProps }: GlassButtonProps) {
  return (
    <Button
      {...buttonProps}
      icon={children}
      size={size}
      className={['mira-glass-default', buttonProps.className].filter(Boolean).join(' ')}
      style={{ width: 48, height: 48, borderRadius: 32, color: 'inherit', ...style }}
    />
  )
}
