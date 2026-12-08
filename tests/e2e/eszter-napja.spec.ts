import { expect, test } from '@playwright/test'

// A minta-feladvány megoldása (1–4. ház): [ház, cica, gyümölcs, ital]
const SOLUTION = [
  ['sárga', 'szürke', 'banán', 'víz'],
  ['kék', 'vörös', 'narancs', 'tea'],
  ['fehér', 'cirmos', 'eper', 'tej'],
  ['zöld', 'fekete', 'alma', 'kakaó'],
]
const GROUPS = ['Házak', 'Cicák', 'Gyümölcsök', 'Italok']

test.describe('Eszter napja', () => {
  test('a régi cukrászda-link az új játékra visz, a menü zárolt pályákkal', async ({ page }) => {
    await page.goto('/eszter-cukraszda')
    await expect(page).toHaveURL(/eszter-napja/)
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await expect(page.getByRole('button', { name: /Biciklivel a suliba/ })).toBeEnabled()
    await expect(page.getByRole('button', { name: /Fejtörő a suliban/ })).toBeDisabled()
  })

  test('fejtörő: rossz megoldásra szól, a jóra csillagot ad', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(String(e)))
    await page.goto('/eszter-napja')
    await page.evaluate(() => {
      localStorage.clear()
      localStorage.setItem('eszter:stars', JSON.stringify({ bicikli: 2 }))
    })
    await page.reload()
    await page.getByRole('button', { name: /Fejtörő a suliban/ }).click()
    await page.getByRole('button', { name: '▶ START' }).click()

    const place = async (sol: string[][]) => {
      for (let slot = 0; slot < 4; slot++) {
        for (let c = 0; c < 4; c++) {
          await page.getByRole('button', { name: `${GROUPS[c]}: ${sol[slot]![c]}` }).click()
          await page.getByRole('button', { name: `${slot + 1}. ház helye` }).click()
        }
      }
    }
    // először két ház felcserélve → hibaüzenet
    await place([SOLUTION[1]!, SOLUTION[0]!, SOLUTION[2]!, SOLUTION[3]!])
    await page.getByRole('button', { name: '✓ LÁSSUK!' }).click()
    await expect(page.getByText(/nincs a helyén/)).toBeVisible()
    // aztán jól
    await page.getByRole('button', { name: 'Mindent vissza' }).click()
    await place(SOLUTION)
    await page.getByRole('button', { name: '✓ LÁSSUK!' }).click()
    await expect(page.getByText('PÁLYA TELJESÍTVE!')).toBeVisible()
    expect(errors).toEqual([])
  })
})
