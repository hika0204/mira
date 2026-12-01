import { useMemo, useState } from 'react'
import { selectVisionSeries, type VisionPoint } from '../../store/selectors'
import type { ISODate, Profile, VisionRecord } from '../../types'
import { useMiraStore } from '../../store/useMiraStore'
import LineChart, { type AgeVisionPoint } from '../../components/charts/LineChart'
import GlassButton from '../../components/common/GlassButton'
import { setVisionDetailRecordId } from './visionDetailSelection'
import styles from './VisionHistoryScreen.module.css'

function ageAtDate(birthDate: ISODate | undefined, date: ISODate) {
  if (!birthDate) return null
  const [birthYear, birthMonth, birthDay] = birthDate.split('-').map(Number)
  const [year, month, day] = date.split('-').map(Number)
  return year - birthYear - (month < birthMonth || (month === birthMonth && day < birthDay) ? 1 : 0)
}

function formatDate(date: ISODate) {
  return date.replaceAll('-', '/')
}

function ageLabel(profile: Profile | undefined, date: ISODate) {
  const age = ageAtDate(profile?.birthDate, date)
  return age === null ? '' : `${age}歳`
}

function formatAcuity(value: number | null | undefined) {
  return typeof value === 'number' ? value.toFixed(2) : '―'
}

function sortedProfileRecords(records: VisionRecord[], profileId: Profile['id'], today: ISODate) {
  return records
    .filter((record) => record.profileId === profileId && record.examDate <= today)
    .sort((a, b) => b.examDate.localeCompare(a.examDate))
}

export function VisionHistoryScreen() {
  const state = useMiraStore()
  const profile = state.profiles.find((item) => item.id === state.activeProfileId) ?? state.profiles[0]
  const today = state.demoDateTime.slice(0, 10)
  const [expanded, setExpanded] = useState(false)
  const [selectedRight, setSelectedRight] = useState<string | null>(null)
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null)
  const records = useMemo(
    () => sortedProfileRecords(state.visionRecords, state.activeProfileId, today),
    [state.visionRecords, state.activeProfileId, today],
  )

  const pointsForEye = (eye: 'right' | 'left'): AgeVisionPoint[] => {
    const byId = new Map(records.map((record) => [record.id, record]))
    return selectVisionSeries(state.activeProfileId, eye, state).flatMap((point: VisionPoint) => {
      const record = byId.get(point.recordId)
      const age = record ? ageAtDate(profile?.birthDate, record.examDate) : null
      return age === null ? [] : [{ ...point, age }]
    })
  }

  const rightPoints = pointsForEye('right')
  const leftPoints = pointsForEye('left')
  const rightSelectedId = selectedRight ?? rightPoints.at(-1)?.recordId ?? null
  const leftSelectedId = selectedLeft ?? leftPoints.at(-1)?.recordId ?? null

  const openDetail = (recordId: string) => {
    setVisionDetailRecordId(recordId)
    state.pushScreen('vision-detail')
  }

  return (
    <main className={styles.historyScreen} data-screen="vision-history" data-node-id="20:9981">
      <div className="mira-top-glass" aria-hidden="true" />
      <header className={styles.topBar}>
        <GlassButton className={styles.backButton} type="button" onClick={state.popScreen} aria-label="戻る">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path d="m14.5 4.5-7.5 7.5 7.5 7.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </GlassButton>
        <h1>{profile?.displayName ?? 'ゆき'}の視力</h1>
      </header>

      <div className={styles.charts}>
        <section className={styles.chartSection} aria-labelledby="vision-right-title">
          <h2 id="vision-right-title">右目</h2>
          <LineChart
            eye="right"
            points={rightPoints}
            selectedRecordId={rightSelectedId}
            onSelectPoint={(point) => setSelectedRight(point.recordId)}
            onOpenDetail={openDetail}
          />
        </section>
        <section className={styles.chartSection} aria-labelledby="vision-left-title">
          <h2 id="vision-left-title">左目</h2>
          <LineChart
            eye="left"
            points={leftPoints}
            selectedRecordId={leftSelectedId}
            onSelectPoint={(point) => setSelectedLeft(point.recordId)}
            onOpenDetail={openDetail}
          />
        </section>
        <p className={styles.meanNote}>点線：平均（参考・デモデータ）</p>
      </div>

      <section className={`${styles.historySheet} ${expanded ? styles.expanded : ''}`} aria-label="これまでの検査">
        <button
          className={styles.sheetHandle}
          type="button"
          aria-label={expanded ? '検査履歴を閉じる' : '検査履歴を開く'}
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          <span />
        </button>
        <h2 className={styles.historyTitle}>これまでの検査</h2>
        <div className={styles.historyScroll} data-node-id={expanded ? '20:10406' : undefined}>
          <div className={styles.timeline} aria-hidden="true">
            {records.map((record, index) => <span className={index === 0 ? styles.latestDot : ''} key={record.id} />)}
          </div>
          <div className={styles.recordList}>
            {records.map((record) => (
              <button className={styles.recordCard} type="button" key={record.id} onClick={() => openDetail(record.id)}>
                <span className={styles.recordInfo}>
                  <strong>{formatDate(record.examDate)}</strong>
                  <small>{record.source === 'school' ? '学校検診' : (record.clinicName ?? '眼科')}・{ageLabel(profile, record.examDate)}</small>
                </span>
                {record.source === 'school' ? (
                  <span className={styles.acuityPair}>
                    <span><small>右</small><strong>{record.schoolGrade?.right ?? '―'}</strong></span>
                    <span><small>左</small><strong>{record.schoolGrade?.left ?? '―'}</strong></span>
                  </span>
                ) : (
                  <span className={styles.acuityPair}>
                    <span><small>右</small><strong>{formatAcuity(record.uncorrected?.right)}</strong></span>
                    <span><small>左</small><strong>{formatAcuity(record.uncorrected?.left)}</strong></span>
                  </span>
                )}
                <svg className={styles.cardChevron} aria-hidden="true" viewBox="0 0 16 16" fill="none">
                  <path d="m6 3.5 4.5 4.5L6 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
