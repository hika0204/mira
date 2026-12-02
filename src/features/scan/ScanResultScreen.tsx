import { useEffect, useRef, useState } from 'react'
import { SCAN_FOLLOW_UPS, SCAN_SAMPLE } from '../../data/scanSample'
import { useMiraStore } from '../../store/useMiraStore'
import type { Todo, VisionRecord } from '../../types'
import { scanAsset } from './scanAssets'
import styles from './ScanResultScreen.module.css'
import GlassButton from '../../components/common/GlassButton'

type EyeValues = { right: string; left: string }

const fmt = (v: number | null) => (v === null ? '' : v.toFixed(v >= 1 ? 1 : 2))
// 空・「-」は未測定(null)。0.01〜2.0 の数値以外は不正として null にせず検証エラーにする
function parse(text: string): number | null | undefined {
  const t = text.trim()
  if (t === '' || t === '-' || t === '―') return null
  const n = Number(t)
  if (!Number.isFinite(n) || n < 0.01 || n > 2) return undefined
  return n
}

const toJaDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return y ? `${y}年${m}月${d}日` : ''
}

function Toggle({ checked, onCheckedChange, label }: { checked: boolean; onCheckedChange: (checked: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`${styles.toggle} ${checked ? styles.toggleOn : ''}`} onClick={() => onCheckedChange(!checked)}><span /></button>
}

function ValueInput({ value, onChange, label, invalid }: { value: string; onChange: (v: string) => void; label: string; invalid: boolean }) {
  return (
    <input
      className={`${styles.value} ${invalid ? styles.invalid : ''}`}
      value={value}
      inputMode="decimal"
      placeholder="-"
      aria-label={label}
      aria-invalid={invalid}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

/** 画面ID: `scan-result`。読み取り結果の確認・修正・やることリスト追加・登録。 */
export function ScanResultScreen() {
  const s = SCAN_SAMPLE
  const profile = useMiraStore((state) => state.profiles.find((x) => x.id === state.activeProfileId))
  const profileId = profile?.id ?? 'yuki'
  const today = useMiraStore((state) => state.demoDateTime.slice(0, 10))
  const back = useMiraStore((state) => state.popScreen)
  const returnTimer = useRef<number | null>(null)
  const [examDate, setExamDate] = useState<string>(s.examDate)
  const [uncorrected, setUncorrected] = useState<EyeValues>({ right: fmt(s.uncorrected.right), left: fmt(s.uncorrected.left) })
  const [corrected, setCorrected] = useState<EyeValues>({ right: fmt(s.corrected.right), left: fmt(s.corrected.left) })
  const [glasses, setGlasses] = useState<EyeValues>({ right: fmt(s.glasses.right), left: fmt(s.glasses.left) })
  const [follow, setFollow] = useState<Record<string, boolean>>({ submit: true, reserve: true })
  const [registered, setRegistered] = useState(false)

  const parsed = {
    uncorrected: { right: parse(uncorrected.right), left: parse(uncorrected.left) },
    corrected: { right: parse(corrected.right), left: parse(corrected.left) },
    glasses: { right: parse(glasses.right), left: parse(glasses.left) },
  }
  const invalid = (Object.values(parsed) as { right: number | null | undefined; left: number | null | undefined }[]).some((g) => g.right === undefined || g.left === undefined)
  const dateInvalid = !/^\d{4}-\d{2}-\d{2}$/.test(examDate) || examDate > today
  const disabled = invalid || dateInvalid || registered

  useEffect(() => {
    return () => {
      if (returnTimer.current !== null) {
        console.info('[O-033] return timer cleanup')
        window.clearTimeout(returnTimer.current)
      }
    }
  }, [])

  const register = () => {
    if (disabled) return
    const clean = (g: { right: number | null | undefined; left: number | null | undefined }) => ({ right: g.right ?? null, left: g.left ?? null })
    const record: VisionRecord = {
      id: `${profileId}_${examDate}_clinic`,
      profileId,
      examDate,
      source: 'clinic',
      clinicName: s.clinicName,
      uncorrected: clean(parsed.uncorrected),
      corrected: clean(parsed.corrected),
      glasses: clean(parsed.glasses),
      registeredVia: 'scan',
    }
    // 同じ検査（同じ id）の再登録では履歴を増やさず上書きする
    const todos: Todo[] = SCAN_FOLLOW_UPS.filter((t) => follow[t.key]).map((t) => ({
      id: `${profileId}_scan_${examDate}_${t.key}`,
      profileId,
      kind: 'scanFollowUp',
      title: t.title,
      date: today,
      done: false,
    }))
    useMiraStore.getState().addVisionRecordFromScan(record, { todos })

    setRegistered(true)
    if (returnTimer.current !== null) window.clearTimeout(returnTimer.current)
    console.info('[O-033] return timer scheduled')
    returnTimer.current = window.setTimeout(() => {
      const state = useMiraStore.getState()
      console.info('[O-033] return timer fired', JSON.stringify({ tab: state.nav.tab, stack: state.nav.stack, popToRoot: typeof state.popToRoot }))
      state.popToRoot()
      console.info('[O-033] return stack after', JSON.stringify(useMiraStore.getState().nav.stack))
    }, 900)
  }

  const row = (label: string, v: EyeValues, set: (v: EyeValues) => void, key: string, narrow = false) => (
    <div className={styles.row}>
      <p className={`${styles.rowLabel} ${narrow ? '' : styles.rowLabelFixed}`}>{label}</p>
      <div className={styles.pair}>
        <ValueInput value={v.right} onChange={(x) => set({ ...v, right: x })} label={`${label} 右目`} invalid={parse(v.right) === undefined} />
        <ValueInput value={v.left} onChange={(x) => set({ ...v, left: x })} label={`${label} 左目`} invalid={parse(v.left) === undefined} />
      </div>
      <span hidden>{key}</span>
    </div>
  )

  return (
    <section className={styles.screen} aria-label="読み取り結果の確認" data-node-id="20:14251">
      <div className={styles.backdrop} data-glisse-backdrop="">
        <img className={styles.bg} src={scanAsset('result-bg.webp')} alt="" />
        <div className={styles.veil} />
      </div>
      <div className="mira-top-glass" aria-hidden="true" />
      <div className={styles.scroll}>
        <header className={styles.header}>
          <GlassButton className={styles.back} type="button" aria-label="戻る" onClick={back}>
            <img src={scanAsset('icon-back.svg')} alt="" />
          </GlassButton>
          <div className={styles.titleBox}>
            <p className={styles.title}>読み取り結果の確認</p>
            <div className={styles.steps}><span /><span /></div>
          </div>
          <span className={styles.spacer} />
        </header>

        <div className={styles.body}>
          <div className={styles.hero}>
            <img src={scanAsset('icon-scan-line.svg')} alt="" width={48} height={48} />
            <p className={styles.done}>読み取り完了</p>
            <p className={styles.lead}>内容が正しいか確認してください</p>
          </div>

          <div className={styles.group}>
            <h2 className={styles.h2}>診察日</h2>
            <label className={styles.dateCard}>
              <span className={styles.dateText}>{dateInvalid ? '日付を入力' : toJaDate(examDate)}</span>
              <img src={scanAsset('icon-calendar.svg')} alt="" width={24} height={24} />
              <input className={styles.dateInput} type="date" value={examDate} max={today} onChange={(e) => setExamDate(e.target.value)} aria-label="診察日" />
            </label>
          </div>

          <div className={styles.group}>
            <h2 className={styles.h2}>診断結果</h2>
            <div className={styles.card}>
              <div className={styles.row}>
                <p className={`${styles.rowLabel} ${styles.rowLabelFixed} ${styles.ghost}`}>裸眼視力</p>
                <div className={styles.pair}>
                  <p className={styles.eye}>右目</p>
                  <p className={styles.eye}>左目</p>
                </div>
              </div>
              {row('裸眼視力', uncorrected, setUncorrected, 'u')}
              {row('矯正視力', corrected, setCorrected, 'c')}
              {row('メガネ・CL視力', glasses, setGlasses, 'g', true)}
              {invalid && <p className={styles.error}>視力は 0.01〜2.0 の数値か「-」で入力してください</p>}
            </div>
          </div>

          <div className={styles.group}>
            <h2 className={styles.h2}>やることリストに追加</h2>
            <div className={styles.list}>
              {SCAN_FOLLOW_UPS.map((t) => (
                <div className={styles.item} key={t.key}>
                  <div className={styles.itemMain}>
                    <span className={styles.itemIcon}><img src={scanAsset('icon-smartphone.svg')} alt="" width={24} height={24} /></span>
                    <div className={styles.itemText}>
                      <p className={styles.itemTitle}>{t.title}</p>
                      <p className={styles.itemNote}>{t.note.replace('ゆき', profile?.displayName ?? 'ゆき')}</p>
                    </div>
                  </div>
                  <Toggle checked={follow[t.key]} label={t.title} onCheckedChange={(checked) => setFollow((f) => ({ ...f, [t.key]: checked }))} />
                </div>
              ))}
            </div>
          </div>

          <button className={`${styles.submit} ${registered ? styles.submitDone : ''}`} type="button" disabled={disabled && !registered} onClick={register}>
            {registered ? '登録しました ✓' : '登録する'}
          </button>
        </div>
      </div>
    </section>
  )
}
