import { create } from 'zustand'
import type { NavigationState, ScreenId, TabId } from '../types'

interface MiraNavigationStore {
  nav: NavigationState
  switchTab: (tab: TabId) => void
  pushScreen: (id: ScreenId) => void
  popScreen: () => void
}

export const useMiraStore = create<MiraNavigationStore>((set) => ({
  nav: { tab: 'home', stack: [] },
  switchTab: (tab) => set({ nav: { tab, stack: [] } }),
  pushScreen: (id) =>
    set((state) => ({ nav: { ...state.nav, stack: [...state.nav.stack, id] } })),
  popScreen: () =>
    set((state) => ({ nav: { ...state.nav, stack: state.nav.stack.slice(0, -1) } })),
}))
