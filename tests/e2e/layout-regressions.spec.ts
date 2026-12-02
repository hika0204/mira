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

async function captureInk(page: Page, label: Locator, button: Locator, fontFamily: string, labelText: string, testInfo: TestInfo) {
  const originalStyle = await label.evaluate((element, family) => {
    const html = element as HTMLElement
    const style = html.getAttribute('style') ?? ''
    html.style.setProperty('font-family', family, 'important')
    return style
  }, fontFamily)
  await label.evaluate(async (element) => {
    await document.fonts.ready
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  })

  const normal = await button.screenshot({ animations: 'disabled', scale: 'css' })
  await label.evaluate((element) => (element as HTMLElement).style.setProperty('color', 'transparent', 'important'))
  const transparent = await button.screenshot({ animations: 'disabled', scale: 'css' })
  await label.evaluate((element, style) => {
    if (style) (element as HTMLElement).setAttribute('style', style)
    else (element as HTMLElement).removeAttribute('style')
  }, originalStyle)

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

for (const viewport of viewports) {
  test.describe(`layout regressions ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } })

    test('T1 最後のカードとナビの間隔が16〜240px', async ({ page }, testInfo) => {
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
        await scroller.evaluate((element) => { element.scrollTop = element.scrollHeight })
        await expect.poll(async () => scroller.evaluate((element) =>
          Math.abs(element.scrollHeight - element.clientHeight - element.scrollTop),
        )).toBeLessThanOrEqual(1)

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
        expect(gap, `${target.tab}: 最後のカード下端とナビ上端の間隔 (${gap.toFixed(2)}px)`).toBeGreaterThanOrEqual(16)
        expect(gap, `${target.tab}: 余白の上限 (${gap.toFixed(2)}px)`).toBeLessThanOrEqual(240)
      }

      console.log(`O-031 T1 ${viewport.name} ${JSON.stringify(measurements)}`)
      await testInfo.attach('T1-layout-gaps.json', { body: JSON.stringify(measurements, null, 2), contentType: 'application/json' })
    })

    test('T2 記録期間の4ラベルで文字インクの上下余白差が1px以内（Noto / IPA）', async ({ page }, testInfo) => {
      await openFreshApp(page)
      await selectTab(page, '記録')
      const textBoxSupport = await page.evaluate(() => ({
        textBoxTrim: CSS.supports('text-box-trim', 'trim-both'),
        ideographicEdge: CSS.supports('text-box-edge', 'ideographic'),
      }))

      const radios = page.locator('[aria-label="記録期間"] [role="radio"]')
      await expect(radios).toHaveCount(4)
      const fonts = ['Noto Sans CJK JP', 'IPAGothic']
      const metrics: Array<{
        viewport: string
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

      for (const font of fonts) {
        await page.evaluate(async (family) => {
          await document.fonts.load(`500 16px "${family}"`, '日週月年')
        }, font)

        for (let index = 0; index < await radios.count(); index += 1) {
          const button = radios.nth(index)
          const label = button.locator('span').filter({ hasText: /\S/ }).last()
          const labelText = (await label.textContent())?.trim() ?? ''
          expect(labelText, `期間ラベル ${index + 1} のテキスト`).not.toBe('')
          expect(await label.evaluate((element) => element.children.length), `${labelText}: 文字を持つleaf span`).toBe(0)
          const ink = await captureInk(page, label, button, font, labelText, testInfo)
          metrics.push({ viewport: viewport.name, font, label: labelText, ...ink })
        }
      }

      console.log(`O-043 T2 support ${viewport.name} ${JSON.stringify(textBoxSupport)}`)
      console.log(`O-043 T2 ${viewport.name} ${JSON.stringify(metrics)}`)
      await testInfo.attach('T2-segment-pixel-ink-margins.json', { body: JSON.stringify(metrics, null, 2), contentType: 'application/json' })
      await testInfo.attach('T2-text-box-support.json', { body: JSON.stringify(textBoxSupport, null, 2), contentType: 'application/json' })
      const failures = metrics.filter((metric) => metric.difference > 1)
      expect(failures, `文字インクの上下差が1pxを超えています: ${JSON.stringify(failures)}`).toEqual([])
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
