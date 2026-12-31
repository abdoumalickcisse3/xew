import { expect, test } from '@playwright/test';

test('le site vitrine montre Xew et retient la date cochée', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Raconte ta fête. Xew crée ton invitation.');
  for (const price of ['5 000', '10 000', '15 000']) await expect(page.locator('#tarifs')).toContainText(price);

  await page.getByRole('button', { name: 'Mois suivant' }).click();
  await page.locator('#date .md').getByRole('button', { name: /^\S+ 12 / }).click();
  await expect(page.locator('#dmsg')).toContainText('C’est dans');
  const date = (await page.locator('#dmsg').textContent())!.split('.')[0]!;

  // La démo reprend la date cochée, jusque sur l'invitation.
  await expect(page.locator('#date').getByRole('link', { name: 'Créer mon invitation' })).toHaveAttribute('href', '/creer');
  await page.locator('#demo').scrollIntoViewIfNeeded();
  await expect(page.locator('#demo .fact').first()).toContainText(date);
  await expect(page.locator('#demo .inv')).toContainText(date);
  await page.getByRole('button', { name: 'Baptême', exact: true }).click();
  await expect(page.locator('#demo .inv')).toContainText('Khadija');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse de l’écran').toBe(true);
  expect(errors).toEqual([]);
});

test('les pages légales s’ouvrent depuis le bas du site', async ({ page }) => {
  for (const [link, heading] of [['Contact', 'Écris-nous'], ['Conditions de vente', 'Conditions de vente'], ['Confidentialité', 'Ce que Xew garde, et comment l’effacer']] as const) {
    await page.goto('/');
    await page.locator('footer').getByRole('link', { name: link, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse de l’écran').toBe(true);
  }
});
