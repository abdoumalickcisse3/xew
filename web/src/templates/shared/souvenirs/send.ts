/** Envoie une photo ou un mot d'invité. Rend le message à montrer si l'envoi échoue. */
export async function sendToFamily(path: string, body: FormData): Promise<string | undefined> {
  try {
    const r = await fetch(path, { method: 'POST', body });
    if (r.ok) return undefined;
    return ((await r.json().catch(() => null)) as { message?: string } | null)?.message ?? 'L’envoi n’a pas marché. Réessayez dans un instant.';
  } catch {
    return 'L’envoi n’a pas marché. Vérifiez votre connexion, puis réessayez.';
  }
}
