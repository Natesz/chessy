import { expect, test } from '@playwright/test'

test.describe('Pistike és Bob', () => {
  test('menü, zárolt napok, az első nap elindul, van KARD gomb, és nincs hiba', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(String(e)))
    await page.goto('/pistike-es-bob')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await expect(page.getByRole('button', { name: /Bob éhes/ })).toBeDisabled()
    await page.getByRole('button', { name: /Az első menedék/ }).click()
    await page.getByRole('button', { name: '▶ START' }).click()
    await expect(page.locator('canvas')).toBeVisible()
    await expect(page.getByRole('button', { name: 'KARD' })).toBeVisible()
    await page.keyboard.down('ArrowLeft')
    await page.waitForTimeout(800)
    await page.keyboard.up('ArrowLeft')
    await page.keyboard.press('Space')
    await page.waitForTimeout(300)
    expect(errors).toEqual([])
  })

  test('ha Pistike nem eszik és nem iszik, vége a játéknak, és újra lehet kezdeni', async ({ page }) => {
    test.setTimeout(100_000)
    await page.goto('/pistike-es-bob')
    await page.getByRole('button', { name: /Az első menedék/ }).click()
    await page.getByRole('button', { name: '▶ START' }).click()
    await expect(page.getByText('MAJDNEM!')).toBeVisible({ timeout: 75_000 })
    await expect(page.getByText(/új élete/)).toBeVisible()
    await expect(page.getByRole('button', { name: '↺ Újra' })).toBeVisible()
  })
})
