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

test('smart size guide recommends a sock size from shoe size', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Produit :').selectOption('300219');
  await page.getByLabel('Votre pointure').fill('41');
  await expect(page.getByRole('status')).toContainText('39/42');
});

test('clean reading mode hides secondary sections', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Produit :').selectOption('342976');
  await expect(
    page.getByRole('region', { name: 'Seconde vie & réparabilité' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Lecture épurée' }).click();
  await expect(
    page.getByRole('region', { name: 'Seconde vie & réparabilité' }),
  ).toBeHidden();
  await expect(
    page.getByRole('region', { name: 'Fiche technique' }),
  ).toBeVisible();
});
