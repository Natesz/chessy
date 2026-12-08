import { expect, test } from '@playwright/test'

const BASE_NAME: Record<string, string> = { cupcake: 'Cupcake', torta: 'Tortaszelet', fank: 'Fánk', macaron: 'Macaron' }
const FROST_NAME: Record<string, string> = { vanilia: 'Vanília', csoki: 'Csoki', eper: 'Eper', pisztacia: 'Pisztácia' }
const TOP_NAME: Record<string, string> = { eper: 'Eper', szoras: 'Szórás', csoki: 'Csokidarab', tejszin: 'Tejszínhab' }

test('Eszter cukrászdája: egy rendelés elkészítése és kiszolgálása', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(String(e)))
  await page.goto('/eszter-cukraszda')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(page.getByRole('button', { name: /Karácsonyi roham/ })).toBeDisabled()
  await page.getByRole('button', { name: /Nagy nyitás/ }).click()
  await page.getByRole('button', { name: /Nyitás/ }).click()

  const customer = page.getByRole('button', { name: /^Kiszolgálás:/ }).first()
  await expect(customer).toBeVisible({ timeout: 5000 })
  const [base, frost, top] = (await customer.getAttribute('data-order'))!.split('|')

  await page.getByRole('button', { name: `${BASE_NAME[base!]} sütőbe` }).click()
  const oven = page.getByRole('button', { name: 'Sütő 1' })
  await expect(oven).toContainText('Kész', { timeout: 8000 })
  await oven.click()
  await page.getByRole('button', { name: `${FROST_NAME[frost!]} máz` }).click()
  if (top) await page.getByRole('button', { name: `${TOP_NAME[top]} díszítés` }).click()
  await customer.click()

  await expect(page.getByText('Kiszolgálva: 1')).toBeVisible()
  expect(errors).toEqual([])
})
