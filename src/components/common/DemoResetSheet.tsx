import { useMiraStore } from '../../store/useMiraStore'
import Pressable from './Pressable'
import Sheet from './Sheet'
import styles from './DemoResetSheet.module.css'

export default function DemoResetSheet({ open, onClose, onReset }: {
  open: boolean
  onClose: () => void
  onReset?: () => void
}) {
  const resetDemo = useMiraStore((state) => state.resetDemo)

  return (
    <Sheet open={open} onClose={onClose} title="デモデータをリセット">
      <p>点眼記録・予約・メモなどを初期状態に戻しますか？</p>
      <div className={styles.actions}>
        <Pressable onClick={onClose}>キャンセル</Pressable>
        <Pressable onClick={() => { resetDemo(); onReset?.(); onClose() }}>初期状態に戻す</Pressable>
      </div>
    </Sheet>
  )
}
