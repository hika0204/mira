import { execFileSync } from 'node:child_process'
import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test'

async function measureInk(page: Page, normalPng: Buffer, transparentPng: Buffer) {
  return page.evaluate(async ({ normalBase64, transparentBase64 }) => {
    const imagePixels = async (base64: string) => {
      const image = new Image()
      image.src = `data:image/png;base64,${base64}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d', { willReadFrequently: true })!
      context.drawImage(image, 0, 0)
      return { width: canvas.width, height: canvas.height, data: context.getImageData(0, 0, canvas.width, canvas.height).data }
    }
    const normal = await imagePixels(normalBase64)
    const transparent = await imagePixels(transparentBase64)
    if (normal.width !== transparent.width || normal.height !== transparent.height) {
      throw new Error('Normal and transparent screenshots have different dimensions')
    }

    const changedRows: number[] = []
    for (let y = 0; y < normal.height; y += 1) {
      let rowChanged = false
      for (let x = 0; x < normal.width; x += 1) {
        const offset = (y * normal.width + x) * 4
        const difference = Math.max(
          Math.abs(normal.data[offset] - transparent.data[offset]),
          Math.abs(normal.data[offset + 1] - transparent.data[offset + 1]),
          Math.abs(normal.data[offset + 2] - transparent.data[offset + 2]),
        )
        if (difference > 12) {
          rowChanged = true
          break
        }
      }
      if (rowChanged) changedRows.push(y)
    }

    if (changedRows.length === 0) throw new Error('No changed pixel rows found after making the label transparent')
    const inkTop = changedRows[0]
    const inkBottom = changedRows.at(-1)!
    const top = inkTop
    const bottom = normal.height - 1 - inkBottom
    return {
      width: normal.width,
      height: normal.height,
      inkTop,
      inkBottom,
      changedRows,
      top,
      bottom,
      difference: Math.abs(top - bottom),
    }
  }, { normalBase64: normalPng.toString('base64'), transparentBase64: transparentPng.toString('base64') })
}

function resolvedFontFamily(font: string) {
  return execFileSync('fc-match', ['--format=%{family}', font], { encoding: 'utf8' }).trim()
}

function ensureIpaGothicInstalled() {
  if (process.platform !== 'linux' || !process.env.CI) return
  if (!/ipa\s*gothic/i.test(resolvedFontFamily('IPAGothic'))) {
    execFileSync('sudo', ['apt-get', 'install', '-y', 'fonts-ipafont-gothic'], { stdio: 'inherit' })
    execFileSync('fc-cache', ['-f'], { stdio: 'ignore' })
  }
  const resolved = resolvedFontFamily('IPAGothic')
  if (!/ipa\s*gothic/i.test(resolved)) throw new Error(`IPA Gothic font is unavailable (fc-match: ${resolved})`)
}

async function captureInk(page: Page, frame: Locator, fontFamily: string, labelText: string, testInfo: TestInfo) {
  // 白い枠（記録期間）を基準に測る。同じ文字はタブの層とつまみ（lens）の層の2か所にあるので、両方を対象にする。
  const setLabelStyle = (mode: 'font' | 'transparent' | 'restore') => frame.evaluate((root, { mode, family, text }) => {
    const labels = [...root.querySelectorAll<HTMLElement>('.lg-tab-text')].filter((element) => element.textContent?.trim() === text)
    const targets = labels.flatMap((element) => [element, ...element.querySelectorAll<HTMLElement>('*')])
    for (const element of targets) {
      if (mode === 'font') {
        element.dataset.inkStyle = element.getAttribute('style') ?? ''
        element.style.setProperty('font-family', family, 'important')
      } else if (mode === 'transparent') {
        element.style.setProperty('color', 'transparent', 'important')
      } else {
        const style = element.dataset.inkStyle ?? ''
        if (style) element.setAttribute('style', style)
        else element.removeAttribute('style')
        delete element.dataset.inkStyle
      }
    }
    return labels.length
  }, { mode, family: fontFamily, text: labelText })

  expect(await setLabelStyle('font'), `${labelText}: ラベルが見つかる`).toBeGreaterThan(0)
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  })

  const normal = await frame.screenshot({ animations: 'disabled', scale: 'css' })
  await setLabelStyle('transparent')
  const transparent = await frame.screenshot({ animations: 'disabled', scale: 'css' })
  await setLabelStyle('restore')

  await testInfo.attach(`ink-${fontFamily.replaceAll(' ', '-')}-${labelText}-normal.png`, { body: normal, contentType: 'image/png' })
  await testInfo.attach(`ink-${fontFamily.replaceAll(' ', '-')}-${labelText}-transparent.png`, { body: transparent, contentType: 'image/png' })
  return measureInk(page, normal, transparent)
}

const viewports = [
  { name: '390x844', width: 390, height: 844 },
  { name: '390x664', width: 390, height: 664 },
  { name: '402x874', width: 402, height: 874 },
]

const tabs = ['ホーム', '記録', '目薬', '診察'] as const

test.beforeAll(() => {
  ensureIpaGothicInstalled()
})

async function openFreshApp(page: Page) {
  // Adobe Fonts の外部応答と保存済み状態を、既存の画面確認テストと同じ条件にする。
  await page.route('**/use.typekit.net/**', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }))
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(page.getByRole('tablist').first()).toBeVisible()
}

async function selectTab(page: Page, tab: typeof tabs[number]) {
  await page.getByRole('tab', { name: tab, exact: true }).click()
}

async function openFreshAppWithToolbar(page: Page) {
  await page.addInitScript(() => {
    const visualViewport = window.visualViewport
    if (!visualViewport) throw new Error('WebKit の visualViewport がありません')

    try {
      Object.defineProperty(visualViewport, 'height', {
        configurable: true,
        get: () => window.innerHeight - 133,
      })
    } catch {
      const simulatedViewport = new EventTarget() as EventTarget & { height: number; offsetTop: number }
      Object.defineProperties(simulatedViewport, {
        height: { configurable: true, get: () => window.innerHeight - 133 },
        offsetTop: { configurable: true, get: () => 0 },
      })
      Object.defineProperty(window, 'visualViewport', { configurable: true, value: simulatedViewport })
    }
  })
  await page.route('**/use.typekit.net/**', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }))
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(page.getByRole('tablist').first()).toBeVisible()
  await expect.poll(() => page.evaluate(() => window.innerHeight - (window.visualViewport?.height ?? window.innerHeight))).toBe(133)
}

async function scrollToBottomWithNavigationVisible(scroller: ReturnType<Page['getByTestId']>, nav: ReturnType<Page['locator']>) {
  const scrollArea = await scroller.evaluateHandle((element) => element.closest('.homeScroll') ?? element.closest('.appShell'))
  // Keep the nav shown while measuring end-of-content spacing; T5 separately tests real hide/show scrolls.
  await scrollArea.evaluate((element) => { (element as HTMLElement).dataset.sheetDragging = 'true' })
  await scroller.evaluate((element) => { element.scrollTop = element.scrollHeight })
  await expect.poll(() => scroller.evaluate((element) =>
    Math.abs(element.scrollHeight - element.clientHeight - element.scrollTop),
  )).toBeLessThanOrEqual(1)
  await expect(nav).toHaveAttribute('data-hidden', 'false')
  await scrollArea.evaluate((element) => { delete (element as HTMLElement).dataset.sheetDragging })
}

async function settleScroll(page: Page) {
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  }))
}

async function waitForNavigationInViewport(nav: ReturnType<Page['locator']>) {
  await expect.poll(() => nav.evaluate((element) => {
    const box = element.getBoundingClientRect()
    const viewport = window.visualViewport
    const top = viewport?.offsetTop ?? 0
    const bottom = top + (viewport?.height ?? window.innerHeight)
    return box.top >= top - 1 && box.bottom <= bottom + 1
  })).toBe(true)
}

async function waitForViewportClearance(page: Page, scrollerTestId: string) {
  await expect.poll(() => page.evaluate((testId) => {
    const scroller = document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)
    const shell = document.querySelector<HTMLElement>('.appShell')
    const viewport = window.visualViewport
    const visibleBottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight
    const shellBottom = shell?.getBoundingClientRect().bottom ?? visibleBottom
    const scrollAreaBottom = Math.min(scroller?.getBoundingClientRect().bottom ?? shellBottom, shellBottom)
    const expected = Math.max(0, scrollAreaBottom - visibleBottom)
    const actual = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mira-obscured-bottom')) || 0
    return Math.abs(actual - expected)
  }, scrollerTestId)).toBeLessThanOrEqual(1)
}

async function restoreScrollAndNavigation(scroller: ReturnType<Page['getByTestId']>, nav: ReturnType<Page['locator']>, page: Page) {
  await scroller.evaluate((element) => { element.scrollTop = 0 })
  await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBe(0)
  await settleScroll(page)
  await expect(nav).toHaveAttribute('data-hidden', 'false')
  await waitForNavigationInViewport(nav)
}

for (const viewport of viewports) {
  test.describe(`layout regressions ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } })

    test('T1 最後のカードとナビの間隔が24〜240px', async ({ page }, testInfo) => {
      await openFreshApp(page)
      const measurements: Array<{ viewport: string; tab: string; gap: number; lastElement: string }> = []

      const targets = [
        { tab: 'ホーム', sheetId: 'home-sheet', scrollerId: 'home-scroller', handle: '直近の記録を引き上げる' },
        { tab: '記録', sheetId: 'records-sheet', scrollerId: 'records-scroller', handle: 'デバイス別の記録を広げる' },
        { tab: '目薬', sheetId: 'medication-sheet', scrollerId: 'medication-scroller', handle: '点眼詳細を開く' },
        { tab: '診察', sheetId: 'consultation-scroller', scrollerId: 'consultation-scroller' },
      ] as const

      for (const target of targets) {
        await selectTab(page, target.tab)

        if ('handle' in target) {
          const handle = page.getByRole('button', { name: target.handle, exact: true })
          // 390×664では記録シートのハンドルが4pxだけ見えるため、レイアウト計測ではDOM clickで展開する。
          await handle.evaluate((element) => (element as HTMLButtonElement).click())
          await expect(page.getByTestId(target.sheetId).locator('button').first()).toHaveAttribute('aria-expanded', 'true')
          await page.waitForTimeout(350)
        }

        const scroller = page.getByTestId(target.scrollerId)
        await expect(scroller).toBeVisible()
        const nav = page.locator('nav[aria-label="メインナビゲーション"]')
        await scrollToBottomWithNavigationVisible(scroller, nav)

        const lastContent = target.tab === '診察'
          ? page.getByTestId('consultation-content').locator(':scope > *').last()
          : scroller.locator(':scope > *').last()
        const [lastBox, navBox] = await Promise.all([
          lastContent.boundingBox(),
          page.locator('nav[aria-label="メインナビゲーション"]').boundingBox(),
        ])
        expect(lastBox, `${target.tab}: 最後のカード`).not.toBeNull()
        expect(navBox, `${target.tab}: ナビ`).not.toBeNull()

        const gap = navBox!.y - (lastBox!.y + lastBox!.height)
        const lastElement = await lastContent.evaluate((element) => {
          const nodeId = element.getAttribute('data-node-id')
          return `${element.tagName.toLowerCase()}${nodeId ? `[data-node-id="${nodeId}"]` : ''}`
        })
        measurements.push({ viewport: viewport.name, tab: target.tab, gap: Number(gap.toFixed(2)), lastElement })
        expect(gap, `${target.tab}: 最後のカード下端とナビ上端の間隔 (${gap.toFixed(2)}px)`).toBeGreaterThanOrEqual(24)
        expect(gap, `${target.tab}: 余白の上限 (${gap.toFixed(2)}px)`).toBeLessThanOrEqual(240)
        await restoreScrollAndNavigation(scroller, nav, page)
      }

      console.log(`O-031 T1 ${viewport.name} ${JSON.stringify(measurements)}`)
      await testInfo.attach('T1-layout-gaps.json', { body: JSON.stringify(measurements, null, 2), contentType: 'application/json' })
    })

    test('T2 記録期間の4ラベルが白い枠の中央（タブとつまみが揃い、枠から測ったインクの上下差1px以内・Noto / IPA）', async ({ page }, testInfo) => {
      // 選択4状態 × フォント2種 × 4文字で、枠のスクショを 64 枚撮る。CI では 60 秒を超えることがある。
      test.setTimeout(240_000)
      await openFreshApp(page)
      await selectTab(page, '記録')
      const textBoxSupport = await page.evaluate(() => ({
        textBoxTrim: CSS.supports('text-box-trim', 'trim-both'),
        ideographicEdge: CSS.supports('text-box-edge', 'ideographic'),
      }))

      const frame = page.getByRole('radiogroup', { name: '記録期間' })
      const radios = frame.locator('[role="radio"]')
      await expect(radios).toHaveCount(4)
      const fonts = ['Noto Sans CJK JP', 'IPAGothic']
      const labels = ['日', '週', '月', '年']
      const geometry: Array<{ viewport: string; selected: string; frameTop: number; thumbTop: number; thumbHeight: number; tabs: Array<{ label: string; top: number; height: number }> }> = []
      const metrics: Array<{
        viewport: string
        selected: string
        font: string
        label: string
        width: number
        height: number
        inkTop: number
        inkBottom: number
        top: number
        bottom: number
        difference: number
      }> = []

      for (const selected of labels) {
        await radios.filter({ hasText: selected }).click()
        await expect(radios.filter({ hasText: selected })).toHaveAttribute('aria-checked', 'true')
        // 押した直後は、つまみの動き用の複製（aria-hidden）が重なる。消えてから測る。
        await expect(page.locator('[aria-label="記録期間"][aria-hidden="true"]')).toHaveCount(0)
        await page.waitForTimeout(300)

        const box = await frame.evaluate((root) => {
          const rect = (element: Element | null) => element!.getBoundingClientRect()
          const thumb = rect(root.querySelector('.lg-segmented-thumb'))
          return {
            frameTop: rect(root).top,
            thumbTop: thumb.top,
            thumbHeight: thumb.height,
            tabs: [...root.querySelectorAll('.lg-tab')].map((tab) => ({ label: tab.textContent?.trim() ?? '', top: rect(tab).top, height: rect(tab).height })),
          }
        })
        geometry.push({ viewport: viewport.name, selected, ...box })
        expect(box.tabs, 'タブ4つ').toHaveLength(4)
        for (const tab of box.tabs) {
          expect(Math.abs(tab.top - box.thumbTop), `${selected}選択時 ${tab.label}: タブの top (${tab.top}) とつまみの top (${box.thumbTop})`).toBeLessThanOrEqual(0.5)
          expect(Math.abs(tab.height - box.thumbHeight), `${selected}選択時 ${tab.label}: タブの高さ (${tab.height}) とつまみの高さ (${box.thumbHeight})`).toBeLessThanOrEqual(0.5)
        }

        for (const font of fonts) {
          await page.evaluate(async (family) => {
            await document.fonts.load(`500 16px "${family}"`, '日週月年')
          }, font)
          for (const label of labels) {
            const ink = await captureInk(page, frame, font, label, testInfo)
            metrics.push({ viewport: viewport.name, selected, font, label, ...ink })
          }
        }
      }

      console.log(`O-047 T2 geometry ${viewport.name} ${JSON.stringify(geometry)}`)
      await testInfo.attach('T2-segment-geometry.json', { body: JSON.stringify(geometry, null, 2), contentType: 'application/json' })
      console.log(`O-043 T2 support ${viewport.name} ${JSON.stringify(textBoxSupport)}`)
      console.log(`O-043 T2 ${viewport.name} ${JSON.stringify(metrics)}`)
      await testInfo.attach('T2-segment-pixel-ink-margins.json', { body: JSON.stringify(metrics, null, 2), contentType: 'application/json' })
      await testInfo.attach('T2-text-box-support.json', { body: JSON.stringify(textBoxSupport, null, 2), contentType: 'application/json' })
      const failures = metrics.filter((metric) => metric.difference > 1)
      expect(failures, `文字インクの上下差が1pxを超えています: ${JSON.stringify(failures)}`).toEqual([])
    })

    test('T6 今日の記録のバーで、続いている計測は1本のブロックになる（Figma 5:1596）', async ({ page }, testInfo) => {
      await openFreshApp(page)
      const results: unknown[] = []

      for (const profile of ['ゆき', 'あき']) {
        if (profile === 'あき') await page.getByRole('button', { name: /次のプロフィール/ }).click()
        await expect(page.getByText(profile, { exact: true }).first()).toBeVisible()
        const track = page.getByTestId('home-timeline-track')
        await expect(track).toBeVisible()

        const measured = await track.evaluate((root) => {
          const segments = [...root.querySelectorAll<HTMLElement>('[data-testid="home-timeline-segment"]')].map((element) => {
            const rect = element.getBoundingClientRect()
            return {
              status: element.dataset.segmentStatus ?? '',
              start: Number(element.dataset.startMinute),
              duration: Number(element.dataset.durationMinutes),
              left: rect.left,
              right: rect.right,
              width: rect.width,
              bands: [...element.querySelectorAll<HTMLElement>('[data-testid="home-timeline-too-close-band"]')].map((band) => {
                const bandRect = band.getBoundingClientRect()
                return { left: bandRect.left, right: bandRect.right }
              }),
            }
          })
          return segments
        })

        // データ上の「続いている計測区間」（1時間ごとの good + tooClose を時刻順につないだもの）
        const blocks = measured.filter((segment) => segment.status === 'measured')
        results.push({ viewport: viewport.name, profile, segments: measured.map(({ status, start, duration, width }) => ({ status, start, duration, width: Number(width.toFixed(2)) })) })

        expect(blocks.length, `${profile}: 計測ブロックの数（Figma と同じ2本）`).toBe(2)
        for (let index = 1; index < measured.length; index += 1) {
          expect(measured[index].status, `${profile}: 同じ種類のブロックが隣り合わない（${index}番目）`).not.toBe(measured[index - 1].status)
          expect(measured[index].start, `${profile}: ブロックが時刻順に続く（${index}番目）`).toBe(measured[index - 1].start + measured[index - 1].duration)
        }
        const unmeasured = measured.filter((segment) => segment.status === 'unmeasured')
        for (const segment of unmeasured) {
          expect(segment.width, `${profile}: 未計測ブロックの幅（${segment.start}分から）が 2px 以上`).toBeGreaterThanOrEqual(2)
        }
        const firstBlock = measured.indexOf(blocks[0])
        const secondBlock = measured.indexOf(blocks[1])
        expect(measured.slice(firstBlock + 1, secondBlock).map((segment) => segment.status), `${profile}: 計測ブロックの間は未計測1つ`).toEqual(['unmeasured'])
        for (const block of blocks) {
          expect(block.bands.length, `${profile}: 計測ブロック（${block.start}分から）にオレンジの帯がある`).toBeGreaterThan(0)
          for (const band of block.bands) {
            expect(band.left, `${profile}: 帯の left がブロック内`).toBeGreaterThanOrEqual(block.left - 0.5)
            expect(band.right, `${profile}: 帯の right がブロック内`).toBeLessThanOrEqual(block.right + 0.5)
          }
        }
      }

      console.log(`O-046 T6 ${viewport.name} ${JSON.stringify(results)}`)
      await testInfo.attach('T6-home-timeline.json', { body: JSON.stringify(results, null, 2), contentType: 'application/json' })
    })

    test('T7 診察タブ：ステータスバーの色・タイトル位置・白い面の塗り', async ({ page }, testInfo) => {
      await openFreshApp(page)
      const themeColor = () => page.locator('meta[name="theme-color"]').getAttribute('content')
      const titleTop = (name: string) => page.getByRole('heading', { level: 1, name, exact: true }).evaluate((element) => element.getBoundingClientRect().top)

      await selectTab(page, '目薬')
      await expect.poll(themeColor).toBe('#7565fb')
      const medicationTop = await titleTop('目薬')

      await selectTab(page, '診察')
      await expect.poll(themeColor).toBe('#261e6e')
      await expect(page.locator('.mira-status-bar-glass')).toHaveAttribute('data-screen', 'consultation')
      const consultationTop = await titleTop('診察')
      expect(Math.abs(consultationTop - medicationTop), `診察 ${consultationTop} と 目薬 ${medicationTop} のタイトル上端`).toBeLessThanOrEqual(2)

      const sheet = await page.locator('[data-node-id="20:11305"]').evaluate((element) => {
        const style = getComputedStyle(element, '::before')
        return { backgroundImage: style.backgroundImage }
      })
      expect(sheet.backgroundImage, '白い面：FFFFFF 80% の下に bg_main2').toMatch(/linear-gradient\(rgba\(255, 255, 255, 0\.8\).*bg-main2\.jpg/)

      await selectTab(page, 'ホーム')
      await expect.poll(themeColor).toBe('#7565fb')

      const result = { viewport: viewport.name, medicationTop, consultationTop, sheet }
      console.log(`T7 ${JSON.stringify(result)}`)
      await testInfo.attach('T7-consultation-status-bar.json', { body: JSON.stringify(result, null, 2), contentType: 'application/json' })
    })

    test('T3 折りたたみ時に画面下端左側がシートに覆われる', async ({ page }, testInfo) => {
      await openFreshApp(page)
      const measurements: Array<{ viewport: string; tab: string; hit: string; x: number; navLeft: number }> = []

      const sheets = [
        { tab: 'ホーム', testId: 'home-sheet' },
        { tab: '記録', testId: 'records-sheet' },
        { tab: '目薬', testId: 'medication-sheet' },
      ] as const

      for (const item of sheets) {
        await selectTab(page, item.tab)
        await expect(page.getByTestId(item.testId).locator('button').first()).toHaveAttribute('aria-expanded', 'false')

        const result = await page.evaluate((sheetTestId) => {
          const sheet = document.querySelector<HTMLElement>(`[data-testid="${sheetTestId}"]`)
          const nav = document.querySelector<HTMLElement>('nav[aria-label="メインナビゲーション"]')
          const navLeft = nav?.getBoundingClientRect().left ?? 0
          const x = Math.max(0, Math.floor(navLeft - 1))
          const y = window.innerHeight - 10
          const hit = document.elementFromPoint(x, y)
          return {
            contained: Boolean(sheet && hit && sheet.contains(hit)),
            x,
            navLeft,
            hit: hit ? `${hit.tagName.toLowerCase()}${typeof hit.className === 'string' && hit.className ? `.${hit.className.trim().replaceAll(/\s+/g, '.')}` : ''}` : 'none',
          }
        }, item.testId)

        measurements.push({ viewport: viewport.name, tab: item.tab, hit: result.hit, x: result.x, navLeft: Number(result.navLeft.toFixed(2)) })
        expect(result.x, `${item.tab}: hit-test位置はナビの左側`).toBeLessThan(result.navLeft)
        expect(result.contained, `${item.tab}: (${result.x}, ${viewport.height - 10}) の要素 ${result.hit} がシート内`).toBe(true)
      }

      console.log(`O-031 T3 ${viewport.name} ${JSON.stringify(measurements)}`)
      await testInfo.attach('T3-collapsed-sheet-hits.json', { body: JSON.stringify(measurements, null, 2), contentType: 'application/json' })
    })
  })
}

