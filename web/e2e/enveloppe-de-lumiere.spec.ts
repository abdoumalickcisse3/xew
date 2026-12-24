import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

const ouvrir = async (page: Page, religion: string) => {
  await page.goto(execFileSync('../scripts/create-sample-event.sh', [religion, 'ENVELOPPE_LUMIERE'], { encoding: 'utf8' }).trim());
  await page.getByRole('button', { name: /Ouvrir l’invitation de Khady & Ibrahima/ }).click();
  await expect(page.locator('.letter')).toBeHidden({ timeout: 8000 });
};

test('l’enveloppe s’ouvre, le programme s’éclaire et l’invité répond par le sceau', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('response', (r) => r.status() >= 400 && r.url().startsWith('http://localhost') && erreurs.push(`${r.status()} ${r.url()}`));
  await ouvrir(page, 'MUSLIM');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Khady & Ibrahima');
  // Sans photo, le jardin aux baobabs prend sa place.
  await expect(page.locator('.hero .view')).toHaveAttribute('src', /jardin/);

  await page.locator('.tiles').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  for (const carte of await page.locator('.tile').all()) {
    const { x, y, width, height } = (await carte.boundingBox())!;
    await page.mouse.move(x + width / 2, y + 10);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) await page.mouse.move(x + (i % 2 ? width - 6 : 6), y + 10 + (i * (height - 20)) / 12, { steps: 6 });
    await page.mouse.up();
    await expect(carte).toHaveClass(/clear/);
  }
  await expect(page.getByRole('link', { name: 'Ajouter à mon agenda' })).toBeVisible();

  const moments = page.locator('#programme li');
  await expect(moments).toHaveCount(3);
  await moments.last().evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(moments.first()).toHaveClass(/now/);
  await expect(page.getByRole('link', { name: 'Yango' })).toHaveAttribute('href', /end-lon=-17\.4634&end-lat=14\.7215/);

  await expect(page.getByLabel('Votre nom')).toBeHidden();
  await page.getByRole('button', { name: 'Touchez le sceau pour répondre' }).click();
  await page.getByLabel('Votre nom').fill('Awa Diop');
  await page.getByRole('button', { name: 'Envoyer ma réponse' }).click();
  await expect(page.getByText('Merci Awa Diop, votre présence est notée !')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse de l’écran').toBe(true);
  expect(erreurs).toEqual([]);
});

test('sans animation ni grattage, tout reste lisible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ouvrir(page, 'CHRISTIAN');
  await expect(page.getByText('Matthieu 19:6')).toBeVisible();
  await expect(page.getByAltText('Bismillah')).toHaveCount(0);
  await page.getByRole('button', { name: 'Voir la date' }).click();
  await expect(page.locator('.full')).toBeVisible();
});
