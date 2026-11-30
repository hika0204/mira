export type TabId = 'home' | 'records' | 'medication' | 'consultation'

export type ScreenId = string

export interface NavigationState {
  tab: TabId
  stack: ScreenId[]
}
