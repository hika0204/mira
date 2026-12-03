import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import './App.css'
import Header from './components/common/Header'
import ProfileSwitcher from './components/common/ProfileSwitcher'
import BottomNavigation from './components/navigation/BottomNavigation'
import HomeDetails from './pages/home/HomeDetails'
import HomeHero from './pages/home/HomeHero'
import RecordsPage from './pages/records/RecordsPage'
import { MedicationPage, MedicationSettingsScreen } from './pages/medication/MedicationPage'
import { ConsultationPage } from './pages/consultation/ConsultationPage'
import { AppointmentEditScreen } from './features/appointment'
import { VisionHistoryScreen } from './features/vision/VisionHistoryScreen'
import { VisionDetailScreen } from './features/vision/VisionDetailScreen'
import { ScanCameraScreen, ScanResultScreen } from './features/scan'
import { useMiraStore } from './store/useMiraStore'
import { motionDurationMs } from './styles/motion'
import type { ScreenId, TabId } from './types'

// ホーム左上のアイコンは、表示中のプロフィールではなくアカウント（家族）のもの。切り替えても変えない。
const ACCOUNT_AVATAR = 'profiles/yuki-family-avatar.png'
const homeBackground = `${import.meta.env.BASE_URL}assets/backgrounds/bg-main2.jpg`

interface RouteSnapshot {
  tab: TabId
  stack: ScreenId[]
}

type TransitionKind = 'push' | 'pop' | 'replace'
type MotionSource = 'motion-spec' | 'figma-spring'

interface RouteTransition {
  id: number
  kind: TransitionKind
  from: RouteSnapshot
  to: RouteSnapshot
  motion: MotionSource
}

function routeId(route: RouteSnapshot) {
  return route.stack.at(-1) ?? route.tab
}

function hasPrefix(prefix: ScreenId[], value: ScreenId[]) {
  return prefix.length <= value.length && prefix.every((item, index) => item === value[index])
}

/** Figma prototype reactions explicitly define these destination transitions. */
function hasFigmaMotion(from: string, to: string) {
  return (
    (from === 'home' && to === 'scan-camera') ||
    (from === 'consultation' && (to === 'scan-camera' || to === 'vision-history')) ||
    (from === 'vision-history' && to === 'consultation') ||
    (from === 'scan-camera' && (to === 'scan-result' || to === 'home')) ||
    (from === 'scan-result' && (to === 'scan-camera' || to === 'consultation'))
  )
}

function motionFor(from: RouteSnapshot, to: RouteSnapshot): MotionSource {
  return hasFigmaMotion(routeId(from), routeId(to)) ? 'figma-spring' : 'motion-spec'
}

function motionStyle(motion: MotionSource | undefined): CSSProperties | undefined {
  if (!motion) return undefined
  return {
    '--mira-route-duration': motion === 'figma-spring' ? `${motionDurationMs.figmaSpring}ms` : 'var(--mira-dur-slow)',
    '--mira-route-easing': motion === 'figma-spring' ? 'var(--mira-ease-figma-spring)' : 'var(--mira-ease-out)',
  } as CSSProperties
}

const scrollAreaSelectors: Record<TabId, string> = {
  home: '[data-testid="home-scroller"]',
  records: '[data-testid="records-scroller"]',
  medication: '[data-testid="medication-scroller"]',
  consultation: '[data-testid="consultation-scroller"]',
}

function isSheetDragging(scroller: HTMLElement) {
  return scroller.closest<HTMLElement>('.homeScroll')?.dataset.sheetDragging === 'true' ||
    scroller.closest<HTMLElement>('.appShell')?.dataset.sheetDragging === 'true'
}

function renderSubScreen(screen: ScreenId): ReactNode {
  if (screen === 'medication-settings') return <MedicationSettingsScreen />
  if (screen === 'appointment-edit') return <AppointmentEditScreen />
  if (screen === 'appointment-online') return <AppointmentEditScreen online />
  if (screen === 'vision-history') return <VisionHistoryScreen />
  if (screen === 'vision-detail') return <VisionDetailScreen />
  if (screen === 'scan-camera' || screen === 'scan') return <ScanCameraScreen />
  if (screen === 'scan-result') return <ScanResultScreen />
  return null
}

