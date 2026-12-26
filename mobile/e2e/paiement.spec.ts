import { expect, test } from '@playwright/test';
import { button, signIn, wedding } from './personne';

test('une personne paie sa formule, et l’application le sait', async ({ page, context }) => {
  const errors: string[] = [];
  context.on('weberror', (e) => errors.push(e.error().message));
  await signIn(page);
  await wedding(page, 'accepted_xof = 10000');

  await page.getByRole('tab', { name: 'Événements' }).click();
  await expect(page.getByText('À payer')).toBeVisible();
  await page.getByText('Khady & Ibrahima').filter({ visible: true }).click();
  const opened = context.waitForEvent('page');
  await button(page, /^Payer 60.000 FCFA$/).click();

  const site = await opened;
  await expect(site.getByRole('heading', { name: 'Payer ma formule' })).toBeVisible();
  await expect(site.getByText('Site, vidéo, affiche et PDF')).toBeVisible();
  expect(await site.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse de l’écran').toBe(true);
  await site.getByRole('button', { name: 'Payer 10 000 FCFA' }).click();
  await expect(site.getByRole('heading', { name: 'Paiement Wave' })).toBeVisible();

  // Dire qu'on a payé ne suffit pas.
  await site.getByRole('button', { name: 'J’ai payé' }).click();
  await expect(site.getByText('Wave n’a pas encore confirmé')).toBeVisible();

  await site.getByRole('button', { name: 'Payer avec Orange Money à la place' }).click();
  await expect(site.getByRole('heading', { name: 'Paiement Orange Money' })).toBeVisible();
  await site.getByRole('link', { name: 'Ouvrir Orange Money' }).click();
  await site.getByRole('button', { name: 'Confirmer' }).click();

  // De retour, la page demande elle-même ou attend « J'ai payé ».
  await site.getByRole('button', { name: 'J’ai payé' }).click();
  await expect(site.getByText('Ton paiement est bien reçu.')).toBeVisible();
  await expect(site.getByRole('link', { name: 'Aller à mon événement' })).toHaveAttribute('href', 'xew://evenements');

  await page.bringToFront();
  await page.reload();
  await expect(page.getByText('Fête bi, fan la di am ?')).toBeVisible();
  await expect(button(page, /^Payer/)).toHaveCount(0);
  await button(page, 'Retour').click();
  await page.getByRole('tab', { name: 'Événements' }).click();
  await expect(page.getByText('Payé', { exact: true }).filter({ visible: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('un lien inconnu l’explique', async ({ page }) => {
  await page.goto(`${process.env.EXPO_PUBLIC_WEB_URL ?? 'http://localhost:3000'}/payer/inconnu`);
  await expect(page.getByRole('heading')).toHaveText('Ce lien de paiement n’existe pas');
});
