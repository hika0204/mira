import type { ISODate, VisionRecord } from '../../types'
import { useMiraStore } from '../../store/useMiraStore'
import { getVisionDetailRecordId } from './visionDetailSelection'
import styles from './VisionDetailScreen.module.css'

function ageAtDate(birthDate: ISODate | undefined, date: ISODate) {
  if (!birthDate) return null
  const [birthYear, birthMonth, birthDay] = birthDate.split('-').map(Number)
  const [year, month, day] = date.split('-').map(Number)
  return year - birthYear - (month < birthMonth || (month === birthMonth && day < birthDay) ? 1 : 0)
}

function formatDate(date: ISODate) {
  return date.replaceAll('-', '/')
}

function formatValue(value: number | null | undefined) {
  return typeof value === 'number' ? value.toFixed(2) : '―'
}

function EyeValues({ label, right, left }: { label: string; right: number | string | null | undefined; left: number | string | null | undefined }) {
  return (
    <section className={styles.resultSection}>
      <h2>{label}</h2>
      <div className={styles.eyeRow}>
        <span><small>右目</small><strong>{typeof right === 'number' ? formatValue(right) : right ?? '―'}</strong></span>
        <span><small>左目</small><strong>{typeof left === 'number' ? formatValue(left) : left ?? '―'}</strong></span>
      </div>
    </section>
  )
}

function getRecord(records: VisionRecord[]) {
  const selectedId = getVisionDetailRecordId()
  return records.find((record) => record.id === selectedId) ?? null
}

export function VisionDetailScreen() {
  const state = useMiraStore()
  const record = getRecord(state.visionRecords)
  const profile = record ? state.profiles.find((item) => item.id === record.profileId) : undefined

  if (!record) {
    return (
      <main className={styles.detailScreen} data-screen="vision-detail">
        <header className={styles.topBar}>
          <div className="mira-top-glass" aria-hidden="true" />
          <button className={styles.backButton} type="button" onClick={state.popScreen} aria-label="戻る">
            <Chevron />
          </button>
          <h1>検査結果</h1>
        </header>
        <p className={styles.emptyState}>検査結果が見つかりません。</p>
      </main>
    )
  }

  const age = ageAtDate(profile?.birthDate, record.examDate)

  return (
    <main className={styles.detailScreen} data-screen="vision-detail">
      <header className={styles.topBar}>
        <div className="mira-top-glass" aria-hidden="true" />
        <button className={styles.backButton} type="button" onClick={state.popScreen} aria-label="戻る">
          <Chevron />
        </button>
        <h1>検査結果</h1>
      </header>

      <div className={styles.content}>
        <div className={styles.examHeading}>
          <strong>{formatDate(record.examDate)}</strong>
          <span>{record.source === 'school' ? '学校検診' : (record.clinicName ?? '眼科')}　{age === null ? '' : `・${age}歳`}</span>
        </div>

        {record.source === 'school' ? (
          <EyeValues label="学校検診の判定" right={record.schoolGrade?.right} left={record.schoolGrade?.left} />
        ) : (
          <>
            <EyeValues label="裸眼視力" right={record.uncorrected?.right} left={record.uncorrected?.left} />
            {record.corrected && <EyeValues label="矯正視力" right={record.corrected.right} left={record.corrected.left} />}
            {record.glasses && <EyeValues label="メガネ・CL視力" right={record.glasses.right} left={record.glasses.left} />}
          </>
        )}
      </div>
    </main>
  )
}

function Chevron() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="m14.5 4.5-7.5 7.5 7.5 7.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
