import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

const open = async (page: Page, ...args: string[]) => {
  await page.goto(execFileSync('../scripts/create-sample-event.sh', args, { encoding: 'utf8' }).trim());
  await page.getByRole('button', { name: /Ouvrir l’invitation : vous invitent au baptême/ }).click();
  await expect(page.locator('.gift')).toBeHidden({ timeout: 9000 });
};

const MODELS = [
  { style: 'TROUSSEAU_BRODE', reply: 'Touchez le bonnet pour répondre' },
  { style: 'MAINS_FAMILLE', reply: 'Touchez la petite main pour répondre' },
  { style: 'LETTRE_DENTELLE', reply: 'Touchez l’enveloppe pour répondre' },
  { style: 'GRAND_NOEUD', reply: 'Touchez le nœud pour répondre' },
  { style: 'NUAGES_RELIEF', reply: 'Touchez la lune pour répondre' },
  { style: 'PORTRAIT_FLEURI', reply: 'Touchez l’hibiscus pour répondre' },
  { style: 'BRODERIE_BAZIN', reply: 'Touchez l’aiguille pour répondre' },
];
for (const { style, reply } of MODELS) {
  test(`${style} s’ouvre, l’objet découvre la date et l’invité répond`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => r.status() >= 400 && r.url().startsWith('http://localhost') && errors.push(`${r.status()} ${r.url()}`));
    await open(page, 'MUSLIM', style);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mariama');
    await expect(page.locator('.words .note')).toHaveText('Homonyme : Aïssatou Ndiaye');

    await expect(page.locator('.after')).toBeHidden();
    await page.getByRole('button', { name: 'Voir la date' }).click();
    await expect(page.getByRole('link', { name: 'Ajouter à mon agenda' })).toBeVisible();
    await expect(page.locator('#programme li')).toHaveCount(3);
    await expect(page.getByRole('link', { name: 'Yango' })).toHaveAttribute('href', /end-lon=-17\.4634&end-lat=14\.7215/);

    await expect(page.getByLabel('Votre nom')).toBeHidden();
    await page.getByRole('button', { name: reply }).click();
    await page.getByLabel('Votre nom').fill('Awa Diop');
    await page.getByRole('button', { name: 'Envoyer ma réponse' }).click();
    await expect(page.getByText('Merci Awa Diop, votre présence est notée !')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse de l’écran').toBe(true);
    expect(errors).toEqual([]);
  });
}

test('sans animation et sans prénom, tout reste lisible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'CHRISTIAN', 'TROUSSEAU_BRODE', 'secret');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Un prénom sera donné');
  await expect(page.getByText('Marc 10:14')).toBeVisible();
  // Le prénom n'est écrit nulle part, pas même dans le code de la page.
  expect(await page.content()).not.toContain('Mariama');
});
