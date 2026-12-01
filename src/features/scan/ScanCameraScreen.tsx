import { useEffect, useRef, useState } from 'react'
import { useMiraStore } from '../../store/useMiraStore'
import GlassButton from '../../components/common/GlassButton'
import { scanAsset } from './scanAssets'
import styles from './ScanCameraScreen.module.css'

type Phase = 'scanning' | 'done'

const SCAN_MS = 3200 // motion-spec S02: 1.6s × 2回
const TO_RESULT_MS = 900 // S03: チェック描画(dur-slow 400ms) + 0.5秒

/** 画面ID: `scan-camera`。サンプル報告書を読み取る「デモスキャン」。 */
export function ScanCameraScreen() {
  const [phase, setPhase] = useState<Phase>('scanning')
  const timer = useRef<number>(0)

  useEffect(() => {
    if (phase !== 'scanning') return
    timer.current = window.setTimeout(() => setPhase('done'), SCAN_MS)
    return () => window.clearTimeout(timer.current)
  }, [phase])

  useEffect(() => {
    if (phase !== 'done') return
    const id = window.setTimeout(() => {
      const { popScreen, pushScreen } = useMiraStore.getState()
      popScreen()
      pushScreen('scan-result')
    }, TO_RESULT_MS)
    return () => window.clearTimeout(id)
  }, [phase])

  const skip = () => setPhase('done')
  const close = () => useMiraStore.getState().popScreen()
  const scanning = phase === 'scanning'

  return (
    <section className={styles.screen} aria-label="受診報告書をスキャン（デモ）" data-node-id="20:14226" onClick={scanning ? skip : undefined}>
      <div className={styles.backdrop} data-glisse-backdrop="">
        <img className={styles.bg} src={scanAsset('camera-bg.webp')} alt="" />
        <img className={styles.bg} src={scanAsset('report-sample.webp')} alt="" />

        <svg className={styles.frame} viewBox="0 0 402 874" fill="none" aria-hidden>
          <path
            d="M402 874H0V0H402V874ZM45.0938 187.076C31.8389 187.076 21.0938 197.821 21.0938 211.076V678.007C21.0939 691.262 31.839 702.007 45.0938 702.007H357.68C370.934 702.007 381.68 691.262 381.68 678.007V211.076C381.68 197.821 370.935 187.076 357.68 187.076H45.0938Z"
            fill="black"
            fillOpacity="0.75"
          />
          <g className={styles.corners}>
            <rect x="19" y="184.973" width="364.773" height="519.137" rx="30" stroke="#FFA200" strokeWidth="4" />
          </g>
          <rect x="83.875" y="182.973" width="235.267" height="4.10329" fill="#131313" />
          <rect x="83.875" y="702.007" width="235.267" height="4.10329" fill="#131313" />
          <rect x="17" y="252.32" width="4.0916" height="388.289" fill="#131313" />
          <rect x="381.682" y="252.32" width="4.0916" height="388.289" fill="#131313" />
        </svg>
      </div>

      <div className="mira-top-glass" aria-hidden="true" />

      {scanning && <div className={styles.beam} aria-hidden />}
      {!scanning && (
        <svg className={styles.check} viewBox="0 0 72 72" fill="none" aria-hidden>
          <circle cx="36" cy="36" r="34" fill="rgba(0,0,0,0.45)" stroke="#fff" strokeWidth="2" />
          <path className={styles.checkPath} d="M20 37l11 11 21-23" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      <header className={styles.header}>
        <GlassButton className={styles.iconBtn} type="button" aria-label="閉じる" onClick={(e) => { e.stopPropagation(); close() }}>
          <img src={scanAsset('icon-close.svg')} alt="" />
        </GlassButton>
        <div className={styles.titleBox}>
          <p className={styles.title}>受診報告書をスキャン</p>
          <div className={styles.steps}>
            <span className={styles.stepOn} />
            <span className={styles.stepOff} />
          </div>
        </div>
        <GlassButton className={styles.iconBtn} type="button" aria-label="読み取りを進める" onClick={(e) => { e.stopPropagation(); skip() }}>
          <img className={styles.chevron} src={scanAsset('icon-chevron.svg')} alt="" />
        </GlassButton>
      </header>

      <p className={styles.demo}>デモスキャン（サンプル報告書）</p>

      <div className={styles.caption}>
        <p className={styles.status}>{scanning ? '読み取り中...' : '読み取り完了'}</p>
        <p className={styles.sub}>{scanning ? '視力検査結果の用紙をスキャン' : 'サンプルを読み取りました（デモ）'}</p>
        {scanning && <p className={styles.hint}>サンプルを読み取っています（デモ）・タップでスキップ</p>}
      </div>
    </section>
  )
}
