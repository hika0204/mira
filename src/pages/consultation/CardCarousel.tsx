import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import type { EmblaCarouselType } from 'embla-carousel'
import type { Profile, ProfileId } from '../../types'
import styles from './CardCarousel.module.css'

// T98 / docs/specs/card-carousel.md: Embla 公式 Scale + Loop をベースにした診察券カルーセル
const MIN_SCALE = 0.75
// loop は slide が少ないと成立しない。2人のときは並びを複製して最低この枚数にする
const MIN_SLIDES = 4

type Props = {
  profiles: Profile[]
  activeProfileId: ProfileId
  onSelect: (id: ProfileId) => void
  renderCard: (profile: Profile, selected: boolean) => ReactNode
}

// 公式 Tween の loop 補正（境界をまたぐ slide の diff を 1 周分ずらす）で scale を 1.0〜0.75 に線形補間する
function tweenScale(api: EmblaCarouselType, nodes: (HTMLElement | null)[], eventName?: string) {
  const engine = api.internalEngine()
  const progress = api.scrollProgress()
  const inView = api.slidesInView()
  const isScroll = eventName === 'scroll'
  const snaps = api.scrollSnapList()

  snaps.forEach((snap, snapIndex) => {
    let diff = snap - progress
    engine.slideRegistry[snapIndex].forEach((slideIndex) => {
      if (isScroll && !inView.includes(slideIndex)) return
      if (engine.options.loop) {
        engine.slideLooper.loopPoints.forEach((loopItem) => {
          const target = loopItem.target()
          if (slideIndex === loopItem.index && target !== 0) {
            const sign = Math.sign(target)
            if (sign === -1) diff = snap - (1 + progress)
            if (sign === 1) diff = snap + (1 - progress)
          }
        })
      }
      // 隣の slide までの距離（1 slide 分）を 0.75 とする
      const distance = Math.min(Math.abs(diff) * snaps.length, 1)
      const scale = Math.min(1, Math.max(MIN_SCALE, 1 - (1 - MIN_SCALE) * distance))
      const node = nodes[slideIndex]
      if (node) node.style.transform = `scale(${scale})`
    })
  })
}

export default function CardCarousel({ profiles, activeProfileId, onSelect, renderCard }: Props) {
  const copies = Math.max(1, Math.ceil(MIN_SLIDES / Math.max(profiles.length, 1)))
  const slides = useMemo(() => Array.from({ length: copies }, () => profiles).flat(), [copies, profiles])
  // startIndex は初回だけ。変えると Embla が reInit して先頭の複製へ飛んでしまう
  const [startIndex] = useState(() => Math.max(0, profiles.findIndex((p) => p.id === activeProfileId)))

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'center',
    dragFree: false,
    slidesToScroll: 1,
    axis: 'x',
    startIndex,
  })
  const nodes = useRef<(HTMLElement | null)[]>([])
  const [selected, setSelected] = useState(startIndex)
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect
  const activeRef = useRef(activeProfileId)
  activeRef.current = activeProfileId

  const sync = useCallback((api: EmblaCarouselType, eventName?: string) => tweenScale(api, nodes.current, eventName), [])

  useEffect(() => {
    if (!emblaApi) return
    const handleSelect = () => {
      const index = emblaApi.selectedScrollSnap()
      setSelected(index)
      const profile = slides[index]
      if (profile && profile.id !== activeRef.current) onSelectRef.current(profile.id)
    }
    sync(emblaApi)
    emblaApi
      .on('reInit', sync)
      .on('scroll', (api) => sync(api, 'scroll'))
      .on('slideFocus', sync)
      .on('select', handleSelect)
    return () => {
      emblaApi.off('reInit', sync).off('scroll', sync).off('slideFocus', sync).off('select', handleSelect)
    }
  }, [emblaApi, slides, sync])

  // 外（ヘッダーなど）でプロフィールが切り替わったら、最短距離でそのカードへ動かす
  useEffect(() => {
    if (!emblaApi) return
    const current = emblaApi.selectedScrollSnap()
    if (slides[current]?.id === activeProfileId) return
    const count = slides.length
    for (let step = 1; step <= count / 2; step += 1) {
      const hit = [(current + step) % count, (current - step + count) % count].find((i) => slides[i]?.id === activeProfileId)
      if (hit !== undefined) {
        emblaApi.scrollTo(hit)
        return
      }
    }
  }, [emblaApi, activeProfileId, slides])

  return (
    <section className={styles.carousel} aria-label="家族の診察券" aria-roledescription="carousel" data-node-id="20:12067">
      <div className={styles.viewport} ref={emblaRef}>
        <div className={styles.container}>
          {slides.map((profile, index) => {
            const isSelected = index === selected
            return (
              <div
                className={styles.slide}
                key={index}
                aria-hidden={isSelected ? undefined : true}
                // 中央以外の券をタップしたら、中身のボタンは押さずにその券を中央へ
                onClickCapture={(event) => {
                  if (isSelected) return
                  event.preventDefault()
                  event.stopPropagation()
                  emblaApi?.scrollTo(index)
                }}
              >
                <div className={styles.cardScale} ref={(node) => { nodes.current[index] = node }}>
                  {renderCard(profile, isSelected)}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
