import { useState } from 'react'
import type { DistancePeriod } from '../../store/selectors'
import { useMiraStore } from '../../store/useMiraStore'
import RecordsChart from './RecordsChart'
import RecordsOverview from './RecordsOverview'
import styles from './RecordsPage.module.css'
import GlassButton from '../../components/common/GlassButton'

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
    {direction === 'left'
      ? <path d="m14.5 4.5-7.5 7.5 7.5 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      : <path d="m9.5 4.5 7.5 7.5-7.5 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
}

export default function RecordsPage() {
  const profiles = useMiraStore((state) => state.profiles)
  const activeProfileId = useMiraStore((state) => state.activeProfileId)
  const setActiveProfile = useMiraStore((state) => state.setActiveProfile)
  const activeProfile = profiles.find((profile) => profile.id === activeProfileId) ?? profiles[0]
  const activeIndex = Math.max(0, profiles.findIndex((profile) => profile.id === activeProfileId))
  const [period, setPeriod] = useState<DistancePeriod>('day')
  const [expanded, setExpanded] = useState(false)

  const moveProfile = (offset: number) => {
    if (profiles.length < 2) return
    const nextIndex = (activeIndex + offset + profiles.length) % profiles.length
    setActiveProfile(profiles[nextIndex].id)
  }

  return <div className={styles.recordsPage} data-node-id="5:2739">
    <div className="mira-top-glass" aria-hidden="true" />
    {activeProfile && <header className={styles.profileHeader} aria-label="記録プロフィール">
      <GlassButton className={styles.profileArrow} type="button" onClick={() => moveProfile(-1)} aria-label="前のプロフィール">
        <Chevron direction="left" />
      </GlassButton>
      <span className={styles.profileName}>{activeProfile.displayName}</span>
      <GlassButton className={styles.profileArrow} type="button" onClick={() => moveProfile(1)} aria-label="次のプロフィール">
        <Chevron direction="right" />
      </GlassButton>
    </header>}

    <div className={styles.recordsContent} data-node-id="5:2739">
      <RecordsOverview
        period={period}
        expanded={expanded}
        onToggleExpanded={() => setExpanded((value) => !value)}
        onExpandedChange={setExpanded}
      >
        <div className={styles.chartSlot}>
          <RecordsChart period={period} onPeriodChange={setPeriod} />
        </div>
      </RecordsOverview>
    </div>
  </div>
}
