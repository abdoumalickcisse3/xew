// Seulement pour voir et tester l'application dans un navigateur : elle n'est pas publiée sur le web.
export const read = async (key: string) => sessionStorage.getItem(key);
export const write = async (key: string, value: string | null) =>
  value === null ? sessionStorage.removeItem(key) : sessionStorage.setItem(key, value);
