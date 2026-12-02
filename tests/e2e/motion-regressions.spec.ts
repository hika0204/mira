import { expect, test, type Locator, type Page } from '@playwright/test'

const VIEWPORT = { width: 390, height: 844 }
const FIGMA_SPRING_MS = 645.56
const MOTION_SPEC_MS = 400
async function openFreshApp(page: Page) {
  await page.route('**/use.typekit.net/**', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }))
  await page.goto('./')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(page.getByRole('tablist').first()).toBeVisible()
}

async function selectTab(page: Page, tab: 'ホーム' | '記録' | '目薬' | '診察') {
  await page.getByRole('tab', { name: tab, exact: true }).click()
}

async function animationTiming(layer: Locator) {
  return layer.evaluate((element) => {
    const animation = element.getAnimations().find((item) =>
      item instanceof CSSAnimation && item.animationName.startsWith('screen-route'),
    )
    if (!animation) return null
    const timing = animation.effect?.getTiming()
    const computed = getComputedStyle(element)
    return {
      name: (animation as CSSAnimation).animationName,
      duration: Number(timing?.duration),
      easing: computed.animationTimingFunction,
      currentTime: Number(animation.currentTime ?? 0),
    }
  })
}

function expectEaseOut(easing: string | undefined) {
  expect(easing).toMatch(/^cubic-bezier\(/)
  const values = easing!.match(/cubic-bezier\(([^)]+)\)/)![1].split(',').map(Number)
  expect(values).toEqual([0.22, 1, 0.36, 1])
}

