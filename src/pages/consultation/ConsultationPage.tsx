import { useRef, useState, type FormEvent, type TouchEvent } from 'react'
import { Sheet } from '../../components/common/Sheet'
import DemoResetSheet from '../../components/common/DemoResetSheet'
import { DEMO_PAST_NOTE_ANSWER, DEMO_PAST_NOTE_ID } from '../../data/seed'
import type { Appointment, ConsultationNote, Profile, ProfileId } from '../../types'
import { splitDateTime } from '../../features/appointment/format'
import { selectLatestVision } from '../../store/selectors'
import { useMiraStore } from '../../store/useMiraStore'
import styles from './ConsultationPage.module.css'
import GlassButton from '../../components/common/GlassButton'
import { Glass } from 'glisse'

type ModalState = { kind: 'qr' | 'reset' } | { kind: 'note'; note?: ConsultationNote } | null

function displayVision(value: number | null | undefined) {
  if (value == null) return '―'
  return value < 1 ? value.toFixed(2) : value.toFixed(1)
}

function DemoQrCode({ profileId }: { profileId: ProfileId }) {
  const size = 29
  const finders = [[1, 1], [1, size - 8], [size - 8, 1]]

  function finderCell(row: number, column: number): boolean | null {
    for (const [top, left] of finders) {
      const y = row - top
      const x = column - left
      if (y < 0 || y > 6 || x < 0 || x > 6) continue
      return y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4)
    }
    return null
  }

  const seed = profileId === 'yuki' ? 11 : 29
  const cells: { x: number; y: number }[] = []
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const finder = finderCell(row, column)
      const timing = row === 8 || column === 8
      const dark = finder ?? (timing ? (row + column) % 2 === 0 : (row * 17 + column * 31 + seed) % 7 < 3)
      if (dark) cells.push({ x: column, y: row })
    }
  }

  return (
    <svg className={styles.qrCode} viewBox="0 0 29 29" role="img" aria-label="読み取りできないデモ用QRコード">
      <rect width="29" height="29" rx="1.5" fill="white" />
      {cells.map(({ x, y }) => <rect key={y + '-' + x} x={x} y={y} width="1" height="1" fill="#08072f" />)}
    </svg>
  )
}

function ProfileInsuranceCard({ profile, onOpenQr }: { profile: Profile; onOpenQr: () => void }) {
  const isYuki = profile.id === 'yuki'
  return (
    <article
      className={styles.insuranceCard}
      aria-label={profile.displayName + 'のデモ診察券'}
      data-glisse-backdrop=""
    >
      <Glass className={styles.insuranceSurface} tint="rgba(255, 255, 255, 0.08)">
        <div className={styles.cardGlow} />
        <div className={styles.cardTopline}>
          <img src={import.meta.env.BASE_URL + 'assets/logos/mira.svg'} alt="mira" width="57" height="16" />
          <span>デモ診察券</span>
        </div>
        <div className={styles.cardIdentity}>
          <span className={styles.reading}>{isYuki ? 'すずき ゆき' : 'さとう あき'}</span>
          <strong>{profile.fullName}</strong>
          <span className={styles.cardNumber}>DEMO No. {isYuki ? '0000-0001' : '0000-0002'}</span>
        </div>
        <button className={styles.qrOpenButton} type="button" onClick={onOpenQr}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9h3v3H8zM14 9h2M14 12h3M9 15v2M14 16h3" />
          </svg>
          <span>受付のQRコードを読み取る</span>
        </button>
      </Glass>
    </article>
  )
}
function AppointmentCard({ appointment, onOpen }: { appointment: Appointment | undefined; onOpen: () => void }) {
  const formatted = appointment ? splitDateTime(appointment.at) : null

  return (
    <article className={styles.appointmentCard}>
      <div className={styles.appointmentRow}>
        <img
          className={styles.clinicPhoto}
          src={import.meta.env.BASE_URL + 'assets/clinics/sakura-clinic.jpg'}
          alt="さくら眼科の外観"
        />
        <div className={styles.appointmentDetails}>
          <span className={styles.eyebrow}>かかりつけ</span>
          <strong className={styles.clinicName}>{appointment?.clinicName ?? 'さくら眼科'}</strong>
          <span className={styles.clinicSubline}>院長 佐々木真里／小児眼科</span>
          {appointment && formatted ? (
            <>
              <span className={styles.reservationStatus}><i />予約済み</span>
              <strong className={styles.appointmentDate}>
                {formatted.label}<small>({formatted.weekday})</small> {formatted.time}
              </strong>
            </>
          ) : (
            <span className={styles.noAppointment}>現在、予約はありません</span>
          )}
        </div>
      </div>
      <button className={styles.appointmentButton} type="button" onClick={onOpen}>
        {appointment ? '予約の変更' : '予約する'}
      </button>
    </article>
  )
}

