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

  // 2026-10-29 のデモデータでは、9つの計測時間帯がそれぞれ連続した1区間。
  expect(metrics).toEqual([
    { start: 120, duration: 33 },
    { start: 180, duration: 54 },
    { start: 240, duration: 54 },
    { start: 300, duration: 54 },
    { start: 360, duration: 54 },
    { start: 420, duration: 54 },
    { start: 480, duration: 57 },
    { start: 540, duration: 57 },
    { start: 600, duration: 57 },
  ])
  expect(metrics).toHaveLength(9)

  console.log(`O-044 home timeline measured intervals ${JSON.stringify(metrics)}`)
  await testInfo.attach('O-044-home-timeline-intervals.json', {
    body: JSON.stringify(metrics, null, 2),
    contentType: 'application/json',
  })
})
