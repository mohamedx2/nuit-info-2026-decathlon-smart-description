import { test, expect } from '@playwright/test';

test('switches layout between socks and gravel bike', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Produit :').selectOption('342976');
  await expect(
    page.getByRole('region', { name: 'Fiche technique' }),
  ).toBeVisible();
  await page.getByLabel('Produit :').selectOption('300219');
  await expect(
    page.getByRole('region', { name: "Pourquoi vous allez l'aimer" }),
  ).toBeVisible();
});
