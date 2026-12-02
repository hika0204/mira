import type { CSSProperties } from 'react'
import { TabBar } from 'glisse'
import type { TabId } from '../../types'
import styles from './BottomNavigation.module.css'

interface BottomNavigationProps {
  activeTab: TabId
  onChange: (tab: TabId) => void
  isHidden?: boolean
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

function BottomNavigation({ activeTab, onChange, isHidden = false }: BottomNavigationProps) {
  const items = tabs.map(({ id, label, size }) => ({
    value: id,
    label: <span className={styles.srOnly}>{label}</span>,
    icon: (
      <img
        className={styles.icon}
        src={iconPath(id, activeTab === id)}
        alt=""
        width={size}
        height={size}
        draggable={false}
      />
    ),
  }))

  return (
    <nav
      className={`${styles.navigation}${isHidden ? ` ${styles.hidden}` : ''}`}
      aria-label="メインナビゲーション"
      aria-hidden={isHidden}
      inert={isHidden}
      data-testid="bottom-navigation"
      data-hidden={isHidden}
    >
      <TabBar
        className={styles.tabBar}
        aria-label="メインナビゲーション"
        items={items}
        value={activeTab}
        onValueChange={(value) => {
          if (tabs.some((tab) => tab.id === value)) onChange(value as TabId)
        }}
        style={{ '--lg-fill': '#fff', '--lg-foreground': '#fff' } as CSSProperties}
      />
    </nav>
  )
}

export default BottomNavigation