function VisionCard({ profileId, onOpen }: { profileId: ProfileId; onOpen: () => void }) {
  const record = useMiraStore((state) => selectLatestVision(profileId, state))
  const rows = [
    { label: '裸眼視力', value: record?.uncorrected },
    { label: '矯正視力', value: record?.corrected },
    { label: 'メガネ・CL視力', value: record?.glasses },
  ]

  return (
    <button className={styles.visionCard} type="button" onClick={onOpen} aria-label="視力の推移を見る">
      <div className={styles.visionTable}>
        <div className={styles.visionHeader}><span /><span>右目</span><span>左目</span></div>
        {rows.map((row) => (
          <div className={styles.visionRow} key={row.label}>
            <span>{row.label}</span>
            <strong>{displayVision(row.value?.right)}</strong>
            <strong>{displayVision(row.value?.left)}</strong>
          </div>
        ))}
      </div>
      <span className={styles.visionDate}>
        {record ? record.examDate.replace(/-/g, '.') + ' ・ ' + (record.clinicName ?? '眼科') : '検査記録はありません'}
      </span>
      <span className={styles.visionChevron} aria-hidden="true">›</span>
    </button>
  )
}

export function ConsultationPage() {
  const profiles = useMiraStore((state) => state.profiles)
  const activeProfileId = useMiraStore((state) => state.activeProfileId)
  const activeProfile = profiles.find((profile) => profile.id === activeProfileId)
  const setActiveProfile = useMiraStore((state) => state.setActiveProfile)
  const appointments = useMiraStore((state) => state.appointments)
  const notes = useMiraStore((state) => state.consultationNotes)
  const demoDateTime = useMiraStore((state) => state.demoDateTime)
  const pushScreen = useMiraStore((state) => state.pushScreen)
  const addNote = useMiraStore((state) => state.addNote)
  const updateNote = useMiraStore((state) => state.updateNote)
  const deleteNote = useMiraStore((state) => state.deleteNote)
  const [modal, setModal] = useState<ModalState>(null)
  const [checkedIn, setCheckedIn] = useState<Record<string, boolean>>({})
  const [swipeStart, setSwipeStart] = useState<number | null>(null)
  const [slideDir, setSlideDir] = useState<'next' | 'prev' | null>(null)
  // C03: 初回表示のメモは動かさず、あとから増えたメモだけ挿入アニメーションする
  const seenNoteIds = useRef<Set<string> | null>(null)
  if (seenNoteIds.current === null) seenNoteIds.current = new Set(notes.map((note) => note.id))
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')

  if (!activeProfile) return null

  const profileIndex = profiles.findIndex((profile) => profile.id === activeProfile.id)
  const previousProfile = profiles[(profileIndex - 1 + profiles.length) % profiles.length]
  const nextProfile = profiles[(profileIndex + 1) % profiles.length]
  const activeAppointment = appointments
    .filter((item) => item.profileId === activeProfile.id && (item.status === 'scheduled' || item.status === 'checkedIn'))
    .sort((a, b) => a.at.localeCompare(b.at))[0]
  const activeNotes = notes
    .filter((note) => note.profileId === activeProfile.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const canCheckIn = Boolean(activeAppointment && activeAppointment.status === 'scheduled' && !checkedIn[activeProfile.id])

  function changeProfile(profile: Profile, direction?: 'next' | 'prev') {
    if (profile.id === activeProfile?.id) return
    setSlideDir(direction ?? (profiles.findIndex((item) => item.id === profile.id) > profileIndex ? 'next' : 'prev'))
    setActiveProfile(profile.id)
  }

  function handleTouchStart(event: TouchEvent<HTMLElement>) {
    setSwipeStart(event.touches[0]?.clientX ?? null)
  }

  function handleTouchEnd(event: TouchEvent<HTMLElement>) {
    if (swipeStart === null) return
    const delta = (event.changedTouches[0]?.clientX ?? swipeStart) - swipeStart
    if (Math.abs(delta) > 48) changeProfile(delta < 0 ? nextProfile : previousProfile, delta < 0 ? 'next' : 'prev')
    setSwipeStart(null)
  }

  function openNoteEditor(note?: ConsultationNote) {
    setQuestion(note?.question ?? '')
    setAnswer(note?.answer ?? '')
    setModal({ kind: 'note', note })
  }

  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanQuestion = question.trim()
    const cleanAnswer = answer.trim()
    if (!cleanQuestion) return

    if (modal?.kind === 'note' && modal.note) {
      updateNote(modal.note.id, { question: cleanQuestion, answer: cleanAnswer || undefined })
    } else {
      addNote(cleanQuestion)
      if (cleanAnswer) {
        const created = useMiraStore.getState().consultationNotes
          .slice()
          .reverse()
          .find((note) => note.profileId === activeProfileId && note.question === cleanQuestion && note.updatedAt === demoDateTime)
        if (created) updateNote(created.id, { answer: cleanAnswer })
      }
    }
    setModal(null)
    setQuestion('')
    setAnswer('')
  }

  function sectionTitle(title: string, onMore?: () => void, moreLabel = '詳しくみる') {
    return (
      <div className={styles.sectionHeading}>
        <h2>{title}</h2>
        {onMore && <button type="button" onClick={onMore}>{moreLabel}<span aria-hidden="true">›</span></button>}
      </div>
    )
  }

  return (
    <div className={styles.page} data-node-id="20:11289" role="region" aria-label="診察">
      <div className={styles.topGradient}>
        <header className={styles.header}>
          <h1>診察</h1>
          <div className={styles.headerActions}>
            <GlassButton type="button" aria-label="受診報告書をスキャン" onClick={() => pushScreen('scan-camera')}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M9 12h6" /></svg>
            </GlassButton>
            <GlassButton type="button" aria-label="受付QRコードを表示" onClick={() => setModal({ kind: 'qr' })}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM8 9h3v3H8zM14 9h2M14 12h3M8 15h2v2H8zM14 16h3" /></svg>
            </GlassButton>
          </div>
        </header>
      </div>

      <section
        className={styles.carousel}
        aria-label="家族の診察券"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onMouseDown={(event) => setSwipeStart(event.clientX)}
        onMouseUp={(event) => {
          if (swipeStart === null) return
          const delta = event.clientX - swipeStart
          if (Math.abs(delta) > 48) changeProfile(delta < 0 ? nextProfile : previousProfile, delta < 0 ? 'next' : 'prev')
          setSwipeStart(null)
        }}
      >
        <div className={styles.peekCard} aria-hidden="true" />
        <div
          key={activeProfile.id}
          className={slideDir === 'next' ? styles.slideNext : slideDir === 'prev' ? styles.slidePrev : undefined}
        >
          <ProfileInsuranceCard profile={activeProfile} onOpenQr={() => setModal({ kind: 'qr' })} />
        </div>
        <div className={styles.carouselDots} aria-label="診察券を選択">
          {profiles.map((profile) => (
            <button
              key={profile.id}
              className={profile.id === activeProfile.id ? styles.activeDot : ''}
              type="button"
              aria-label={profile.displayName + 'の診察券'}
              aria-current={profile.id === activeProfile.id ? 'true' : undefined}
              onClick={() => changeProfile(profile)}
            />
          ))}
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          {sectionTitle('眼科の予約', () => pushScreen('appointment-edit'))}
          <AppointmentCard appointment={activeAppointment} onOpen={() => pushScreen('appointment-edit')} />
        </section>

        <section className={styles.section}>
          {sectionTitle('現在の視力', () => pushScreen('vision-history'))}
          <VisionCard profileId={activeProfile.id} onOpen={() => pushScreen('vision-history')} />
        </section>

        <section className={styles.section}>
          {sectionTitle('聞きたいこと', () => openNoteEditor(), '＋ 追加する')}
          <p className={styles.notesHint}>本人・保護者のメモです。受診後の記録もここに残せます。</p>
          {activeNotes.length === 0 ? (
            <div className={styles.emptyNotes}>聞きたいことをメモしておきましょう。</div>
          ) : (
            <div className={styles.noteList}>
              {activeNotes.map((note) => (
                <article className={`${styles.noteCard} ${seenNoteIds.current?.has(note.id) ? '' : styles.noteEnter}`} key={note.id}>
                  <span className={styles.noteLabel}>{note.answer ? '過去に聞いたこと' : '聞きたいこと'}</span>
                  <p>{note.question}</p>
                  {note.answer && (
                    <div className={styles.answerBlock}>
                      <span>{note.id === DEMO_PAST_NOTE_ID && note.answer === DEMO_PAST_NOTE_ANSWER ? '受診後のメモ（デモ例）' : '受診後のメモ'}</span>
                      <p>{note.answer}</p>
                      {note.createdAt < demoDateTime && (
                        <small className={styles.demoCaveat}>デモ用の例文です。実際の医療上の助言ではありません。</small>
                      )}
                    </div>
                  )}
                  <div className={styles.noteActions}>
                    <button type="button" onClick={() => openNoteEditor(note)}>編集</button>
                    <button type="button" onClick={() => deleteNote(note.id)}>削除</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className={styles.resetArea}>
          <button
            className={styles.resetLink}
            type="button"
            onClick={() => setModal({ kind: 'reset' })}
          >
            デモデータを初期状態に戻す
          </button>
        </div>
      </div>

      <DemoResetSheet open={modal?.kind === 'reset'} onClose={() => setModal(null)} />
      <Sheet open={modal?.kind === 'qr'} onClose={() => setModal(null)} label="デモ受付QRコード">
        <div className={styles.qrSheet}>
          <button className={styles.closeButton} type="button" aria-label="閉じる" onClick={() => setModal(null)}>×</button>
          <span className={styles.modalEyebrow}>受付はデモです</span>
          <h2>受付用QRコード</h2>
          <p>このコードは読み取りできません。医療機関との通信は行いません。</p>
          <DemoQrCode profileId={activeProfile.id} />
          {checkedIn[activeProfile.id] ? (
            <div className={styles.checkedInMessage}>受付しました（デモ）</div>
          ) : (
            <button
              className={styles.primaryButton}
              type="button"
              disabled={!canCheckIn}
              onClick={() => setCheckedIn((current) => ({ ...current, [activeProfile.id]: true }))}
            >
              {activeAppointment ? 'デモとして受付する' : '予約がないため受付できません'}
            </button>
          )}
        </div>
      </Sheet>

      <Sheet
        open={modal?.kind === 'note'}
        onClose={() => setModal(null)}
        label={modal?.kind === 'note' && modal.note ? '聞きたいことを編集' : '聞きたいことを追加'}
      >
        <div className={styles.noteSheet}>
          <button className={styles.closeButton} type="button" aria-label="閉じる" onClick={() => setModal(null)}>×</button>
          <h2>{modal?.kind === 'note' && modal.note ? 'メモを編集' : '聞きたいことを追加'}</h2>
          <form onSubmit={saveNote}>
            <label htmlFor="consultation-question">聞きたいこと</label>
            <textarea
              id="consultation-question"
              autoFocus={modal?.kind === 'note'}
              rows={3}
              maxLength={240}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="診察で確認したいことを入力"
              required
            />
            <label htmlFor="consultation-answer">受診後のメモ（任意）</label>
            <textarea
              id="consultation-answer"
              rows={3}
              maxLength={500}
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="本人・保護者が記録できます"
            />
            <button className={styles.primaryButton} type="submit">
              {modal?.kind === 'note' && modal.note ? '変更を保存' : 'メモを保存'}
            </button>
          </form>
        </div>
      </Sheet>
    </div>
  )
}

export default ConsultationPage
