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

const SQL = process.env.XEW_SQL ?? 'docker exec -i xew-postgres-1 psql -U xew -d xew -qtA';
const API = process.env.XEW_API_URL ?? 'http://localhost:8080';

/** Un mariage à cet état. L'accord se donne à l'agent vocal, fermé ici sans clé Google : on l'écrit donc dans la base. */
export async function wedding(page: Page, state: string, memories: string[] = []) {
  const token = await page.evaluate(() => sessionStorage.getItem('xew_token'));
  const r = await page.request.post(`${API}/api/v1/events`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { type: 'WEDDING', religion: 'MUSLIM', names: ['Khady Sarr', 'Ibrahima Ba'], moments: [{ name: 'Mariage', main: true, date: `${new Date().getFullYear() + 1}-06-12`, time: '17:00', place: 'Yoff' }], deliverables: ['SITE'], memories },
  });
  expect(r.status()).toBe(201);
  const { id } = await r.json();
  execSync(SQL, { input: `UPDATE events SET ${state} WHERE id = '${id}';` });
  return { id, token };
}

/** La fête tombe aujourd'hui. Le serveur refuse de passer une fête à une date déjà là, on l'écrit donc dans la base. */
export const partyToday = (id: string) =>
  execSync(SQL, { input: `UPDATE events SET details = jsonb_set(details, '{moments,0,date}', to_jsonb(ARRAY[${new Date().toISOString().slice(0, 10).split('-').map(Number).join(', ')}])) WHERE id = '${id}';` });
