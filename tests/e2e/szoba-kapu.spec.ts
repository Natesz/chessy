import { expect, test } from '@playwright/test'

test('minden pálya előtt rákérdez a szobára, és üzenetet nem küld', async ({ page }) => {
  let sent = 0
  await page.route('**/api/szoba-kerdes', (r) => {
    sent++
    return r.abort()
  })
  await page.addInitScript(() => localStorage.setItem('pityu:stars', JSON.stringify({ nap1: 1 })))
  await page.goto('/pityu-es-bob')
  for (const level of [/Az első menedék/, /Bob éhes/]) {
    await page.getByRole('button', { name: level }).click()
    await page.getByRole('button', { name: '▶ START' }).click()
    await expect(page.getByText('Pityu, elpakoltál a szobádban?')).toBeVisible()
    await expect(page.locator('canvas')).toBeHidden()
    await page.getByRole('button', { name: 'Még nem' }).click()
    await expect(page.getByText(/Bob megvár/)).toBeVisible()
    await page.getByRole('button', { name: 'Kész, rend van!' }).click()
    await expect(page.locator('canvas')).toBeVisible()
    await page.getByRole('button', { name: 'PITYU ÉS BOB' }).click()
  }
  expect(sent).toBe(0)
})
