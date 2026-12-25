import { expect, test, type Page } from '@playwright/test'

const start = async (page: Page, level: RegExp) => {
  await page.getByRole('button', { name: level }).click()
  await page.getByRole('button', { name: '▶ START' }).click()
  await expect(page.locator('canvas')).toBeVisible()
}

// a mai engedély megvan, a játék rögtön nyílik
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('pityu:szoba', JSON.stringify({ day: new Date().toLocaleDateString('sv-SE'), ok: true, id: '' })))
})

test.describe('Pityu és Bob', () => {
  test('a régi link átvisz, zárolt pályák, az első nap elindul, gombok és billentyűk hiba nélkül', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(String(e)))
    await page.goto('/pistike-es-bob')
    await expect(page).toHaveURL(/\/pityu-es-bob$/)
    await expect(page.getByRole('button', { name: /Bob éhes/ })).toBeDisabled()
    await expect(page.getByRole('button', { name: /Bob hátán/ })).toBeDisabled()
    await start(page, /Az első menedék/)
    await expect(page.getByRole('button', { name: 'ÜTÉS' })).toBeVisible()
    await page.getByRole('button', { name: 'LERAK' }).click()
    await page.keyboard.down('ArrowLeft')
    await page.waitForTimeout(800)
    await page.keyboard.up('ArrowLeft')
    for (const k of ['1', '2', '3', '4', '5', 'q', 'Space']) await page.keyboard.press(k)
    await page.waitForTimeout(300)
    expect(errors).toEqual([])
  })

  test('három nap után megnyílik a repülős pálya, és hiba nélkül fut', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(String(e)))
    await page.goto('/pityu-es-bob')
    await page.evaluate(() => localStorage.setItem('pityu:stars', JSON.stringify({ nap1: 1, nap2: 1, nap3: 1 })))
    await page.reload()
    await start(page, /Bob hátán/)
    await expect(page.getByRole('button', { name: 'NYÍL' })).toBeVisible()
    await page.keyboard.down('Space')
    await page.waitForTimeout(5000)
    await page.keyboard.up('Space')
    await page.getByRole('button', { name: 'TŰZ' }).click()
    await page.waitForTimeout(300)
    expect(errors).toEqual([])
  })

  test('ha Pityu nem eszik és nem iszik, vége a játéknak, és újra lehet kezdeni', async ({ page }) => {
    test.setTimeout(100_000)
    await page.goto('/pityu-es-bob')
    await start(page, /Az első menedék/)
    await expect(page.getByText('MAJDNEM!')).toBeVisible({ timeout: 75_000 })
    await expect(page.getByText(/új élete/)).toBeVisible()
    await expect(page.getByRole('button', { name: '↺ Újra' })).toBeVisible()
  })
})

const ALL = { nap1: 1, nap2: 1, nap3: 1, repules: 1, csille: 1, suti: 1, tojas: 1, torony: 1 }

for (const name of [/Csille a bányában/, /Hull a sütemény/, /alszik a T-Rex/, /Toronyépítés/, /Kitör a vulkán/]) {
  test(`új pálya hiba nélkül fut: ${name.source}`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(String(e)))
    await page.goto('/pityu-es-bob')
    await page.evaluate(s => localStorage.setItem('pityu:stars', s), JSON.stringify(ALL))
    await page.reload()
    await start(page, name)
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Space')
      await page.keyboard.down(i % 2 ? 'ArrowLeft' : 'ArrowRight')
      await page.waitForTimeout(500)
      await page.keyboard.up(i % 2 ? 'ArrowLeft' : 'ArrowRight')
    }
    expect(errors).toEqual([])
  })
}

test.describe('telefonon', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 667 } })

  test('álló és elfordított képernyőn is minden gomb látszik és nyomható', async ({ page }) => {
    await page.goto('/pityu-es-bob')
    await start(page, /Az első menedék/)
    const names = ['Fel', 'Balra', 'Le', 'Jobbra', 'LERAK', 'ÜTÉS']
    for (const size of [{ width: 375, height: 667 }, { width: 667, height: 375 }, { width: 844, height: 340 }]) {
      await page.setViewportSize(size)
      await page.waitForTimeout(300)
      const land = size.width > size.height
      for (const n of [...names, ...(land ? ['Kilépés a menübe'] : [])]) {
        const b = page.getByRole('button', { name: n, exact: true })
        if (!land) await b.scrollIntoViewIfNeeded()
        const box = (await b.boundingBox())!
        expect(box.x, `${n} ${size.width}`).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width, `${n} ${size.width}`).toBeLessThanOrEqual(size.width)
        expect(box.y, `${n} ${size.width}`).toBeGreaterThanOrEqual(0)
        expect(box.y + box.height, `${n} ${size.width}`).toBeLessThanOrEqual(size.height)
        // tényleg a gomb van legfelül azon a ponton
        await b.click({ trial: true })
      }
    }
    await page.getByRole('button', { name: 'Kilépés a menübe' }).tap()
    await expect(page.getByRole('button', { name: /Az első menedék/ })).toBeVisible()
  })
})
