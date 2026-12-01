import { forwardRef, type ButtonHTMLAttributes } from 'react'
import styles from './Pressable.module.css'

export interface PressableProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Disable the press scale (e.g. for destructive confirm buttons that should not bounce). */
  noPress?: boolean
}

/** M01: buttons and cards scale to 0.97 while pressed (dur-fast). Unstyled; style it via className. */
const Pressable = forwardRef<HTMLButtonElement, PressableProps>(function Pressable(
  { className, noPress, type = 'button', ...rest },
  ref,
) {
  const classes = [styles.pressable, noPress ? styles.noPress : '', className ?? ''].filter(Boolean).join(' ')
  return <button ref={ref} type={type} className={classes} {...rest} />
})

export default Pressable
