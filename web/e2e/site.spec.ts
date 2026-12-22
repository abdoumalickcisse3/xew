import { expect, test } from '@playwright/test';

test('le site vitrine montre Xew et retient la date cochée', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Parle. Xew crée ton invitation.');
  for (const price of ['15 000', '25 000', '35 000', '60 000', '75 000']) await expect(page.locator('#tarifs')).toContainText(price);

  await page.getByRole('button', { name: 'Mois suivant' }).click();
  await page.locator('#date .md').getByRole('button', { name: /^\S+ 12 / }).click();
  await expect(page.locator('#dmsg')).toContainText('C’est dans');
  const date = (await page.locator('#dmsg').textContent())!.split('.')[0]!;

  // La démo reprend la date cochée, jusque sur l'invitation.
  await page.getByRole('link', { name: 'Continuer à la voix' }).click();
  await expect(page.locator('#demo .fact').first()).toContainText(date);
  await expect(page.locator('#demo .inv')).toContainText(date);
  await page.getByRole('button', { name: 'Baptême', exact: true }).click();
  await expect(page.locator('#demo .inv')).toContainText('Khadija');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse de l’écran').toBe(true);
  expect(errors).toEqual([]);
});
