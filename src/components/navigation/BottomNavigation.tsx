import type { CSSProperties } from 'react'
import type { TabId } from '../../types'
import styles from './BottomNavigation.module.css'

interface BottomNavigationProps {
  activeTab: TabId
  onChange: (tab: TabId) => void
}

const tabs: { id: TabId; label: string; size: number }[] = [
  { id: 'home', label: 'ホーム', size: 32 },
  { id: 'records', label: '記録', size: 32 },
  { id: 'medication', label: '目薬', size: 24 },
  { id: 'consultation', label: '診察', size: 24 },
]

function iconPath(tab: TabId, selected: boolean) {
  const iconName = selected ? `nav-${tab}-selected.svg` : `nav-${tab}.svg`
  return `${import.meta.env.BASE_URL}assets/icons/${iconName}`
}

function BottomNavigation({ activeTab, onChange }: BottomNavigationProps) {
  return (
    <nav className={styles.navigation} aria-label="メインナビゲーション" style={{ '--selected-tab': tabs.findIndex(({ id }) => id === activeTab) } as CSSProperties}>
      {tabs.map(({ id, label, size }) => {
        const selected = id === activeTab

        return (
          <button
            className={`${styles.tab} ${selected ? styles.selected : ''}`}
            key={id}
            type="button"
            aria-label={label}
            aria-pressed={selected}
            onClick={() => onChange(id)}
          >
            <img
              className={styles.icon}
              src={iconPath(id, selected)}
              alt=""
              width={size}
              height={size}
              draggable={false}
            />
          </button>
        )
      })}
    </nav>
  )
}

export default BottomNavigation
