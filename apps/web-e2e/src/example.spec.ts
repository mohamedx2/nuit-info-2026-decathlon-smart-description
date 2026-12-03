import { test, expect } from '@playwright/test';

test('switches chameleon layout, adapts expertise level, and toggles clean reading', async ({
  page,
}) => {
  await page.goto('/');

  await page.getByLabel('Produit :').selectOption('342976');
  await expect(
    page.getByRole('region', { name: 'Fiche technique' }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Guide des tailles & géométrie' }),
  ).toBeVisible();

  await page
    .getByRole('group', { name: 'Niveau de pratique' })
    .getByRole('button', { name: 'Débutant' })
    .click();
  await expect(
    page.getByText(/prise en main sereine et sécurisante/i),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Mode lecture épurée' }).click();
  await expect(
    page.getByRole('region', { name: 'Équipement complémentaire terrain' }),
  ).toBeHidden();

  await page.getByLabel('Produit :').selectOption('300219');
  await expect(
    page.getByRole('region', { name: "Pourquoi vous allez l'aimer" }),
  ).toBeVisible();
});
