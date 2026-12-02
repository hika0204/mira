import { useMemo, useState } from 'react'
import { selectVisionSeries, type VisionPoint } from '../../store/selectors'
import type { ISODate, Profile, VisionRecord } from '../../types'
import { useMiraStore } from '../../store/useMiraStore'
import LineChart, { AgeLabels, type AgeVisionPoint } from '../../components/charts/LineChart'
import GlassButton from '../../components/common/GlassButton'
import { setVisionDetailRecordId } from './visionDetailSelection'
import styles from './VisionHistoryScreen.module.css'

const visionHistoryBackground = `${import.meta.env.BASE_URL}assets/backgrounds/bg-main2.jpg`
const visionBackIcon = `${import.meta.env.BASE_URL}assets/icons/profile-chevron-left.svg`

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
    <main
      className={styles.historyScreen}
      data-screen="vision-history"
      data-node-id={expanded ? '20:10406' : '20:9981'}
      style={{ backgroundImage: `url("${visionHistoryBackground}")` }}
    >
      <div className="mira-top-glass" aria-hidden="true" />
      <header className={styles.topBar} data-node-id={expanded ? '20:10408' : '20:10207'}>
        <GlassButton
          className={styles.backButton}
          data-node-id={expanded ? '20:10409' : '20:10208'}
          type="button"
          onClick={state.popScreen}
          aria-label="戻る"
        >
          <img aria-hidden="true" src={visionBackIcon} alt="" width="32" height="32" />
        </GlassButton>
        <h1 data-node-id={expanded ? '20:10411' : '20:10210'}>{profile?.displayName ?? 'ゆき'}の視力</h1>
      </header>

      <div className={styles.charts} data-node-id={expanded ? '20:10415' : '20:10214'}>
        <section className={styles.chartSection} data-node-id={expanded ? '20:10416' : '20:10215'} aria-labelledby="vision-right-title">
          <h2 data-node-id={expanded ? '20:10417' : '20:10216'} id="vision-right-title">右目</h2>
          <div className={styles.chartPlot}>
            <LineChart
              eye="right"
              points={rightPoints}
              selectedRecordId={rightSelectedId}
              chartNodeId={expanded ? '20:10418' : '20:10217'}
              onSelectPoint={(point) => setSelectedRight(point.recordId)}
              onOpenDetail={openDetail}
            />
            <AgeLabels points={rightPoints} nodeId={expanded ? '20:10450' : '20:10249'} />
          </div>
        </section>
        <section className={styles.chartSection} data-node-id={expanded ? '20:10460' : '20:10259'} aria-labelledby="vision-left-title">
          <h2 data-node-id={expanded ? '20:10461' : '20:10260'} id="vision-left-title">左目</h2>
          <div className={styles.chartPlot}>
            <LineChart
              eye="left"
              points={leftPoints}
              selectedRecordId={leftSelectedId}
              chartNodeId={expanded ? '20:10462' : '20:10261'}
              onSelectPoint={(point) => setSelectedLeft(point.recordId)}
              onOpenDetail={openDetail}
            />
            <AgeLabels points={leftPoints} nodeId={expanded ? '20:10494' : '20:10293'} />
          </div>
        </section>
      </div>

      <section
        className={`${styles.historySheet} ${expanded ? styles.expanded : ''}`}
        data-node-id={expanded ? '20:10504' : '20:10303'}
        aria-label="これまでの検査"
      >
        <button
          className={styles.sheetHandle}
          data-node-id={expanded ? '20:10634' : '20:10632'}
          type="button"
          aria-label={expanded ? '検査履歴を閉じる' : '検査履歴を開く'}
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          <span />
        </button>
        <h2 className={styles.historyTitle} data-node-id={expanded ? '20:10508' : '20:10307'}>これまでの検査</h2>
        <div className={styles.historyScroll}>
          <div
            className={styles.timeline}
            style={{ height: `${records.length * 73}px` }}
            aria-hidden="true"
          >
            {records.map((record, index) => (
              <span
                className={index === 0 ? styles.latestDot : ''}
                key={record.id}
                data-node-id={(expanded
                  ? ['20:10514', '20:10536', '20:10558', '20:10580']
                  : ['20:10313', '20:10335', '20:10357', '20:10379'])[index]}
                style={{ top: `${index * 73 + 30.5}px` }}
              />
            ))}
          </div>
          <div className={styles.recordList} data-node-id={expanded ? '20:10510' : '20:10309'}>
            {records.map((record, index) => (
              <div
                className={styles.recordEntry}
                data-node-id={(expanded
                  ? ['20:10511', '20:10533', '20:10555', '20:10577']
                  : ['20:10310', '20:10332', '20:10354', '20:10376'])[index]}
                key={record.id}
              >
                <button
                  className={styles.recordCard}
                  data-node-id={(expanded
                    ? ['20:10517', '20:10539', '20:10561', '20:10583']
                    : ['20:10316', '20:10338', '20:10360', '20:10382'])[index]}
                  type="button"
                  onClick={() => openDetail(record.id)}
                >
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
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
