import Constants from 'expo-constants';

// Pendant le développement, le serveur tourne sur l'ordinateur qui a lancé l'application.
const computer = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';

/** L'adresse du serveur. Pour une version à installer, elle est fixée au moment de la fabriquer. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${computer}:8080`;
/** L'adresse du site, où vivent les invitations. */
export const WEB_URL = process.env.EXPO_PUBLIC_WEB_URL ?? `http://${computer}:3000`;
