import styles from './Header.module.css'
import GlassButton from './GlassButton'

interface HeaderProps {
  avatar: string
  profileName: string
  onScan: () => void
}

function Header({ avatar, profileName, onScan }: HeaderProps) {
  const avatarSrc = `${import.meta.env.BASE_URL}assets/${avatar}`
  const logoSrc = `${import.meta.env.BASE_URL}assets/logos/mira.svg`
  const scanIconSrc = `${import.meta.env.BASE_URL}assets/icons/scan-line.svg`

  return (
    <header className={styles.header} data-node-id="5:1546" aria-label="ホームヘッダー">
      <img
        className={styles.avatar}
        src={avatarSrc}
        alt={`${profileName}のプロフィール画像`}
        width={48}
        height={48}
        draggable={false}
        data-node-id="5:1547"
      />
      <img
        className={styles.logo}
        src={logoSrc}
        alt="mira"
        width={56.1554}
        height={16}
        draggable={false}
        data-node-id="5:1548"
      />
      <GlassButton className={styles.scanButton} type="button" onClick={onScan} aria-label="受診報告書をスキャン" data-node-id="5:1553">
        <img
          className={styles.scanIcon}
          src={scanIconSrc}
          alt=""
          width={24}
          height={24}
          draggable={false}
          data-node-id="5:1554"
        />
      </GlassButton>
    </header>
  )
}

export default Header
