import { expect, test, type Page } from '@playwright/test'

const viewports = [
  { name: '390x844', width: 390, height: 844 },
  { name: '390x664', width: 390, height: 664 },
  { name: '402x874', width: 402, height: 874 },
]

const tabs = ['ホーム', '記録', '目薬', '診察'] as const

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

    test('T2 記録期間の4ラベルで文字の上下余白差が1px以内', async ({ page }, testInfo) => {
      await openFreshApp(page)
      await selectTab(page, '記録')

      const radios = page.locator('[aria-label="記録期間"] [role="radio"]')
      await expect(radios).toHaveCount(4)
      const metrics = await radios.evaluateAll((buttons) => buttons.map((button) => {
        const label = Array.from(button.querySelectorAll('span')).find((span) =>
          span.children.length === 0 && Boolean(span.textContent?.trim()),
        )
        if (!label) return null

        const range = document.createRange()
        range.selectNodeContents(label)
        const glyphRect = range.getBoundingClientRect()
        const buttonRect = button.getBoundingClientRect()
        const top = glyphRect.top - buttonRect.top
        const bottom = buttonRect.bottom - glyphRect.bottom
        return { label: label.textContent?.trim() ?? '', top, bottom, difference: Math.abs(top - bottom) }
      }))

      expect(metrics.every(Boolean), '各セグメントに計測可能な文字がある').toBe(true)
      for (const metric of metrics) {
        expect(metric!.difference, `${metric!.label}: 上 ${metric!.top.toFixed(2)}px / 下 ${metric!.bottom.toFixed(2)}px / 差 ${metric!.difference.toFixed(2)}px`)
          .toBeLessThanOrEqual(1)
      }

      console.log(`O-031 T2 ${viewport.name} ${JSON.stringify(metrics)}`)
      await testInfo.attach('T2-segment-glyph-margins.json', { body: JSON.stringify(metrics, null, 2), contentType: 'application/json' })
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
