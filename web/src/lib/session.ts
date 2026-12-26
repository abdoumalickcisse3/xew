import 'server-only';

import { cookies } from 'next/headers';

/** Le jeton reste sur le serveur : le navigateur le garde dans un cookie que la page ne peut pas lire. */
const CUSTOMER = 'xew';
const TEAM = 'xew_equipe';
const options = { httpOnly: true, sameSite: 'lax', secure: (process.env.XEW_WEB_URL ?? '').startsWith('https://') } as const;

export const customerToken = async () => (await cookies()).get(CUSTOMER)?.value;
export const rememberCustomer = async (token: string, expiresAt: string) => void (await cookies()).set(CUSTOMER, token, { ...options, path: '/', expires: new Date(expiresAt) });
export const forgetCustomer = async () => void (await cookies()).delete(CUSTOMER);

/** La clé de l'équipe Xew ne part qu'avec les pages de commandes. */
export const teamToken = async () => (await cookies()).get(TEAM)?.value;
export const rememberTeam = async (token: string) => void (await cookies()).set(TEAM, token, { ...options, path: '/commandes', maxAge: 60 * 60 * 24 * 90 });
export const forgetTeam = async () => void (await cookies()).delete({ name: TEAM, path: '/commandes' });
