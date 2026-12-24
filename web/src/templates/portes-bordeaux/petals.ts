type Petal = { x: number; y: number; speed: number; size: number; angle: number; spin: number; sway: number; beat: number; colors: readonly [string, string] };

const COLORS = [['#c2415d', '#6d1329'], ['#c2415d', '#6d1329'], ['#a32643', '#55101f'], ['#fff3e4', '#e2b9a0']] as const;

/** Des pétales qui tombent sur les bords, jamais sur les visages. La boucle s'arrête d'elle-même : un vieux téléphone ne chauffe pas. */
export function petals(canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d')!;
  let frame = 0;
  let all: Petal[] = [];
  let until = 0;
  let last = 0;

  const drop = (w: number, h: number, i: number): Petal => ({
    x: i % 2 ? Math.random() * w * 0.13 : w * (0.87 + Math.random() * 0.13),
    y: -30 - Math.random() * h, speed: 70 + Math.random() * 80, size: w * (0.014 + Math.random() * 0.012),
    angle: Math.random() * 6.3, spin: (Math.random() - 0.5) * 1.7, sway: 4 + Math.random() * 12, beat: 0.6 + Math.random(), colors: COLORS[i % COLORS.length]!,
  });

  const draw = (now: number) => {
    const t = now / 1000;
    const step = Math.min(0.05, t - last);
    last = t;
    const { width, height } = canvas;
    g.clearRect(0, 0, width, height);
    all = all.filter((p) => p.y < height + 40 || t < until);
    for (const p of all) {
      p.y += p.speed * step * (height / 800);
      if (p.y > height + 40 && t < until) p.y = -30;
      const s = p.size;
      g.save();
      g.translate(p.x + Math.sin(t * p.beat + p.angle) * p.sway, p.y);
      g.rotate(p.angle + p.spin * t);
      g.scale(1, 0.45 + 0.5 * Math.abs(Math.sin(t * p.beat * 1.2 + p.angle)));
      const paint = g.createLinearGradient(-s, -s, s, s);
      paint.addColorStop(0, p.colors[0]);
      paint.addColorStop(1, p.colors[1]);
      g.fillStyle = paint;
      g.beginPath();
      g.moveTo(0, s * 1.35);
      g.bezierCurveTo(-s * 1.25, s * 0.45, -s * 1.15, -s * 1.1, -s * 0.35, -s * 1.15);
      g.quadraticCurveTo(-s * 0.08, -s * 1.1, 0, -s * 0.86);
      g.quadraticCurveTo(s * 0.1, -s * 1.12, s * 0.4, -s * 1.12);
      g.bezierCurveTo(s * 1.2, -s * 1.05, s * 1.2, s * 0.5, 0, s * 1.35);
      g.fill();
      g.restore();
    }
    frame = all.length ? requestAnimationFrame(draw) : 0;
  };

  /** Fait tomber des pétales pendant tant de secondes. Zéro arrête tout. */
  return (seconds: number) => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!seconds) { all = []; return; }
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    last = performance.now() / 1000;
    until = last + seconds;
    all = Array.from({ length: 18 }, (_, i) => drop(canvas.width, canvas.height, i));
    frame = requestAnimationFrame(draw);
  };
}
