import { expect, test, type Page } from '@playwright/test'

async function clickSq(page: Page, sq: string, orientation: 'white' | 'black' = 'white') {
  const box = (await page.locator('.fairy-board cg-board').first().boundingBox())!
  const size = box.width / 8
  const f = sq.charCodeAt(0) - 97
  const r = Number(sq[1]) - 1
  const col = orientation === 'white' ? f : 7 - f
  const row = orientation === 'white' ? 7 - r : r
  await page.mouse.click(box.x + col * size + size / 2, box.y + row * size + size / 2)
  await page.waitForTimeout(150)
}

async function move(page: Page, from: string, to: string, orientation: 'white' | 'black' = 'white') {
  await clickSq(page, from, orientation)
  await clickSq(page, to, orientation)
}

const message = (page: Page) => page.locator('p.text-pink-600').first()

test.describe('Tündérsakk', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tunderi-sakk')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await page.getByRole('button', { name: 'Varázsfeladványok' }).click()
  })

  test('rossz lépésre bátorít, a jó lépésre matt és csillag jár', async ({ page }) => {
    await page.getByRole('button', { name: 'Az alsó sor csapdája' }).click()
    await move(page, 'a1', 'a2')
    await expect(message(page)).not.toContainText('MATT')
    await move(page, 'a1', 'a8')
    await expect(message(page)).toContainText('MATT')
    await expect(page.locator('header')).toContainText('1 / 20')
  })

  test('sötéttel is működik (fordított tábla)', async ({ page }) => {
    await page.getByRole('button', { name: 'Sötét a soros!' }).click()
    await move(page, 'd8', 'h4', 'black')
    await expect(message(page)).toContainText('MATT')
  })

  test('villa: az ellenfél válaszol, aztán üthetünk', async ({ page }) => {
    await page.getByRole('button', { name: 'Unikornis-villa!' }).click()
    await move(page, 'b5', 'c7')
    await expect(message(page)).toContainText('üsd le', { timeout: 3000 })
    await move(page, 'c7', 'a8')
    await expect(message(page)).toContainText('Megnyerted')
  })

  test('matt két lépésben', async ({ page }) => {
    await page.getByRole('button', { name: 'Létra két toronnyal' }).click()
    await move(page, 'b2', 'b7')
    await expect(message(page)).toContainText('jöhet a matt', { timeout: 3000 })
    await move(page, 'a1', 'a8')
    await expect(message(page)).toContainText('MATT')
  })
})

test('díszítés: egy menüpontban a tábla ruhája, a bábuk és a matricák', async ({ page }) => {
  await page.goto('/tunderi-sakk')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.getByRole('button', { name: 'Díszítsd fel!' }).click()
  await page.getByRole('button', { name: 'Tenger' }).click()
  await expect(page.locator('.fairy-board').first()).toHaveClass(/fairy-skin-tenger/)
  await page.getByRole('button', { name: '🧸 Bábuk' }).click()
  await page.getByRole('button', { name: 'Állatkert' }).click()
  await expect(page.locator('.fairy-board').first()).toHaveClass(/fairy-theme-allat/)
  await page.getByRole('button', { name: '✨ Matricák' }).click()
  await expect(page.getByRole('button', { name: '🧽 Matricák le' })).toBeVisible()
})