async function expectTransitionEntry(page: Page, screenId: string, duration: number, source: 'figma-spring' | 'motion-spec') {
  const layer = page.locator('.screen-route-enter[data-testid="screen-transition-front"]')
  await expect(layer).toHaveAttribute('data-route-id', screenId)
  await expect(layer).toHaveAttribute('data-motion-source', source)
  const timing = await animationTiming(layer)
  expect(timing, `${screenId} entry animation`).not.toBeNull()
  expect(timing!.duration).toBeCloseTo(duration, 1)
  if (source === 'motion-spec') expectEaseOut(timing!.easing)
  else expect(timing!.easing).toMatch(/^linear\(/)
  return timing!
}

async function expectTransitionExit(page: Page, screenId: string, duration: number, source: 'figma-spring' | 'motion-spec') {
  const layer = page.locator('.screen-route-exit[data-testid="screen-transition-front"]')
  await expect(layer).toHaveAttribute('data-route-id', screenId)
  await expect(layer).toHaveAttribute('data-motion-source', source)
  const timing = await animationTiming(layer)
  expect(timing, `${screenId} exit animation`).not.toBeNull()
  expect(timing!.duration).toBeCloseTo(duration, 1)
  if (source === 'motion-spec') expectEaseOut(timing!.easing)
  else expect(timing!.easing).toMatch(/^linear\(/)
  return timing!
}

async function clickAtStableViewportBounds(page: Page, button: Locator) {
  await expect(button).toBeVisible()
  await expect(button).toBeInViewport()

  let previousBounds: { x: number; y: number; width: number; height: number } | null = null
  await expect.poll(async () => {
    const current = await button.evaluate((element) => {
      const routeLayer = element.closest<HTMLElement>('[data-route-layer="subscreen"]')
      const routeMotionRunning = routeLayer?.getAnimations().some((animation) =>
        animation instanceof CSSAnimation && animation.animationName.startsWith('screen-route') && animation.playState === 'running',
      ) ?? false
      const rect = element.getBoundingClientRect()
      const bounds = { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
      const withinViewport = rect.left >= 0 && rect.top >= 0 && rect.right <= window.innerWidth && rect.bottom <= window.innerHeight
      return { bounds, routeMotionRunning, withinViewport }
    })
    const sameBounds = previousBounds
      && Math.abs(previousBounds.x - current.bounds.x) < 0.01
      && Math.abs(previousBounds.y - current.bounds.y) < 0.01
      && Math.abs(previousBounds.width - current.bounds.width) < 0.01
      && Math.abs(previousBounds.height - current.bounds.height) < 0.01
    previousBounds = current.bounds
    return !current.routeMotionRunning && current.withinViewport && sameBounds
  }, { message: 'the control has settled fully inside the viewport before clicking', timeout: 3_000 }).toBe(true)

  const box = await button.boundingBox()
  expect(box, 'the settled control has a viewport bounding box').not.toBeNull()
  const point = { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }
  const hitTarget = await button.evaluate((element, coordinates) => {
    const hit = document.elementFromPoint(coordinates.x, coordinates.y)
    return hit === element || (hit instanceof Node && element.contains(hit))
  }, point)
  expect(hitTarget, 'the click point targets the visible control').toBe(true)
  await page.mouse.click(point.x, point.y)
}

async function backFrom(page: Page, screenId: string, duration: number, source: 'figma-spring' | 'motion-spec') {
  await page.getByRole('button', { name: '戻る', exact: true }).click()
  return expectTransitionExit(page, screenId, duration, source)
}

async function captureNextEntry(page: Page, screenId: string) {
  await page.evaluate((targetId) => {
    const targetWindow = window as Window & { __o032MotionSamples?: Record<string, { duration: number; easing: string }> }
    targetWindow.__o032MotionSamples ??= {}
    const capture = (event: AnimationEvent) => {
      const element = event.target
      if (!(element instanceof HTMLElement) || element.dataset.routeId !== targetId || event.animationName !== 'screen-route-enter') return
      const animation = element.getAnimations().find((item) => item instanceof CSSAnimation && item.animationName === event.animationName)
      if (!animation) return
      targetWindow.__o032MotionSamples![targetId] = {
        duration: Number(animation.effect?.getTiming().duration),
        easing: getComputedStyle(element).animationTimingFunction,
      }
      document.removeEventListener('animationstart', capture)
    }
    document.addEventListener('animationstart', capture)
  }, screenId)
}

test.describe('O-032 common motion', () => {
  test.use({ viewport: VIEWPORT })

  test('7サブ画面の進入・退出時間と、遷移中の背面移動を測る', async ({ page }, testInfo) => {
    await openFreshApp(page)
    const measurements: Array<{ screen: string; entryMs: number; exitMs: number; source: string }> = []

    await selectTab(page, '診察')
    await page.getByRole('button', { name: '予約の変更', exact: true }).click()
    let entry = await expectTransitionEntry(page, 'appointment-edit', MOTION_SPEC_MS, 'motion-spec')
    let exit = await backFrom(page, 'appointment-edit', MOTION_SPEC_MS, 'motion-spec')
    measurements.push({ screen: 'appointment-edit', entryMs: entry.duration, exitMs: exit.duration, source: 'M03' })
    await expect(page.locator('[data-screen="appointment-edit"]')).toHaveCount(0)

    await selectTab(page, '目薬')
    await page.getByRole('button', { name: '点眼詳細を開く', exact: true }).click()
    const medicationScroller = page.getByTestId('medication-scroller')
    await medicationScroller.evaluate((element) => { element.scrollTop = element.scrollHeight })
    await page.getByRole('button', { name: 'オンライン診療を予約', exact: true }).click()
    entry = await expectTransitionEntry(page, 'appointment-online', MOTION_SPEC_MS, 'motion-spec')
    exit = await backFrom(page, 'appointment-online', MOTION_SPEC_MS, 'motion-spec')
    measurements.push({ screen: 'appointment-online', entryMs: entry.duration, exitMs: exit.duration, source: 'M03' })
    await expect(page.locator('[data-screen="appointment-online"]')).toHaveCount(0)

    await page.getByRole('button', { name: '設定を変える' }).click()
    entry = await expectTransitionEntry(page, 'medication-settings', MOTION_SPEC_MS, 'motion-spec')
    exit = await backFrom(page, 'medication-settings', MOTION_SPEC_MS, 'motion-spec')
    measurements.push({ screen: 'medication-settings', entryMs: entry.duration, exitMs: exit.duration, source: 'M03' })
    await expect(page.locator('[data-screen="medication-settings"]')).toHaveCount(0)

    await selectTab(page, 'ホーム')
    await page.getByRole('button', { name: '受診報告書をスキャン', exact: true }).click()
    entry = await expectTransitionEntry(page, 'scan-camera', FIGMA_SPRING_MS, 'figma-spring')
    // The back layer reaches its final -30% position with the front transition; wait for the
    // route animation to settle before taking the screenshot or interacting with its controls.
    await expect(page.locator('.screen-route-enter[data-route-id="scan-camera"]')).toHaveCount(0)
    const backdrop = page.getByTestId('screen-transition-backdrop')
    await expect(backdrop).toBeVisible()
    let settledBackdrop = await backdrop.evaluate((element) => {
      const transform = getComputedStyle(element).transform
      const translateX = Number(transform.match(/matrix\([^,]+,[^,]+,[^,]+,[^,]+,\s*([^,]+)/)?.[1])
      const width = element.getBoundingClientRect().width
      return { transform, width, shiftRatio: translateX / width }
    })
    await expect.poll(async () => {
      settledBackdrop = await backdrop.evaluate((element) => {
        const transform = getComputedStyle(element).transform
        const translateX = Number(transform.match(/matrix\([^,]+,[^,]+,[^,]+,[^,]+,\s*([^,]+)/)?.[1])
        const width = element.getBoundingClientRect().width
        return { transform, width, shiftRatio: translateX / width }
      })
      return settledBackdrop.shiftRatio
    }, { message: 'the backdrop settles at the specified -30% shift', timeout: 3_000 }).toBeCloseTo(-0.3, 3)
    const shade = await page.getByTestId('screen-transition-shade').evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(settledBackdrop.shiftRatio).toBeCloseTo(-0.3, 2)
    await page.screenshot({ path: testInfo.outputPath('o-032-subscreen-transition-390x844.png') })
    await testInfo.attach('o-032-subscreen-transition-390x844.png', {
      path: testInfo.outputPath('o-032-subscreen-transition-390x844.png'),
      contentType: 'image/png',
    })
    measurements.push({ screen: 'scan-camera', entryMs: entry.duration, exitMs: FIGMA_SPRING_MS, source: 'Figma CUSTOM_SPRING' })
    const closeScan = page.getByRole('button', { name: '閉じる', exact: true })
    await clickAtStableViewportBounds(page, closeScan)
    exit = await expectTransitionExit(page, 'scan-camera', FIGMA_SPRING_MS, 'figma-spring')
    measurements[3].exitMs = exit.duration
    await expect(page.locator('[data-screen="scan-camera"]')).toHaveCount(0)

    await page.getByRole('button', { name: '受診報告書をスキャン', exact: true }).click()
    await expectTransitionEntry(page, 'scan-camera', FIGMA_SPRING_MS, 'figma-spring')
    await captureNextEntry(page, 'scan-result')
    await page.getByRole('button', { name: '読み取りを進める', exact: true }).click()
    await expect(page.locator('[data-route-id="scan-result"]')).toBeVisible({ timeout: 5_000 })
    const capturedEntry = await page.evaluate((screenId) => {
      const samples = (window as Window & { __o032MotionSamples?: Record<string, { duration: number; easing: string }> }).__o032MotionSamples
      return samples?.[screenId] ?? null
    }, 'scan-result')
    expect(capturedEntry).not.toBeNull()
    expect(capturedEntry!.duration).toBeCloseTo(FIGMA_SPRING_MS, 1)
    expect(capturedEntry!.easing).toMatch(/^linear\(/)
    entry = { name: 'screen-route-enter', duration: capturedEntry!.duration, easing: capturedEntry!.easing, currentTime: 0 }
    exit = await backFrom(page, 'scan-result', FIGMA_SPRING_MS, 'figma-spring')
    measurements.push({ screen: 'scan-result', entryMs: entry.duration, exitMs: exit.duration, source: 'Figma CUSTOM_SPRING' })
    await expect(page.locator('[data-screen="scan-result"]')).toHaveCount(0)
    await page.getByRole('button', { name: '閉じる', exact: true }).click()

    await selectTab(page, '診察')
    await page.getByRole('button', { name: '視力の推移を見る', exact: true }).click()
    entry = await expectTransitionEntry(page, 'vision-history', FIGMA_SPRING_MS, 'figma-spring')
    await expect(page.locator('.screen-route-enter[data-route-id="vision-history"]')).toHaveCount(0)
    const transitionShade = await page.getByTestId('screen-transition-shade').evaluate((element) => getComputedStyle(element).backgroundColor)
    const historyBackdrop = page.getByTestId('screen-transition-backdrop')
    let historySettled = await historyBackdrop.evaluate((element) => {
      const transform = getComputedStyle(element).transform
      const translateX = Number(transform.match(/matrix\([^,]+,[^,]+,[^,]+,[^,]+,\s*([^,]+)/)?.[1])
      const width = element.getBoundingClientRect().width
      return { transform, width, shiftRatio: translateX / width }
    })
    await expect.poll(async () => {
      historySettled = await historyBackdrop.evaluate((element) => {
        const transform = getComputedStyle(element).transform
        const translateX = Number(transform.match(/matrix\([^,]+,[^,]+,[^,]+,[^,]+,\s*([^,]+)/)?.[1])
        const width = element.getBoundingClientRect().width
        return { transform, width, shiftRatio: translateX / width }
      })
      return historySettled.shiftRatio
    }, { message: 'the vision-history backdrop settles at the specified -30% shift', timeout: 3_000 }).toBeCloseTo(-0.3, 3)
    const shiftRatio = historySettled.shiftRatio
    const alpha = Number(transitionShade.match(/rgba?\([^,]+,[^,]+,[^,]+,\s*([^)]+)\)/)?.[1])
    expect(shiftRatio).toBeCloseTo(-0.3, 2)
    expect(alpha).toBeCloseTo(0.12, 2)
    expect(shade).toBe('rgba(0, 0, 0, 0.12)')

    exit = await backFrom(page, 'vision-history', FIGMA_SPRING_MS, 'figma-spring')
    measurements.push({ screen: 'vision-history', entryMs: entry.duration, exitMs: exit.duration, source: 'Figma CUSTOM_SPRING' })
    await expect(page.locator('[data-screen="vision-history"]')).toHaveCount(0)
    await page.getByRole('button', { name: '視力の推移を見る', exact: true }).click()
    await expectTransitionEntry(page, 'vision-history', FIGMA_SPRING_MS, 'figma-spring')
    await expect(page.locator('.screen-route-enter[data-route-id="vision-history"]')).toHaveCount(0)
    const visionRecord = page.getByRole('button', { name: /2026\/10\/27/ }).first()
    await visionRecord.scrollIntoViewIfNeeded()
    await visionRecord.click()
    entry = await expectTransitionEntry(page, 'vision-detail', MOTION_SPEC_MS, 'motion-spec')
    exit = await backFrom(page, 'vision-detail', MOTION_SPEC_MS, 'motion-spec')
    measurements.push({ screen: 'vision-detail', entryMs: entry.duration, exitMs: exit.duration, source: 'M03' })
    await expect(page.locator('[data-screen="vision-detail"]')).toHaveCount(0)
    await page.getByRole('button', { name: '戻る', exact: true }).click()
    const visionExit = await expectTransitionExit(page, 'vision-history', FIGMA_SPRING_MS, 'figma-spring')
    measurements.find((item) => item.screen === 'vision-history')!.exitMs = visionExit.duration

    console.log(`O-032 M03 390x844 ${JSON.stringify({ measurements, scanBackdropTransform: settledBackdrop.transform, scanBackdropWidth: settledBackdrop.width, underlayTransform: historySettled.transform, underlayWidth: historySettled.width, shiftRatio, shade, alpha, transitionScreenshot: testInfo.outputPath('o-032-subscreen-transition-390x844.png') })}`)
    await testInfo.attach('O-032-transition-measurements.json', {
      body: JSON.stringify({ measurements, scanBackdropTransform: settledBackdrop.transform, scanBackdropWidth: settledBackdrop.width, underlayTransform: historySettled.transform, underlayWidth: historySettled.width, shiftRatio, shade, alpha }, null, 2),
      contentType: 'application/json',
    })
  })

  test('遷移を連続して開閉しても同じサブ画面を二重に残さない', async ({ page }) => {
    await openFreshApp(page)
    await selectTab(page, '診察')
    const open = page.getByRole('button', { name: '予約の変更', exact: true })
    const screenContent = page.locator('[data-route-layer] [data-screen="appointment-edit"]')
    await open.click()
    await expect(screenContent).toHaveCount(1)
    await page.getByRole('button', { name: '戻る', exact: true }).click()
    await page.locator('[data-route-layer="root"] button').filter({ hasText: '予約の変更' }).first().evaluate((button) => {
      (button as HTMLButtonElement).click()
    })
    await expect(screenContent).toHaveCount(1)
    await expect(screenContent).toBeVisible()
  })

  test('点眼残量の数字を400msで更新し、減らした点眼を外すと元に戻る', async ({ page }, testInfo) => {
    await openFreshApp(page)
    await selectTab(page, '目薬')
    await page.getByRole('button', { name: '点眼詳細を開く', exact: true }).click()
    const percent = page.getByTestId('medication-remaining-percent-yuki-eye-drops')
    const before = await percent.textContent()
    const nightDose = page.getByRole('button', { name: /寝る前の点眼/ }).first()
    const remainingMeter = page.getByRole('meter', { name: '目薬の推定残量' }).first()
    const doseStartedAt = Date.now()
    await nightDose.click()
    await expect(nightDose).toHaveAttribute('aria-pressed', 'true')
    const expectedAfterDoseValue = await remainingMeter.getAttribute('aria-valuenow')
    expect(expectedAfterDoseValue).not.toBeNull()
    const expectedAfterDose = `${expectedAfterDoseValue}%`
    await expect.poll(() => percent.textContent()).toBe(expectedAfterDose)
    const afterDose = await percent.textContent()
    expect(afterDose).not.toBe(before)
    const doseChange = { before, after: afterDose, waitedMs: Date.now() - doseStartedAt }

    const restoreStartedAt = Date.now()
    await nightDose.click()
    await expect(nightDose).toHaveAttribute('aria-pressed', 'false')
    await expect.poll(() => percent.textContent()).toBe(before)
    const restored = await percent.textContent()
    expect(restored).toBe(before)
    const restoreWaitedMs = Date.now() - restoreStartedAt
    await selectTab(page, 'ホーム')
    const deviceTotal = page.getByTestId('home-device-total-time').first()
    const totalBeforeProfileChange = await deviceTotal.textContent()
    const profileChangeStartedAt = Date.now()
    await page.getByRole('button', { name: /次のプロフィール/ }).click()
    await expect.poll(() => deviceTotal.textContent()).not.toBe(totalBeforeProfileChange)
    const totalAfterProfileChange = await deviceTotal.textContent()
    expect(totalAfterProfileChange).not.toBe(totalBeforeProfileChange)
    const profileCountWaitedMs = Date.now() - profileChangeStartedAt
    console.log(`O-032 M05 390x844 ${JSON.stringify({ ...doseChange, restored, restoreWaitedMs, totalBeforeProfileChange, totalAfterProfileChange, profileCountWaitedMs })}`)
    await testInfo.attach('O-032-count-up.json', {
      body: JSON.stringify({ ...doseChange, restored, restoreWaitedMs, totalBeforeProfileChange, totalAfterProfileChange, profileCountWaitedMs }, null, 2),
      contentType: 'application/json',
    })
  })

  test('やることリストは初回だけ段階表示し、戻ったときは静止する', async ({ page }, testInfo) => {
    await openFreshApp(page)
    const rows = page.getByTestId('home-todo-row')
    await expect(rows.first()).toBeVisible()
    const firstPass = await rows.first().evaluate((element) => ({
      duration: (() => {
        const value = getComputedStyle(element).animationDuration
        const amount = Number.parseFloat(value)
        return Math.round(value.endsWith('ms') ? amount : amount * 1000)
      })(),
      delay: (() => {
        const value = getComputedStyle(element).animationDelay
        const amount = Number.parseFloat(value)
        return Math.round(value.endsWith('ms') ? amount : amount * 1000)
      })(),
      timing: getComputedStyle(element).animationTimingFunction,
      translateY: getComputedStyle(element).transform,
      animationCount: element.getAnimations().length,
    }))
    const staggerDelays = await rows.evaluateAll((elements) => elements.map((element) => {
      const delay = getComputedStyle(element).animationDelay
      const value = Number.parseFloat(delay)
      return Math.round(delay.endsWith('ms') ? value : value * 1000)
    }))
    expect(staggerDelays).toEqual([0, 40, 80, 120])
    expect(firstPass.duration).toBe(250)
    expect(firstPass.delay).toBe(0)
    expectEaseOut(firstPass.timing)
    await expect.poll(() => rows.first().evaluate((element) => element.getAnimations()[0]?.playState ?? 'none')).toBe('finished')
    await selectTab(page, '記録')
    await selectTab(page, 'ホーム')
    const returned = await page.getByTestId('home-todo-row').first().evaluate((element) => ({
      duration: (() => {
        const value = getComputedStyle(element).animationDuration
        const amount = Number.parseFloat(value)
        return Math.round(value.endsWith('ms') ? amount : amount * 1000)
      })(),
      animationCount: element.getAnimations().length,
    }))
    expect(returned.duration).toBe(0)
    expect(returned.animationCount).toBe(0)
    console.log(`O-032 M06 390x844 ${JSON.stringify({ firstPass, staggerDelays, returned })}`)
    await testInfo.attach('O-032-todo-entrance.json', { body: JSON.stringify({ firstPass, staggerDelays, returned }, null, 2), contentType: 'application/json' })
  })

  test('reduced motion disables transitions, todo entrance, and count-up', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openFreshApp(page)

    await selectTab(page, '診察')
    await page.getByRole('button', { name: '予約の変更', exact: true }).click()
    const route = page.locator('[data-route-id="appointment-edit"]')
    await expect(route).toBeVisible()
    expect(await route.evaluate((element) => element.getAnimations().length)).toBe(0)
    await route.getByRole('button', { name: '戻る', exact: true }).click()
    await expect(page.locator('[data-screen="appointment-edit"]')).toHaveCount(0)

    await selectTab(page, '目薬')
    await page.getByRole('button', { name: '点眼詳細を開く', exact: true }).click()
    const percent = page.getByTestId('medication-remaining-percent-yuki-eye-drops')
    const initial = await percent.textContent()
    const nightDose = page.getByRole('button', { name: /寝る前の点眼/ }).first()
    await nightDose.click()
    await expect(nightDose).toHaveAttribute('aria-pressed', 'true')
    await expect(percent).not.toHaveText(initial ?? '')
    await nightDose.click()
    await expect(nightDose).toHaveAttribute('aria-pressed', 'false')
    await expect(percent).toHaveText(initial ?? '')

    await selectTab(page, 'ホーム')
    const todo = page.getByTestId('home-todo-row').first()
    await expect(todo).toBeVisible()
    expect(await todo.evaluate((element) => {
      const value = getComputedStyle(element).animationDuration
      const amount = Number.parseFloat(value)
      return value.endsWith('ms') ? amount : amount * 1000
    })).toBe(0)
    expect(await todo.evaluate((element) => element.getAnimations().length)).toBe(0)
  })
})

test.describe('O-033 scan return and transition fallback', () => {
  test.use({ viewport: VIEWPORT })

  async function reachScanResult(page: Page, origin: 'home' | 'consultation') {
    await openFreshApp(page)
    if (origin === 'consultation') await selectTab(page, '診察')
    await page.getByRole('button', { name: '受診報告書をスキャン', exact: true }).first().click()
    await expect(page.locator('[data-route-id="scan-camera"]')).toBeVisible()
    await page.getByRole('button', { name: '読み取りを進める', exact: true }).click()
    await expect(page.locator('[data-route-id="scan-result"]')).toBeVisible({ timeout: 5_000 })
  }

  for (const origin of ['home', 'consultation'] as const) {
    test(`${origin}から登録すると元のタブへ戻り、サブ画面を残さない`, async ({ page }) => {
      await reachScanResult(page, origin)
      if (origin === 'consultation') {
        await page.evaluate(() => {
          const target = window as Window & { __o033Animations?: string[] }
          target.__o033Animations = []
          document.addEventListener('animationstart', (event) => {
            if (!(event instanceof AnimationEvent) || event.animationName !== 'screen-route-reveal') return
            const root = document.querySelector<HTMLElement>('[data-route-layer="root"]')
            if (root?.dataset.motionSource === 'figma-spring') target.__o033Animations!.push(event.animationName)
          })
        })
      }
      const registeredAt = Date.now()
      await page.getByRole('button', { name: '登録する', exact: true }).click()
      await expect(page.getByRole('button', { name: '登録しました ✓', exact: true })).toBeVisible()

      if (origin === 'consultation') {
        await expect.poll(() => page.evaluate(() => {
          const target = window as Window & { __o033Animations?: string[] }
          return target.__o033Animations?.includes('screen-route-reveal') ?? false
        }), { message: 'registration returns to consultation with the Figma reveal animation', timeout: 2_000 }).toBe(true)
      }

      // The registration confirmation holds for 900ms; check the requested 1.5s window.
      await page.waitForTimeout(Math.max(0, 1_500 - (Date.now() - registeredAt)))
      const expectedTab = origin === 'home' ? 'home' : 'consultation'
      await expect(page.locator('main.appShell')).toHaveAttribute('data-screen', expectedTab)
      await expect(page.locator('[data-route-layer="subscreen"]')).toHaveCount(0)
    })
  }

  test('animationendが届かなくても遷移を解放し、背面と戻る操作が使える', async ({ page }) => {
    await openFreshApp(page)
    await page.getByRole('button', { name: '受診報告書をスキャン', exact: true }).first().click()
    const camera = page.locator('[data-route-layer="subscreen"][data-route-id="scan-camera"]')
    await expect(camera).toBeVisible()
    await camera.evaluate((element) => { (element as HTMLElement).style.animation = 'none' })
    await expect(camera).not.toHaveAttribute('inert', '')
    await page.getByRole('button', { name: '閉じる', exact: true }).click()

    const root = page.locator('[data-route-layer="root"]')
    await expect(root).toHaveClass(/screen-route-reveal/)
    await page.locator('.screen-route-exit, .screen-route-reveal').evaluateAll((elements) => {
      for (const element of elements) (element as HTMLElement).style.animation = 'none'
    })
    await expect.poll(() => root.evaluate((element) => (element as HTMLElement).inert), { timeout: 2_000 }).toBe(false)
    await root.getByRole('button', { name: '受診報告書をスキャン', exact: true }).click()
    await expect(page.locator('[data-route-id="scan-camera"]')).toBeVisible()
    await page.getByRole('button', { name: '読み取りを進める', exact: true }).click()
    const result = page.locator('[data-route-layer="subscreen"][data-route-id="scan-result"]')
    await expect(result).toBeVisible({ timeout: 5_000 })
    await result.evaluate((element) => { (element as HTMLElement).style.animation = 'none' })
    await expect.poll(() => result.evaluate((element) => (element as HTMLElement).inert), { timeout: 2_000 }).toBe(false)
    await result.getByRole('button', { name: '戻る', exact: true }).click()
    const cameraLayer = page.locator('[data-route-layer="subscreen"][data-route-id="scan-camera"]')
    await expect.poll(() => cameraLayer.evaluate((element) => (element as HTMLElement).inert), { timeout: 2_000 }).toBe(false)
    await page.getByRole('button', { name: '閉じる', exact: true }).click()
    await expect.poll(() => root.evaluate((element) => (element as HTMLElement).inert), { timeout: 2_000 }).toBe(false)
  })
})
