import CalendarDays from '../../assets/icons/calendar-days.svg?react'
import EyeDrop from '../../assets/icons/eye-drop.svg?react'
import Hospital from '../../assets/icons/hospital.svg?react'
import LampDesk from '../../assets/icons/lamp-desk.svg?react'
import ScanLine from '../../assets/icons/scan-line.svg?react'
import Smartphone from '../../assets/icons/smartphone.svg?react'
import Setting from '../../assets/icons/setting.svg?react'
import Tablet from '../../assets/icons/tablet.svg?react'

const icons = {
  'calendar-days': CalendarDays,
  'eye-drop': EyeDrop,
  hospital: Hospital,
  'lamp-desk': LampDesk,
  'scan-line': ScanLine,
  setting: Setting,
  smartphone: Smartphone,
  tablet: Tablet,
} as const

export type IconName = keyof typeof icons

type IconProps = {
  name: IconName
  className?: string
  title?: string
}

/** Shared wrapper for the Figma-exported 24×24 SVG icons. */
export function Icon({ name, className, title }: IconProps) {
  const SvgIcon = icons[name]

  return (
    <SvgIcon
      className={className}
      focusable="false"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    />
  )
}
