import { execSync } from 'node:child_process';
import { expect, type Page } from '@playwright/test';

const LOGS = process.env.XEW_LOGS ?? 'docker logs xew-backend-1 2>&1';
export const newPhone = () => `77${Math.floor(1_000_000 + Math.random() * 9_000_000)}`;
export const codeFor = (phone: string) => {
  const code = execSync(LOGS, { encoding: 'utf8', maxBuffer: 1e8 }).match(new RegExp(`\\+221${phone} : (\\d{4})(?![\\s\\S]*\\+221${phone} : )`))?.[1];
  if (!code) throw new Error('Aucun code dans le journal du backend');
  return code;
};
// L'écran précédent reste dessous : on ne touche que ce qui se voit.
export const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: true }).filter({ visible: true });
export const press = async (page: Page, digits: string) => {
  for (const d of digits) await button(page, d).click();
};

/** Connecte une nouvelle personne et rend son numéro. */
export async function signIn(page: Page) {
  const phone = newPhone();
  await page.goto('/');
  await button(page, /^Wolof/).click();
  await press(page, phone);
  await button(page, 'Recevoir le code').click();
  await expect(page.getByRole('heading', { name: 'Le code' })).toBeVisible();
  await press(page, codeFor(phone));
  await button(page, 'Valider').click();
  await expect(page.getByRole('heading', { name: 'Salaam' })).toBeVisible();
  return phone;
}
