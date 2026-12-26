/**
 * Fabrique une image qui ne dépend pas de la fiche (décor, ornement, cadre vide).
 * Le formulaire dessine les mêmes affiches dans le navigateur, sans fichiers ni sharp : `scripts/posters.mjs`
 * remplace ce module par une liste d'images préparées d'avance, retrouvées par leur clé.
 */
export const picture = (_key: string, make: () => Promise<string>) => make();
