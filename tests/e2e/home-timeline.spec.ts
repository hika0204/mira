import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 402, height: 874 } })

test('ホームの今日の記録は連続する計測時間を1ブロックにまとめる', async ({ page }, testInfo) => {
  await page.route('**/use.typekit.net/**', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }))
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(page.getByRole('tablist').first()).toBeVisible()

  const sheet = page.getByTestId('home-sheet')
  await page.getByRole('button', { name: '直近の記録を引き上げる' }).evaluate((element) => {
    (element as HTMLButtonElement).click()
  })
  await expect(sheet).toHaveAttribute('data-stage', 'raised')

  const track = page.getByTestId('home-timeline-track')
  await expect(track).toBeVisible()
  const measuredSegments = track.locator('[data-segment-status="measured"]')
  const metrics = await measuredSegments.evaluateAll((elements) => elements.map((element) => ({
    start: Number(element.getAttribute('data-start-minute')),
    duration: Number(element.getAttribute('data-duration-minutes')),
  })))

  // 2026-10-29 のデモデータ（O-046）：Figma 5:1596 と同じく、計測の区間は2つ。
  // 7:00–9:45（6:00 から 60 分後に始まり 165 分）と 12:00–17:42（360 分後に始まり 342 分）。
  // O-044 時点では 1時間ごとの端数のために9つに分かれており、それを正としていた。
  expect(metrics).toEqual([
    { start: 60, duration: 165 },
    { start: 360, duration: 342 },
  ])

  console.log(`O-044 home timeline measured intervals ${JSON.stringify(metrics)}`)
  await testInfo.attach('O-044-home-timeline-intervals.json', {
    body: JSON.stringify(metrics, null, 2),
    contentType: 'application/json',
  })
})
