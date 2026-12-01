import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { selectGoodRatio } from '../../store/selectors'
import { useMiraStore } from '../../store/useMiraStore'
import { motionDurationMs } from '../../styles/motion'
import GlassSurface from '../../components/common/GlassSurface'
import styles from './HomeHero.module.css'

type ExpressionId = 'sparkle' | 'smile' | 'wink' | 'sleepy' | 'teary' | 'cross'
type SlideDirection = 'left' | 'right' | null

const ASSET_BASE = import.meta.env.BASE_URL + 'assets/characters/'
const ASSETS = {
  wink: ASSET_BASE + 'eye-character-level3.svg',
  smile: ASSET_BASE + 'eye-expression-90-80.svg',
  sleepyLeft: ASSET_BASE + 'eye-expression-50-30.svg',
  sleepyRight: ASSET_BASE + 'eye-expression-50-30-right.svg',
  tearyLeft: ASSET_BASE + 'eye-expression-30-20-left.svg',
  tearyRight: ASSET_BASE + 'eye-expression-30-20-right.svg',
  cross: ASSET_BASE + 'eye-expression-cross.svg',
  sparklePrimary: ASSET_BASE + 'eye-sparkle-primary.svg',
  sparkleSecondary: ASSET_BASE + 'eye-sparkle-secondary.svg',
} as const

interface Expression {
  id: ExpressionId
  label: string
}

function expressionFor(percent: number): Expression {
  if (percent >= 90) return { id: 'sparkle', label: 'キラキラ' }
  if (percent >= 80) return { id: 'smile', label: 'にっこり' }
  if (percent >= 70) return { id: 'wink', label: 'ウインク' }
  if (percent >= 60) return { id: 'sleepy', label: '眠そう' }
  if (percent >= 50) return { id: 'teary', label: '涙目' }
  return { id: 'cross', label: 'まばたきのない表情' }
}

function messageFor(percent: number | null): string[] | null {
  if (percent === null || percent < 70) return null
  if (percent >= 90) return ['今日はほとんど目にやさしい', '距離で過ごせました！']
  if (percent >= 80) return ['今日はしっかり目にやさしい', '距離で過ごせました！']
  return ['今日は目にやさしい距離で', '過ごせました！']
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return reduced
}

function useAnimatedRatio(ratio: number | null, profileId: string, reducedMotion: boolean) {
  const [progress, setProgress] = useState(0)
  const [percent, setPercent] = useState<number | null>(null)

  // 切替時に旧値のまま1フレーム描かれて 0 に戻る「始点の飛び」を防ぐため、描画前に 0 へ戻す
  useLayoutEffect(() => {
    const targetPercent = ratio === null ? null : Math.round(ratio * 100)
    if (reducedMotion || targetPercent === null) {
      setProgress(ratio ?? 0)
      setPercent(targetPercent)
      return
    }

    setProgress(0)
    setPercent(0)
    let frame = 0
    let start = 0

    const animate = (now: number) => {
      if (start === 0) start = now
      const elapsed = Math.min(1, (now - start) / motionDurationMs.draw)
      const eased = 1 - (1 - elapsed) ** 3
      setProgress((ratio ?? 0) * eased)
      setPercent(Math.round((targetPercent ?? 0) * eased))
      if (elapsed < 1) frame = window.requestAnimationFrame(animate)
    }

    frame = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frame)
  }, [profileId, ratio, reducedMotion])

  return { progress, percent }
}

function OpenEye({ sparkle = false }: { sparkle?: boolean }) {
  return (
    <span className={styles.openEye} aria-hidden="true">
      <span className={styles.pupil}>
        <span className={styles.pupilHighlight} />
      </span>
      {sparkle && (
        <>
          <span className={styles.eyeGlintPrimary} />
          <span className={styles.eyeGlintSecondary} />
        </>
      )}
    </span>
  )
}

function SmileEye() {
  return (
    <span className={styles.eye} aria-hidden="true">
      <img className={styles.smileLine} src={ASSETS.smile} alt="" />
    </span>
  )
}

