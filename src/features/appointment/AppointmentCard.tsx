import Pressable from '../../components/common/Pressable'
import { useMiraStore } from '../../store/useMiraStore'
import { splitDateTime } from './format'
import styles from './AppointmentCard.module.css'

export const APPOINTMENT_EDIT_SCREEN_ID = 'appointment-edit'

/**
 * 眼科の予約 card (Figma PF 35443:93525). Shown inside the consultation tab.
 * Reads the active profile's next appointment from the store; the button opens the edit sub-screen.
 */
export function AppointmentCard({ onChange }: { onChange?: () => void }) {
  const profileId = useMiraStore((s) => s.activeProfileId)
  const appointments = useMiraStore((s) => s.appointments)
  const pushScreen = useMiraStore((s) => s.pushScreen)

  const next = appointments
    .filter((a) => a.profileId === profileId && a.status !== 'cancelled' && a.status !== 'done')
    .sort((a, b) => a.at.localeCompare(b.at))[0]

  const open = onChange ?? (() => pushScreen(APPOINTMENT_EDIT_SCREEN_ID))
  const when = next ? splitDateTime(next.at) : null

  return (
    <section className={styles.card} aria-label="眼科の予約">
      <div className={styles.row}>
        <div className={styles.photo} role="img" aria-label="さくら眼科の外観（仮枠）">
          <span>写真</span>
        </div>
        <div className={styles.info}>
          <p className={styles.kana}>かかりつけ</p>
          <p className={styles.clinic}>{next?.clinicName ?? 'さくら眼科'}</p>
          <p className={styles.doctor}>院長 佐々木真里／小児眼科</p>
          {when ? (
            <>
              <p className={styles.status}>
                <i aria-hidden="true" />
                {next!.type === 'online' ? '予約済み（オンライン）' : '予約済み'}
              </p>
              <p className={styles.datetime}>
                {when.label}
                <small>({when.weekday})</small> {when.time}
              </p>
            </>
          ) : (
            <p className={styles.none}>予約はありません</p>
          )}
        </div>
      </div>
      <Pressable className={styles.button} onClick={open}>
        {when ? '予約の変更' : '予約する'}
      </Pressable>
    </section>
  )
}

export default AppointmentCard
