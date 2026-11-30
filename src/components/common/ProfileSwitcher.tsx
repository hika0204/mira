import type { ProfileId } from '../../types'
import { useMiraStore } from '../../store/useMiraStore'
import styles from './ProfileSwitcher.module.css'

function ProfileSwitcher() {
  const profiles = useMiraStore((state) => state.profiles)
  const activeProfileId = useMiraStore((state) => state.activeProfileId)
  const setActiveProfile = useMiraStore((state) => state.setActiveProfile)

  if (profiles.length < 2) return null

  const profileOrder: ProfileId[] = ['yuki', 'aki']
  const currentIndex = profileOrder.indexOf(activeProfileId)
  const previousId = profileOrder[(currentIndex - 1 + profileOrder.length) % profileOrder.length]
  const nextId = profileOrder[(currentIndex + 1) % profileOrder.length]
  const activeProfile = profiles.find((profile) => profile.id === activeProfileId)
  const previousProfile = profiles.find((profile) => profile.id === previousId)
  const nextProfile = profiles.find((profile) => profile.id === nextId)

  if (!activeProfile || !previousProfile || !nextProfile) return null

  const leftIconSrc = `${import.meta.env.BASE_URL}assets/icons/profile-chevron-left.svg`

  return (
    <div className={styles.switcher} data-node-id="5:1570" aria-label="プロフィール切り替え">
      <button
        className={styles.arrowButton}
        type="button"
        aria-label={`前のプロフィール：${previousProfile.displayName}`}
        onClick={() => setActiveProfile(previousProfile.id)}
        data-node-id="5:1571"
      >
        <img className={styles.leftArrow} src={leftIconSrc} alt="" width={32} height={32} draggable={false} />
      </button>
      <span className={styles.profileName} data-node-id="5:1572">
        {activeProfile.displayName}
      </span>
      <button
        className={styles.arrowButton}
        type="button"
        aria-label={`次のプロフィール：${nextProfile.displayName}`}
        onClick={() => setActiveProfile(nextProfile.id)}
        data-node-id="5:1573"
      >
        <img className={styles.rightArrow} src={leftIconSrc} alt="" width={32} height={32} draggable={false} data-node-id="5:1574" />
      </button>
    </div>
  )
}

export default ProfileSwitcher
