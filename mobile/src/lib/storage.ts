import * as SecureStore from 'expo-secure-store';

// Le trousseau du téléphone : chiffré, et illisible pour les autres applications.
export const read = (key: string) => SecureStore.getItemAsync(key);
export const write = (key: string, value: string | null) =>
  value === null ? SecureStore.deleteItemAsync(key) : SecureStore.setItemAsync(key, value);
