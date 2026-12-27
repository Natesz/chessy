import { expect, test, type Page } from '@playwright/test'

// Ha a pálya nyomva tartott iránnyal ér véget, az irány nem ragadhat be a következő pályára.
// A 7. pályán ez jól mérhető: aki magától mozog, azt a T-Rex három szívig észreveszi.
test.describe.configure({ mode: 'parallel' })

async function openSneak(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('pityu:szoba', JSON.stringify({ day: new Date().toLocaleDateString('sv-SE'), ok: true, id: '' }))
    localStorage.setItem('pityu:stars', JSON.stringify({ nap1: 1, nap2: 1, nap3: 1, repules: 1, csille: 1, suti: 1 }))
  })
  await page.goto('/pityu-es-bob')
  await page.getByRole('button', { name: /alszik a T-Rex/ }).click()
  await page.getByRole('button', { name: '▶ START' }).click()
  await expect(page.locator('canvas')).toBeVisible()
}

async function restartAndStandStill(page: Page) {
  await page.getByRole('button', { name: '↺ Újra' }).click()
  await page.waitForTimeout(25_000)
  await expect(page.getByText('MAJDNEM!')).toBeHidden()
  await expect(page.locator('canvas')).toBeVisible()
}

test('billentyűzet: a nyomva tartott nyíl nem ragad be', async ({ page }) => {
  test.setTimeout(90_000)
  await openSneak(page)
  await page.keyboard.down('ArrowRight')
  await expect(page.getByText('MAJDNEM!')).toBeVisible({ timeout: 40_000 })
  await page.keyboard.up('ArrowRight')
  await restartAndStandStill(page)
})

test.describe('telefonon', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } })

  for (const target of ['gomb', 'húzás'] as const) {
    test(`érintés: a nyomva tartott ${target} nem ragad be`, async ({ page }) => {
      test.setTimeout(90_000)
      await openSneak(page)
      const el = target === 'gomb' ? page.getByRole('button', { name: 'Jobbra', exact: true }) : page.locator('canvas')
      const b = (await el.boundingBox())!
      const x = b.x + b.width * (target === 'gomb' ? 0.5 : 0.8)
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: b.y + b.height * 0.5 }] })
      // húzásnál az ujj ide-oda mozog, hogy Pityu ne álljon meg a célnál
      let far = true
      const wiggle = setInterval(() => {
        far = !far
        if (target === 'húzás') cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: b.x + b.width * (far ? 0.8 : 0.3), y: b.y + b.height * 0.5 }] }).catch(() => {})
      }, 900)
      await expect(page.getByText('MAJDNEM!')).toBeVisible({ timeout: 40_000 })
      clearInterval(wiggle)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await restartAndStandStill(page)
    })
  }
})