function CharacterEyes({ expression, blinking }: { expression: ExpressionId; blinking: boolean }) {
  const eyesClass = styles.eyes + (blinking ? ' ' + styles.blinking : '')

  if (expression === 'sparkle') {
    return (
      <div className={eyesClass} aria-hidden="true">
        <OpenEye sparkle />
        <OpenEye sparkle />
      </div>
    )
  }

  if (expression === 'smile') {
    return (
      <div className={eyesClass} aria-hidden="true">
        <SmileEye />
        <SmileEye />
      </div>
    )
  }

  if (expression === 'wink') {
    return (
      <div className={eyesClass} aria-hidden="true">
        <img className={styles.eyeAsset} src={ASSETS.wink} alt="" />
        <OpenEye />
      </div>
    )
  }

  if (expression === 'sleepy') {
    return (
      <div className={eyesClass} aria-hidden="true">
        <img className={styles.eyeAsset} src={ASSETS.sleepyLeft} alt="" />
        <img className={styles.eyeAsset} src={ASSETS.sleepyRight} alt="" />
      </div>
    )
  }

  if (expression === 'teary') {
    return (
      <div className={eyesClass} aria-hidden="true">
        <img className={styles.eyeAsset} src={ASSETS.tearyLeft} alt="" />
        <img className={styles.eyeAsset} src={ASSETS.tearyRight} alt="" />
      </div>
    )
  }

  return (
    <div className={eyesClass} aria-hidden="true">
      <img className={styles.eyeAsset} src={ASSETS.cross} alt="" />
      <img className={styles.eyeAsset} src={ASSETS.cross} alt="" />
    </div>
  )
}

function Character({
  expression,
  reducedMotion,
  profileId,
  slideDirection,
}: {
  expression: Expression
  reducedMotion: boolean
  profileId: string
  slideDirection: SlideDirection
}) {
  const [blinking, setBlinking] = useState(false)
  const blinkAllowed =
    !reducedMotion &&
    expression.id !== 'sleepy' &&
    expression.id !== 'teary' &&
    expression.id !== 'cross'

  useEffect(() => {
    if (!blinkAllowed) {
      setBlinking(false)
      return
    }

    let blinkTimer = 0
    let nextBlink = 0
    const scheduleBlink = () => {
      nextBlink = window.setTimeout(() => {
        setBlinking(true)
        blinkTimer = window.setTimeout(() => {
          setBlinking(false)
          scheduleBlink()
        }, 120)
      }, 4000 + Math.random() * 2000)
    }

    scheduleBlink()
    return () => {
      window.clearTimeout(nextBlink)
      window.clearTimeout(blinkTimer)
    }
  }, [blinkAllowed, profileId, expression.id])

  // H03: 段階が変わったら、前の表情を残してフェードアウトさせながら新しい表情をフェードイン
  const [outgoing, setOutgoing] = useState<ExpressionId | null>(null)
  const shown = useRef({ profileId, id: expression.id })
  useEffect(() => {
    const prev = shown.current
    shown.current = { profileId, id: expression.id }
    if (prev.profileId !== profileId || prev.id === expression.id || reducedMotion) return
    setOutgoing(prev.id)
    const timer = window.setTimeout(() => setOutgoing(null), motionDurationMs.base)
    return () => window.clearTimeout(timer)
  }, [profileId, expression.id, reducedMotion])

  let slideClass = ''
  if (slideDirection === 'left') slideClass = styles.slideFromRight
  if (slideDirection === 'right') slideClass = styles.slideFromLeft

  const classes = [
    styles.character,
    styles.expressionEnter,
    slideClass,
  ].filter(Boolean).join(' ')

  return (
    <>
      {outgoing && (
        <div className={styles.character + ' ' + styles.expressionLeave} aria-hidden="true">
          <CharacterEyes expression={outgoing} blinking={false} />
        </div>
      )}
      <div
        key={profileId + '-' + expression.id}
        className={classes}
        role="img"
        aria-label={'目のキャラクター：' + expression.label}
      >
        <CharacterEyes expression={expression.id} blinking={blinking} />
      </div>
    </>
  )
}

