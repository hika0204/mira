import { expect, test } from '@playwright/test'

// ユーザーが iPhone Safari で見つけた不具合の再発を、画面サイズごとに自動で確かめる。
// 数値で確かめられるものだけを入れている（見た目の比較は、artifact のスクショを人が見る）。
const viewports = [
  { name: '390x844', width: 390, height: 844 },
  { name: '390x664', width: 390, height: 664 },
  { name: '402x874', width: 402, height: 874 },
]
const tabs = ['ホーム', '記録', '目薬', '診察'] as const

for (const vp of viewports) {
  test.describe(`viewport ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } })

    test('4つのタブを順に開ける・エラーが出ない・横にはみ出さない・ナビが画面内にある', async ({ page }, testInfo) => {
      // Adobe Fonts（外部）は、ドメイン登録の状態で結果が変わるので、テストでは空の応答にして画面の不具合と切り分ける
      await page.route('**/use.typekit.net/**', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }))
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(`console: ${m.text()}`)
      })

      await page.goto('./')
      await page.evaluate(() => localStorage.clear())
      await page.reload()
      await expect(page.getByRole('tablist').first()).toBeVisible()

      for (const tab of tabs) {
        await page.getByRole('tab', { name: tab, exact: true }).click()
        await page.waitForTimeout(700)

        // ナビのボタンがすべて画面の中にあり、見えている
        const nav = page.getByRole('tablist').first()
        const box = await nav.boundingBox()
        expect(box, `${tab}: ナビの位置`).not.toBeNull()
        expect(box!.y + box!.height, `${tab}: ナビの下端が画面の下端以内`).toBeLessThanOrEqual(vp.height + 0.5)
        expect(box!.y, `${tab}: ナビの上端が画面の中`).toBeGreaterThan(0)

        // 横スクロールが出ない
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, `${tab}: 横にはみ出す量`).toBeLessThanOrEqual(0)

        // 選択中のタブが押された状態になっている
        await expect(page.getByRole('tab', { name: tab, exact: true })).toHaveAttribute('aria-selected', 'true')

        await page.screenshot({ path: testInfo.outputPath(`${vp.name}-${tab}.png`) })
        await testInfo.attach(`${vp.name}-${tab}`, { path: testInfo.outputPath(`${vp.name}-${tab}.png`), contentType: 'image/png' })
      }

      expect(errors, 'コンソールのエラー').toEqual([])
    })
  })
}
