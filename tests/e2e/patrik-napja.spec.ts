import { expect, test } from '@playwright/test'

test.describe('Patrik napja', () => {
  test('menü, zárolt pályák, és az első pálya elindul hibák nélkül', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(String(e)))
    await page.goto('/patrik-napja')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await expect(page.getByRole('button', { name: /Vigyázz Kendére/ })).toBeDisabled()
    await page.getByRole('button', { name: /Elérni a villamost/ }).click()
    await page.getByRole('button', { name: '▶ START' }).click()
    await expect(page.locator('canvas')).toBeVisible()
    await page.keyboard.press('Space')
    await page.waitForTimeout(500)
    expect(errors).toEqual([])
  })

  test('a megszerzett csillagok feloldják a következő pályát', async ({ page }) => {
    await page.goto('/patrik-napja')
    await page.evaluate(() => localStorage.setItem('patrik:stars', JSON.stringify({ villamos: 2, kapus: 1 })))
    await page.reload()
    await expect(page.getByRole('button', { name: /Vigyázz Kendére/ })).toBeEnabled()
    await expect(page.getByRole('button', { name: /Pingpong/ })).toBeDisabled()
  })
})
