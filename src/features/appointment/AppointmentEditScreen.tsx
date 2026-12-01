import { useMemo, useState } from 'react'
import Pressable from '../../components/common/Pressable'
import Sheet, { SubScreen } from '../../components/common/Sheet'
import { useMiraStore } from '../../store/useMiraStore'
import type { Appointment, ISODate } from '../../types'
import { dateFromDateTime, daysInMonth, dayOfWeek, startOfMonth } from '../../utils/date'
import { TIME_SLOTS, WEEKDAY_JA, longDateLabel, splitDateTime, toISODateTime } from './format'
import styles from './AppointmentEditScreen.module.css'

const hospitalBackground = `${import.meta.env.BASE_URL}assets/backgrounds/hospital-background.jpg`

function shiftMonth(first: ISODate, delta: number): ISODate {
  const [y, m] = first.split('-').map(Number)
  const index = y * 12 + (m - 1) + delta
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}-01`
}

/**
 * 予約内容の確認・変更 (screen id: `appointment-edit`).
 * Mock only: nothing is sent to any clinic. Uses upsertAppointment / cancelAppointment.
 */
export function AppointmentEditScreen({ online = false }: { online?: boolean }) {
  const profileId = useMiraStore((s) => s.activeProfileId)
  const demoDateTime = useMiraStore((s) => s.demoDateTime)
  const appointments = useMiraStore((s) => s.appointments)
  const upsertAppointment = useMiraStore((s) => s.upsertAppointment)
  const cancelAppointment = useMiraStore((s) => s.cancelAppointment)
  const popScreen = useMiraStore((s) => s.popScreen)

  const current = useMemo(
    () =>
      appointments
        .filter((a) => a.profileId === profileId && a.status !== 'cancelled' && a.status !== 'done' && (!online || a.type === 'online'))
        .sort((a, b) => a.at.localeCompare(b.at))[0],
    [appointments, online, profileId],
  )
  const today = dateFromDateTime(demoDateTime)
  const initial = current ? splitDateTime(current.at) : null

  const [date, setDate] = useState<ISODate | null>(initial?.date ?? null)
  const [time, setTime] = useState<string | null>(initial?.time ?? null)
  const [type, setType] = useState<Appointment['type']>(current?.type ?? (online ? 'online' : 'inPerson'))
  const [month, setMonth] = useState<ISODate>(startOfMonth(initial?.date ?? today))
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [done, setDone] = useState<null | 'saved' | 'cancelled'>(null)

  const first = month
  const offset = dayOfWeek(first)
  const total = daysInMonth(first)
  const cells: (ISODate | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: total }, (_, i) => `${first.slice(0, 7)}-${String(i + 1).padStart(2, '0')}`),
  ]
  const [my, mm] = first.split('-').map(Number)
  const canPrev = shiftMonth(first, -1) >= startOfMonth(today)
  const isSelectable = (d: ISODate) => d > today && dayOfWeek(d) !== 0

  const unchanged = !!current && date === initial?.date && time === initial?.time && type === current.type
  const canSave = !!date && !!time && !unchanged

  const save = () => {
    if (!date || !time) return
    upsertAppointment({
      id: current?.id ?? `${profileId}-sakura-${type}-${date}`,
      profileId,
      clinicName: current?.clinicName ?? 'さくら眼科',
      type,
      at: toISODateTime(date, time),
      status: 'scheduled',
    })
    setDone('saved')
  }

  return (
    <SubScreen onClosed={popScreen}>
      {(close) => (
        <div className={styles.screen} style={{ backgroundImage: `url("${hospitalBackground}")` }} data-screen="appointment-edit">
          <div className="mira-top-glass" aria-hidden="true" />
          <header className={styles.header}>
            <Pressable className={styles.back} onClick={close} aria-label="戻る">
              <svg width="12" height="20" viewBox="0 0 12 20" fill="none" aria-hidden="true">
                <path d="M10 2 2 10l8 8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Pressable>
            <h1>予約内容の確認・変更</h1>
          </header>

          <div className={styles.scroll}>
            <p className={styles.demo}>デモ表示です。実際の医療機関には送信されません。</p>

            <section className={styles.card}>
              <p className={styles.kana}>かかりつけ</p>
              <p className={styles.clinic}>{current?.clinicName ?? 'さくら眼科'}</p>
              <p className={styles.doctor}>院長 佐々木真里／小児眼科</p>
              <div className={styles.now}>
                <span>現在の予約</span>
                <strong>
                  {current
                    ? `${initial!.label}(${initial!.weekday}) ${initial!.time}`
                    : '予約なし'}
                </strong>
              </div>
            </section>

            <section className={styles.card}>
              <h2>受診方法</h2>
              <div className={styles.segment} role="radiogroup" aria-label="受診方法">
                {(
                  [
                    ['inPerson', '来院'],
                    ['online', 'オンライン診療'],
                  ] as const
                ).map(([value, label]) => (
                  <Pressable
                    key={value}
                    role="radio"
                    aria-checked={type === value}
                    className={`${styles.segItem} ${type === value ? styles.segOn : ''}`}
                    onClick={() => setType(value)}
                  >
                    {label}
                  </Pressable>
                ))}
              </div>
            </section>

            <section className={styles.card}>
              <h2>日にち</h2>
              <div className={styles.monthBar}>
                <Pressable
                  className={styles.arrow}
                  disabled={!canPrev}
                  onClick={() => setMonth(shiftMonth(first, -1))}
                  aria-label="前の月"
                >
                  ‹
                </Pressable>
                <span>{my}年{mm}月</span>
                <Pressable className={styles.arrow} onClick={() => setMonth(shiftMonth(first, 1))} aria-label="次の月">
                  ›
                </Pressable>
              </div>
              <div className={styles.grid} role="grid">
                {WEEKDAY_JA.map((w) => (
                  <span key={w} className={styles.dow}>{w}</span>
                ))}
                {cells.map((d, i) =>
                  d ? (
                    <Pressable
                      key={d}
                      disabled={!isSelectable(d)}
                      aria-pressed={date === d}
                      className={`${styles.day} ${date === d ? styles.dayOn : ''}`}
                      onClick={() => setDate(d)}
                    >
                      {Number(d.slice(8))}
                    </Pressable>
                  ) : (
                    <span key={`b${i}`} />
                  ),
                )}
              </div>
            </section>

            <section className={styles.card}>
              <h2>時間</h2>
              <div className={styles.times}>
                {TIME_SLOTS.map((t) => (
                  <Pressable
                    key={t}
                    aria-pressed={time === t}
                    className={`${styles.time} ${time === t ? styles.timeOn : ''}`}
                    onClick={() => setTime(t)}
                  >
                    {t}
                  </Pressable>
                ))}
              </div>
              <p className={styles.note}>空き状況はデモ用の仮データです。</p>
            </section>

            <Pressable className={styles.primary} disabled={!canSave} onClick={save}>
              {current ? 'この内容で変更する' : 'この内容で予約する'}
            </Pressable>
            {current && (
              <Pressable className={styles.danger} onClick={() => setConfirmCancel(true)}>
                予約をキャンセルする
              </Pressable>
            )}
          </div>

          <Sheet open={confirmCancel} onClose={() => setConfirmCancel(false)} title="予約をキャンセルしますか？">
            <p className={styles.sheetText}>
              {current && `${initial!.label}(${initial!.weekday}) ${initial!.time} の予約を取り消します（デモ）。`}
            </p>
            <div className={styles.sheetButtons}>
              <Pressable className={styles.sheetGhost} onClick={() => setConfirmCancel(false)}>
                やめる
              </Pressable>
              <Pressable
                className={styles.sheetDanger}
                onClick={() => {
                  if (current) cancelAppointment(current.id)
                  setConfirmCancel(false)
                  setDone('cancelled')
                }}
              >
                キャンセルする
              </Pressable>
            </div>
          </Sheet>

          <Sheet open={done !== null} onClose={close} title={done === 'cancelled' ? '予約をキャンセルしました' : '予約を更新しました'}>
            <p className={styles.sheetText}>
              {done === 'saved' && date && time && `${longDateLabel(date)} ${time}（${type === 'online' ? 'オンライン診療' : '来院'}）`}
              {done === 'cancelled' && 'デモ上の操作です。診察タブの表示も更新されました。'}
            </p>
            <Pressable className={styles.primary} onClick={close}>
              閉じる
            </Pressable>
          </Sheet>
        </div>
      )}
    </SubScreen>
  )
}

export default AppointmentEditScreen
