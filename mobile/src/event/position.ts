import { Accuracy, getCurrentPositionAsync, requestForegroundPermissionsAsync } from 'expo-location';

/** Ce qui empêche d'avoir la position, dit à la personne. */
export class PositionError extends Error {}

const PATIENCE = 20_000;
/** Au-delà, les invités chercheraient la fête dans la mauvaise rue. */
const MAX_METRES = 150;

// Les téléphones mesurent toujours à nouveau. Un navigateur, lui, rendrait la dernière position connue.
const NOW = { accuracy: Accuracy.High, maximumAge: 0 };

/** Où est le téléphone, maintenant. Une ancienne position ne suffit pas : la personne a pu bouger. */
export async function currentPosition(): Promise<{ lat: number; lon: number }> {
  const { granted } = await requestForegroundPermissionsAsync();
  if (!granted) throw new PositionError('Autorise la position dans les réglages du téléphone, ou colle un lien Google Maps.');
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, refuse) => { timer = setTimeout(refuse, PATIENCE); });
  const found = await Promise.race([getCurrentPositionAsync(NOW), late])
    .catch(() => { throw new PositionError('Je ne trouve pas ta position. Allume la localisation et réessaie dehors.'); })
    .finally(() => clearTimeout(timer));
  const { latitude, longitude, accuracy } = found.coords;
  if (accuracy && accuracy > MAX_METRES) throw new PositionError('Ta position n’est pas assez précise. Réessaie dehors, ou colle un lien Google Maps.');
  return { lat: latitude, lon: longitude };
}