function DistanceRing({ progress }: { progress: number }) {
  const safeProgress = Math.max(0, Math.min(1, progress))
  const style = {
    '--ring-progress': String(safeProgress),
    '--ring-offset': String(100 - safeProgress * 100),
  } as CSSProperties

  return (
    <svg className={styles.ring} viewBox="0 0 212.124 212.47" style={style} aria-hidden="true">
      <defs>
        <filter id="mira-ring-glow" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <circle className={styles.ringTrack} cx="106.062" cy="106.235" r="97" pathLength="100" />
      <circle className={styles.ringProgress} cx="106.062" cy="106.235" r="97" pathLength="100" filter="url(#mira-ring-glow)" />
    </svg>
  )
}

function DistanceBadge({ percent }: { percent: number | null }) {
  const value = percent === null ? '—' : String(percent)

  return (
    <GlassSurface
      preset="default"
      className={styles.badge}
      role="img"
      aria-label={
        percent === null
          ? '目にやさしい距離で過ごせた割合は計測中です'
          : '目にやさしい距離で過ごせた割合 ' + percent + '%'
      }
    >
      <div className={styles.badgeValue} aria-hidden="true">
        <span className={styles.badgeLine}>
          <span className={styles.badgeNumber}>{value}</span>
          <span className={styles.badgePercent}>%</span>
        </span>
      </div>
      <span className={styles.badgeCaption}>目にやさしい距離</span>
    </GlassSurface>
  )
}

function EnvironmentHint({ visible }: { visible: boolean }) {
  return (
    <div className={styles.hintReveal + (visible ? ' ' + styles.hintVisible : '')} aria-hidden={!visible}>
      <div className={styles.hintCard}>
        <p className={styles.hintTitle}>今日は環境を見直してみませんか？</p>
        <p className={styles.hintBody}>
          机との距離が近い状態が続く場面がありました。机や椅子の高さを見直すと改善するかも！
        </p>
        <p className={styles.hintAction}>環境を見直すヒントを見る</p>
      </div>
    </div>
  )
}

export default function HomeHero() {
  const profileId = useMiraStore((state) => state.activeProfileId)
  const ratio = useMiraStore((state) => selectGoodRatio(state.activeProfileId, 'day', state))
  const reducedMotion = useReducedMotion()
  const { progress, percent } = useAnimatedRatio(ratio, profileId, reducedMotion)
  const [hintVisible, setHintVisible] = useState(false)
  const [slideDirection, setSlideDirection] = useState<SlideDirection>(null)
  const previousProfile = useRef(profileId)
  const scorePercent = ratio === null ? null : Math.round(ratio * 100)
  const expression = expressionFor(scorePercent ?? 74)
  const message = messageFor(scorePercent)

  useEffect(() => {
    setHintVisible(false)
    // Figma home（74%）にヒントカードは無い。70%未満（表情4〜6段階）のみ表示
    if (ratio === null || ratio >= 0.7) return
    const frame = window.requestAnimationFrame(() => setHintVisible(true))
    return () => window.cancelAnimationFrame(frame)
  }, [profileId, ratio])

  useEffect(() => {
    if (previousProfile.current === profileId) return
    setSlideDirection(profileId === 'aki' ? 'left' : 'right')
    previousProfile.current = profileId
    const timer = window.setTimeout(() => setSlideDirection(null), motionDurationMs.base)
    return () => window.clearTimeout(timer)
  }, [profileId])

  let messageClass = ''
  if (slideDirection === 'left') messageClass = styles.slideFromRight
  if (slideDirection === 'right') messageClass = styles.slideFromLeft

  return (
    <section className={styles.homeHero} data-home-hero aria-label="今日の距離の記録">
      <div className={styles.visual}>
        <DistanceRing progress={progress} />
        <img
          className={styles.portalPrimary}
          src={ASSETS.sparklePrimary}
          alt=""
          aria-hidden="true"
        />
        <img
          className={styles.portalSecondary}
          src={ASSETS.sparkleSecondary}
          alt=""
          aria-hidden="true"
        />
        <Character
          expression={expression}
          reducedMotion={reducedMotion}
          profileId={profileId}
          slideDirection={slideDirection}
        />
        <DistanceBadge percent={percent} />
      </div>

      {message && (
        <p key={profileId} className={styles.message + (messageClass ? ' ' + messageClass : '')} aria-live="polite">
          {message.map((line) => (
            <span key={line} className={styles.messageLine}>
              {line}
            </span>
          ))}
        </p>
      )}

      <EnvironmentHint visible={hintVisible} />
    </section>
  )
}
