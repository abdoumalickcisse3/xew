import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Platform } from 'react-native';

const MAX_SIDE = 2000;

/** Prépare une photo pour l'envoi : droite, en JPEG, et assez légère pour un petit forfait. */
export async function prepare(uri: string): Promise<FormData> {
  const work = ImageManipulator.manipulate(uri);
  let image = await work.renderAsync();
  if (Math.max(image.width, image.height) > MAX_SIDE) {
    image = await work.resize(image.width > image.height ? { width: MAX_SIDE } : { height: MAX_SIDE }).renderAsync();
  }
  const { uri: ready } = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
  const body = new FormData();
  if (Platform.OS === 'web') body.append('photo', await (await fetch(ready)).blob(), 'photo.jpg');
  // React Native lit le fichier lui-même, à partir de son adresse.
  else body.append('photo', { uri: ready, name: 'photo.jpg', type: 'image/jpeg' } as unknown as Blob);
  return body;
}