for (const viewport of viewports) {
  test.describe(`navigation regressions ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } })

    test('T4 Safari toolbar を差し引いたナビ上端から24px以上あける', async ({ page }, testInfo) => {
      await openFreshAppWithToolbar(page)
      const measurements: Array<{ viewport: string; tab: string; gap: number; scrollBottom: number; visibleBottom: number; obscuredBottom: number }> = []
      const targets = [
        { tab: 'ホーム', sheetId: 'home-sheet', scrollerId: 'home-scroller', handle: '直近の記録を引き上げる' },
        { tab: '記録', sheetId: 'records-sheet', scrollerId: 'records-scroller', handle: 'デバイス別の記録を広げる' },
        { tab: '目薬', sheetId: 'medication-sheet', scrollerId: 'medication-scroller', handle: '点眼詳細を開く' },
        { tab: '診察', sheetId: 'consultation-scroller', scrollerId: 'consultation-scroller' },
      ] as const

      for (const target of targets) {
        await selectTab(page, target.tab)

        if ('handle' in target) {
          const handle = page.getByRole('button', { name: target.handle, exact: true })
          await handle.evaluate((element) => (element as HTMLButtonElement).click())
          await expect(page.getByTestId(target.sheetId).locator('button').first()).toHaveAttribute('aria-expanded', 'true')
          await page.waitForTimeout(350)
        }

        const scroller = page.getByTestId(target.scrollerId)
        const nav = page.locator('nav[aria-label="メインナビゲーション"]')
        await expect(scroller).toBeVisible()
        await scrollToBottomWithNavigationVisible(scroller, nav)
        await waitForViewportClearance(page, target.scrollerId)

        const lastContent = target.tab === '診察'
          ? page.getByTestId('consultation-content').locator(':scope > *').last()
          : scroller.locator(':scope > *').last()
        const [lastBox, navBox, viewportMetrics] = await Promise.all([
          lastContent.boundingBox(),
          nav.boundingBox(),
          page.evaluate((testId) => {
            const scrollArea = document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)
            const visibleBottom = window.visualViewport
              ? window.visualViewport.offsetTop + window.visualViewport.height
              : window.innerHeight
            return {
              visibleBottom,
              scrollBottom: scrollArea?.getBoundingClientRect().bottom ?? 0,
              obscuredBottom: Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mira-obscured-bottom')) || 0,
            }
          }, target.scrollerId),
        ])
        expect(lastBox, `${target.tab}: 最後のカード`).not.toBeNull()
        expect(navBox, `${target.tab}: ナビ`).not.toBeNull()
        const gap = navBox!.y - (lastBox!.y + lastBox!.height)
        measurements.push({
          viewport: viewport.name,
          tab: target.tab,
          gap: Number(gap.toFixed(2)),
          scrollBottom: Number(viewportMetrics.scrollBottom.toFixed(2)),
          visibleBottom: Number(viewportMetrics.visibleBottom.toFixed(2)),
          obscuredBottom: Number(viewportMetrics.obscuredBottom.toFixed(2)),
        })
        expect(viewportMetrics.visibleBottom).toBe(viewport.height - 133)
        expect(viewportMetrics.obscuredBottom).toBeGreaterThanOrEqual(132)
        expect(gap, `${target.tab}: 最後のカード下端とナビ上端の間隔 (${gap.toFixed(2)}px)`).toBeGreaterThanOrEqual(24)
        await restoreScrollAndNavigation(scroller, nav, page)
      }

      console.log(`O-042 T4 ${viewport.name} ${JSON.stringify(measurements)}`)
      await testInfo.attach('T4-safari-toolbar-clearance.json', { body: JSON.stringify(measurements, null, 2), contentType: 'application/json' })
    })

    test('T5 スクロール方向でナビを隠す・出す', async ({ page }) => {
      await openFreshApp(page)
      const nav = page.locator('nav[aria-label="メインナビゲーション"]')
      const targets = [
        { tab: 'ホーム', sheetId: 'home-sheet', scrollerId: 'home-scroller', handle: '直近の記録を引き上げる' },
        { tab: '記録', sheetId: 'records-sheet', scrollerId: 'records-scroller', handle: 'デバイス別の記録を広げる' },
        { tab: '目薬', sheetId: 'medication-sheet', scrollerId: 'medication-scroller', handle: '点眼詳細を開く' },
        { tab: '診察', sheetId: 'consultation-scroller', scrollerId: 'consultation-scroller' },
      ] as const

      await expect(nav).toBeVisible()
      await expect(nav).toHaveAttribute('data-hidden', 'false')

      for (const target of targets) {
        await selectTab(page, target.tab)
        if ('handle' in target) {
          const handle = page.getByRole('button', { name: target.handle, exact: true })
          await handle.evaluate((element) => (element as HTMLButtonElement).click())
          await expect(page.getByTestId(target.sheetId).locator('button').first()).toHaveAttribute('aria-expanded', 'true')
          await page.waitForTimeout(350)
        }

        const scroller = page.getByTestId(target.scrollerId)
        await scroller.evaluate((element) => { element.scrollTop = 0 })
        await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBe(0)
        await expect(nav).toHaveAttribute('data-hidden', 'false')
        await waitForNavigationInViewport(nav)

        await scroller.evaluate((element) => { element.scrollTop = 7 })
        await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBe(7)
        await expect(nav).toHaveAttribute('data-hidden', 'false')

        await scroller.evaluate((element) => { element.scrollTop = 8 })
        await expect(nav).toHaveAttribute('data-hidden', 'true')
        await expect(nav).toHaveAttribute('aria-hidden', 'true')
        await expect(nav).toHaveAttribute('inert', '')
        await expect.poll(async () => {
          const [box, visibleBottom] = await Promise.all([
            nav.boundingBox(),
            page.evaluate(() => (window.visualViewport?.offsetTop ?? 0) + (window.visualViewport?.height ?? window.innerHeight)),
          ])
          return (box?.y ?? 0) - visibleBottom
        }).toBeGreaterThanOrEqual(0)

        const maxScrollTop = await scroller.evaluate((element) => element.scrollHeight - element.clientHeight)
        const downScrollTop = Math.min(200, maxScrollTop)
        const upScrollTop = Math.max(8, downScrollTop - 50)
        expect(downScrollTop - upScrollTop).toBeGreaterThanOrEqual(8)
        await scroller.evaluate((element, top) => { element.scrollTop = top }, downScrollTop)
        await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBe(downScrollTop)
        await settleScroll(page)
        await expect(nav).toHaveAttribute('data-hidden', 'true')
        await scroller.evaluate((element, top) => { element.scrollTop = top }, upScrollTop)
        await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBe(upScrollTop)
        await settleScroll(page)
        await expect(nav).toHaveAttribute('data-hidden', 'false')
        await expect(nav).toHaveAttribute('aria-hidden', 'false')
        await expect(nav).not.toHaveAttribute('inert', '')
        await waitForNavigationInViewport(nav)

        const [shownBox, visibleBounds] = await Promise.all([
          nav.boundingBox(),
          page.evaluate(() => ({
            top: window.visualViewport?.offsetTop ?? 0,
            bottom: (window.visualViewport?.offsetTop ?? 0) + (window.visualViewport?.height ?? window.innerHeight),
          })),
        ])
        expect(shownBox!.y).toBeGreaterThanOrEqual(visibleBounds.top)
        expect(shownBox!.y + shownBox!.height).toBeLessThanOrEqual(visibleBounds.bottom)
        await restoreScrollAndNavigation(scroller, nav, page)
      }

      await page.emulateMedia({ reducedMotion: 'reduce' })
      await selectTab(page, 'ホーム')
      const homeScroller = page.getByTestId('home-scroller')
      const homeSheet = page.getByTestId('home-sheet')
      const homeState = homeSheet.locator('button').first()
      if (await homeState.getAttribute('aria-expanded') === 'false') {
        const homeHandle = page.getByRole('button', { name: '直近の記録を引き上げる', exact: true })
        await homeHandle.evaluate((element) => (element as HTMLButtonElement).click())
      }
      await expect(page.getByTestId('home-sheet').locator('button').first()).toHaveAttribute('aria-expanded', 'true')
      await homeScroller.evaluate((element) => { element.scrollTop = 0 })
      await settleScroll(page)
      const shownBeforeReducedMotion = await nav.boundingBox()
      const homeMaxScroll = await homeScroller.evaluate((element) => element.scrollHeight - element.clientHeight)
      const homeDownTop = Math.min(200, homeMaxScroll)
      const homeUpTop = Math.max(8, homeDownTop - 50)
      await homeScroller.evaluate((element, top) => { element.scrollTop = top }, homeDownTop)
      await expect(nav).toHaveAttribute('data-hidden', 'true')
      await expect(nav).toHaveCSS('visibility', 'hidden')
      const hiddenReducedMotionBox = await nav.boundingBox()
      expect(hiddenReducedMotionBox!.y).toBeCloseTo(shownBeforeReducedMotion!.y, 1)
      await settleScroll(page)
      await homeScroller.evaluate((element, top) => { element.scrollTop = top }, homeUpTop)
      await settleScroll(page)
      await expect(nav).toHaveAttribute('data-hidden', 'false')
      await expect(nav).toHaveCSS('visibility', 'visible')

      await homeScroller.evaluate((element) => { element.scrollTop = 0 })
      await expect(nav).toHaveAttribute('data-hidden', 'false')
      const dragHandle = page.getByRole('button', { name: '直近の記録を下げる', exact: true })
      const dragHandleBox = await dragHandle.boundingBox()
      await page.mouse.move(dragHandleBox!.x + dragHandleBox!.width / 2, dragHandleBox!.y + dragHandleBox!.height / 2)
      await page.mouse.down()
      await page.mouse.move(dragHandleBox!.x + dragHandleBox!.width / 2, dragHandleBox!.y + dragHandleBox!.height / 2 + 20, { steps: 2 })
      await expect(page.locator('.homeScroll')).toHaveAttribute('data-sheet-dragging', 'true')
      await homeScroller.evaluate((element) => { element.scrollTop = 200 })
      await expect(nav).toHaveAttribute('data-hidden', 'false')
      await page.mouse.up()
      await expect(page.locator('.homeScroll')).not.toHaveAttribute('data-sheet-dragging', 'true')
      await page.waitForTimeout(350)

      await homeScroller.evaluate((element) => { element.scrollTop = 0 })
      if (await homeState.getAttribute('aria-expanded') === 'true') {
        await page.getByRole('button', { name: '直近の記録を下げる', exact: true }).evaluate((element) => (element as HTMLButtonElement).click())
        await expect(homeState).toHaveAttribute('aria-expanded', 'false')
      }
      await selectTab(page, '診察')
      const consultationScroller = page.getByTestId('consultation-scroller')
      await consultationScroller.evaluate((element) => { element.scrollTop = 0 })
      await page.getByRole('button', { name: '受診報告書をスキャン', exact: true }).click()
      await expect(page.locator('[data-route-layer="subscreen"][data-route-id="scan-camera"]')).toBeVisible()
      await consultationScroller.evaluate((element) => { element.scrollTop = 200 })
      await expect(nav).toHaveAttribute('data-hidden', 'false')
    })
  })
}
