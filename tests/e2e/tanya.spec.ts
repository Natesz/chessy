import { expect, test } from '@playwright/test'

test('Noémi tanyája a rövid címről is megnyílik és elindul', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(String(e)))
  await page.goto('/tanya')
  await expect(page).toHaveURL(/\/tanya\/(index\.html)?$/)
  await page.getByRole('button', { name: /Kezdjük/ }).click()
  await expect(page.locator('#start')).toBeHidden()
  await expect(page.locator('#coins')).toContainText('0')
  expect(errors).toEqual([])
})
