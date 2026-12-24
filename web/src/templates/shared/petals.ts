/** Les pétales d'un modèle, rendus en 3D d'avance : `petale-0.webp` et les suivants. */
export const loadPetals = (folder: string, count: number) => Array.from({ length: count }, (_, i) => {
  const image = new Image();
  image.src = `/templates/${folder}/petale-${i}.webp`;
  return image;
});

type Petal = { image: HTMLImageElement; x: number; y: number; vx: number; vy: number; size: number; turn: number; spin: number; phase: number; born: number; life: number };

/** Des pétales que le vent soulève, puis qui retombent en se balançant. La boucle s'arrête d'elle-même. */
export function petalWind(canvas: HTMLCanvasElement, images: HTMLImageElement[]) {
  const g = canvas.getContext('2d')!;
  let frame = 0;
  let all: Petal[] = [];
  let last = 0;

  const draw = (now: number) => {
    const t = now / 1000;
    const step = Math.min(0.05, t - last);
    last = t;
    g.clearRect(0, 0, canvas.width, canvas.height);
    all = all.filter((p) => t < p.born + p.life && p.y < canvas.height + p.size);
    for (const p of all) {
      const age = t - p.born;
      if (age < 0 || !p.image.naturalWidth) continue;
      const slow = Math.exp(-1.5 * age);
      p.x += (p.vx * slow + Math.sin(t * 1.3 + p.phase) * 34) * step;
      p.y += (p.vy * slow + 74 * (1 - slow)) * step;
      p.turn += p.spin * step * (0.35 + slow);
      g.save();
      g.globalAlpha = Math.min(1, age * 6) * Math.min(1, (p.born + p.life - t) / 0.9);
      g.translate(p.x, p.y);
      g.rotate(p.turn);
      // Le pétale se présente tantôt de face, tantôt par la tranche.
      g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * 1.7 + p.phase)));
      g.drawImage(p.image, -p.size / 2, -p.size / 2, p.size, p.size);
      g.restore();
    }
    frame = all.length ? requestAnimationFrame(draw) : 0;
  };

  /** Fait s'envoler tant de pétales depuis ce point de l'écran, entre 0 et 1. Zéro arrête tout. */
  return (count: number, x = 0.5, y = 0.5, force = 1) => {
    if (!count) {
      cancelAnimationFrame(frame);
      frame = 0;
      all = [];
      return;
    }
    if (!frame) {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      last = performance.now() / 1000;
    }
    const { width, height } = canvas;
    all.push(...Array.from({ length: count }, (_, i) => {
      const angle = Math.random() * 2 * Math.PI;
      const speed = width * (0.3 + Math.random() * 1.5) * force;
      return { image: images[i % images.length]!, x: (x + (Math.random() - 0.5) * 0.5) * width, y: (y + (Math.random() - 0.5) * 0.2) * height, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60, size: width * (0.045 + Math.random() * 0.06), turn: angle, spin: (Math.random() - 0.5) * 7, phase: Math.random() * 6.3, born: last + Math.random() * 0.5, life: 3 + Math.random() * 3.5 };
    }));
    frame ||= requestAnimationFrame(draw);
  };
}
