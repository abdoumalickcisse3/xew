const SIDE = 2000;

/** Une photo réduite sur le téléphone : un petit forfait suffit, et elle arrive droite. */
export async function shrink(file: File): Promise<{ blob: Blob; url: string }> {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const blob = await new Promise<Blob>((done, failed) => canvas.toBlob((b) => (b ? done(b) : failed(new Error('Photo illisible'))), 'image/jpeg', 0.86));
  return { blob, url: URL.createObjectURL(blob) };
}
