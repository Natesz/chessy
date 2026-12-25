import { expect, test } from '@playwright/test'

// Az értesítő szolgáltatást itt utánozzuk, valódi üzenet nem megy ki.
test.describe('szobatakarítás-kapu', () => {
  test('elutasítás után újra kér, engedély után nyílik, és aznap nem kérdez többet', async ({ page }) => {
    let answer = ''
    let sent = 0
    await page.route('**/api/szoba-kerdes', (r) => {
      sent++
      return r.fulfill({ json: { mode: 'sent' } })
    })
    await page.route('https://ntfy.sh/**', r => r.fulfill({ body: answer ? `${JSON.stringify({ event: 'message', message: answer })}\n` : '' }))
    await page.goto('/pityu-es-bob')
    await expect(page.getByRole('button', { name: /Az első menedék/ })).toHaveCount(0)
    await page.getByRole('button', { name: 'Igen, kész!' }).click()
    await expect(page.getByText(/Bob elvitte az üzenetet/)).toBeVisible()
    // újratöltés után is a régi kérésre vár, nem küld újat
    await page.reload()
    await expect(page.getByText(/Bob elvitte az üzenetet/)).toBeVisible()
    expect(sent).toBe(1)
    answer = 'nem'
    await expect(page.getByText(/Nézz körül még egyszer/)).toBeVisible({ timeout: 10_000 })
    answer = ''
    const ready = page.getByRole('button', { name: 'Kész a szobám!' })
    await expect(ready).toBeDisabled()
    for (const c of await page.getByRole('checkbox').all()) await c.check()
    await ready.click()
    await expect(page.getByText(/Bob elvitte az üzenetet/)).toBeVisible()
    answer = 'igen'
    await expect(page.getByRole('button', { name: /Az első menedék/ })).toBeVisible({ timeout: 10_000 })
    await page.reload()
    await expect(page.getByRole('button', { name: /Az első menedék/ })).toBeVisible()
    expect(sent).toBe(2)
  })

  test('ha nincs beállítva értesítés, az Igen után rögtön lehet játszani', async ({ page }) => {
    await page.route('**/api/szoba-kerdes', r => r.fulfill({ json: { mode: 'off' } }))
    await page.goto('/pityu-es-bob')
    await page.getByRole('button', { name: 'Igen, kész!' }).click()
    await expect(page.getByRole('button', { name: /Az első menedék/ })).toBeVisible()
  })
})