function App() {
  const tab = useMiraStore((state) => state.nav.tab)
  const stack = useMiraStore((state) => state.nav.stack)
  const screen = stack.at(-1)
  const activeProfileId = useMiraStore((state) => state.activeProfileId)
  const activeProfile = useMiraStore((state) => state.profiles.find((profile) => profile.id === activeProfileId))
  const switchTab = useMiraStore((state) => state.switchTab)
  const pushScreen = useMiraStore((state) => state.pushScreen)
  const [appScale, setAppScale] = useState(1)
  const [navigationHidden, setNavigationHidden] = useState(false)
  const lastScrollPosition = useRef<{ element: HTMLElement; top: number } | null>(null)
  const [transition, setTransition] = useState<RouteTransition | null>(null)
  const lastRoute = useRef<RouteSnapshot | null>(null)
  const transitionSequence = useRef(0)
  const browserCanvasBackground = tab === 'consultation'
    ? 'linear-gradient(112deg, #1d175e 0%, #292275 100%)'
    : tab === 'medication'
      ? 'linear-gradient(145deg, #775afa 0%, #748af8 54%, #86a4f4 100%)'
      : `#7565fb url("${homeBackground}") center / cover no-repeat`

  useLayoutEffect(() => {
    const updateScale = () => {
      const scale = Math.min(1, (window.innerHeight - 32) / 874)
      setAppScale(Math.max(0, scale))
    }

    updateScale()
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [])

  useLayoutEffect(() => {
    const html = document.documentElement
    const body = document.body
    const previousHtmlBackground = html.style.background
    const previousBodyBackground = body.style.background
    html.style.background = browserCanvasBackground
    body.style.background = browserCanvasBackground

    return () => {
      html.style.background = previousHtmlBackground
      body.style.background = previousBodyBackground
    }
  }, [browserCanvasBackground])

  useLayoutEffect(() => {
    const html = document.documentElement
    const appShell = document.querySelector<HTMLElement>('.appShell')
    let frame = 0

    const updateViewportGeometry = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        frame = 0
        const viewport = window.visualViewport
        const visibleBottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight
        const scroller = document.querySelector<HTMLElement>(scrollAreaSelectors[tab])
        const shellBottom = appShell?.getBoundingClientRect().bottom ?? visibleBottom
        const scrollAreaBottom = Math.min(scroller?.getBoundingClientRect().bottom ?? shellBottom, shellBottom)
        const obscuredBottom = Math.max(0, scrollAreaBottom - visibleBottom)

        html.style.setProperty('--mira-visible-viewport-bottom', `${visibleBottom}px`)
        html.style.setProperty('--mira-obscured-bottom', `${obscuredBottom}px`)
      })
    }

    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateViewportGeometry)
    if (appShell) resizeObserver?.observe(appShell)
    const scroller = document.querySelector<HTMLElement>(scrollAreaSelectors[tab])
    if (scroller) resizeObserver?.observe(scroller)

    const mutationObserver = !appShell || typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver(updateViewportGeometry)
    if (appShell) {
      mutationObserver?.observe(appShell, {
        attributes: true,
        subtree: true,
        attributeFilter: ['class', 'data-expanded', 'data-sheet-dragging', 'style'],
      })
    }

    updateViewportGeometry()
    appShell?.addEventListener('transitionend', updateViewportGeometry)
    window.addEventListener('resize', updateViewportGeometry)
    window.addEventListener('orientationchange', updateViewportGeometry)
    window.visualViewport?.addEventListener('resize', updateViewportGeometry)
    window.visualViewport?.addEventListener('scroll', updateViewportGeometry)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      resizeObserver?.disconnect()
      mutationObserver?.disconnect()
      appShell?.removeEventListener('transitionend', updateViewportGeometry)
      window.removeEventListener('resize', updateViewportGeometry)
      window.removeEventListener('orientationchange', updateViewportGeometry)
      window.visualViewport?.removeEventListener('resize', updateViewportGeometry)
      window.visualViewport?.removeEventListener('scroll', updateViewportGeometry)
    }
  }, [tab, stack.length])

  useLayoutEffect(() => {
    lastScrollPosition.current = null
    setNavigationHidden(false)
  }, [tab, stack.length])

  useEffect(() => {
    const scroller = document.querySelector<HTMLElement>(scrollAreaSelectors[tab])
    if (!scroller) return

    lastScrollPosition.current = { element: scroller, top: scroller.scrollTop }
    const onScroll = () => {
      const top = scroller.scrollTop
      if (stack.length > 0 || isSheetDragging(scroller)) {
        lastScrollPosition.current = { element: scroller, top }
        return
      }

      const previous = lastScrollPosition.current
      if (!previous || previous.element !== scroller) {
        lastScrollPosition.current = { element: scroller, top }
        return
      }

      if (top <= 1) {
        lastScrollPosition.current = { element: scroller, top }
        setNavigationHidden(false)
        return
      }

      const delta = top - previous.top
      if (Math.abs(delta) < 8) return

      lastScrollPosition.current = { element: scroller, top }
      setNavigationHidden(delta > 0)
    }

    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => scroller.removeEventListener('scroll', onScroll)
  }, [tab, stack.length])

  useLayoutEffect(() => {
    const previous = lastRoute.current
    lastRoute.current = { tab, stack: [...stack] }
    if (!previous) return

    const next = { tab, stack: [...stack] }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setTransition(null)
      return
    }
    const pushed = previous.tab === tab && stack.length === previous.stack.length + 1 && hasPrefix(previous.stack, stack)
    const popped = previous.tab === tab && previous.stack.length === stack.length + 1 && hasPrefix(stack, previous.stack)
    const scanReturnedToTab =
      previous.tab === tab &&
      previous.stack.at(-1) === 'scan-result' &&
      stack.length === 0
    const figmaReplace = previous.tab !== tab && hasFigmaMotion(routeId(previous), routeId(next))

    if (!pushed && !popped && !scanReturnedToTab && !figmaReplace) {
      setTransition(null)
      return
    }

    setTransition({
      id: ++transitionSequence.current,
      kind: pushed ? 'push' : popped ? 'pop' : 'replace',
      from: previous,
      to: next,
      motion: motionFor(previous, next),
    })
  }, [tab, stack])

  const statusBarScreen = screen ?? tab
  useEffect(() => {
    // Safari のステータスバーの色。診察タブだけ #261e6e、それ以外は既定の #7565fb（index.html）。
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (!meta) return
    meta.content = statusBarScreen === 'consultation' ? '#261e6e' : '#7565fb'
  }, [statusBarScreen])

  const completeTransition = (id: number) => {
    setTransition((current) => current?.id === id ? null : current)
  }

  useEffect(() => {
    if (!transition) return
    const duration = transition.motion === 'figma-spring' ? motionDurationMs.figmaSpring : motionDurationMs.slow
    const timer = window.setTimeout(() => completeTransition(transition.id), duration + 100)
    return () => window.clearTimeout(timer)
  }, [transition])

  const routeMotion = transition?.motion
  const rootUnderlay = stack.length > 0
  const rootEntersUnderlay = transition?.kind === 'push' && transition.from.stack.length === 0
  const rootReveals = (transition?.kind === 'pop' && transition.to.stack.length === 0) || transition?.kind === 'replace'
  const disableRoot = stack.length > 0 || !!transition
  const shadeVisible = stack.length > 0 || !!transition
  const shadeEnters = transition?.kind === 'push' && transition.from.stack.length === 0
  const shadeExits = (transition?.kind === 'pop' && transition.to.stack.length === 0) || transition?.kind === 'replace'
  const shadeClass = `route-shade${shadeEnters ? ' route-shade-enter' : ''}${shadeExits ? ' route-shade-exit' : ''}`

  const rootContent = (
    <>
      {tab === 'home' && activeProfile && (
        <>
          <div className="mira-top-glass" aria-hidden="true" />
          <Header avatar={ACCOUNT_AVATAR} profileName={activeProfile.displayName} onScan={() => pushScreen('scan-camera')} />
          <div className="homeScroll" data-node-id="5:1544">
            <HomeHero />
            <ProfileSwitcher />
            <HomeDetails />
          </div>
        </>
      )}
      {tab === 'records' && <RecordsPage />}
      {tab === 'medication' && <MedicationPage />}
      {tab === 'consultation' && <ConsultationPage />}
      <BottomNavigation activeTab={tab} onChange={switchTab} isHidden={navigationHidden} />
    </>
  )

  const transitionStyle = motionStyle(routeMotion)
  const shadeZIndex = 7 + stack.length * 2
  const exitingScreen = transition && transition.kind !== 'push' ? transition.from.stack.at(-1) : undefined

  return (
    <div className="appViewport" style={{ '--app-scale': appScale } as CSSProperties}>
      <div className="mira-status-bar-glass" data-node-id="5:2012" data-screen={statusBarScreen} aria-hidden="true" />
      <main
        className="appShell"
        aria-label="mira interactive prototype"
        data-node-id="1:4844"
        data-tab={tab}
        data-screen={screen ?? tab}
        data-glisse-backdrop=""
        style={{ backgroundImage: `url("${homeBackground}")` }}
      >
        <div
          className={`screen-route-layer screen-route-root${rootUnderlay ? ' screen-route-underlay' : ''}${rootEntersUnderlay ? ' screen-route-underlay-enter' : ''}${rootReveals ? ' screen-route-reveal' : ''}`}
          data-route-layer="root"
          data-route-id={tab}
          data-testid={rootUnderlay ? 'screen-transition-backdrop' : 'screen-route'}
          data-motion-source={routeMotion}
          aria-hidden={stack.length > 0}
          inert={disableRoot}
          style={{ zIndex: 0, ...transitionStyle }}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget && transition && rootReveals) completeTransition(transition.id)
          }}
        >
          {rootContent}
        </div>

        {stack.map((routeScreen, index) => {
          const isTop = index === stack.length - 1
          const isPrevious = index === stack.length - 2
          const enter = transition?.kind === 'push' && isTop
          const underlayEnter = transition?.kind === 'push' && isPrevious
          const reveal = transition?.kind === 'pop' && isTop
          const className = [
            'screen-route-layer',
            isTop ? 'screen-route-top' : 'screen-route-underlay',
            enter ? 'screen-route-enter' : '',
            underlayEnter ? 'screen-route-underlay-enter' : '',
            reveal ? 'screen-route-reveal' : '',
          ].filter(Boolean).join(' ')
          const motion = enter || underlayEnter || reveal ? routeMotion : undefined

          return (
            <div
              key={`${index}-${routeScreen}`}
              className={className}
              data-route-layer="subscreen"
              data-route-id={routeScreen}
              data-testid={enter || reveal ? 'screen-transition-front' : underlayEnter ? 'screen-transition-backdrop' : 'screen-route'}
              data-motion-source={motion}
              data-transition-from={transition ? routeId(transition.from) : undefined}
              data-transition-to={transition ? routeId(transition.to) : undefined}
              aria-hidden={!isTop || !!reveal}
              inert={!isTop || !!reveal}
              style={{ zIndex: 10 + index * 2, ...motionStyle(motion) }}
              onAnimationEnd={(event) => {
                if (event.target === event.currentTarget && (enter || reveal) && transition) completeTransition(transition.id)
              }}
            >
              {renderSubScreen(routeScreen)}
            </div>
          )
        })}

        {shadeVisible && (
          <div
            className={shadeClass}
            data-testid="screen-transition-shade"
            aria-hidden="true"
            style={{ zIndex: shadeZIndex, ...transitionStyle }}
          />
        )}

        {exitingScreen && transition && (
          <div
            key={`exit-${transition.id}-${exitingScreen}`}
            className="screen-route-layer screen-route-exit"
            data-route-layer="exiting"
            data-route-id={exitingScreen}
            data-testid="screen-transition-front"
            data-motion-source={routeMotion}
            data-transition-from={routeId(transition.from)}
            data-transition-to={routeId(transition.to)}
            aria-hidden="true"
            inert
            style={{ zIndex: 90, ...transitionStyle }}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget) completeTransition(transition.id)
            }}
          >
            {renderSubScreen(exitingScreen)}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
