type Mote = { x: number; y: number; vx: number; vy: number; size: number; phase: number; born: number; life: number };

/** Une poussière d'or qui sort de l'enveloppe ou de l'écrin et flotte dans la lumière. La boucle s'arrête d'elle-même : un vieux téléphone ne chauffe pas. */
export function dust(canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d')!;
  let frame = 0;
  let all: Mote[] = [];
  let last = 0;

  const draw = (now: number) => {
    const t = now / 1000;
    const step = Math.min(0.05, t - last);
    last = t;
    g.clearRect(0, 0, canvas.width, canvas.height);
    all = all.filter((m) => t < m.born + m.life);
    for (const m of all) {
      const age = t - m.born;
      if (age < 0) continue;
      const slow = Math.exp(-1.6 * age);
      m.x += (m.vx * slow + Math.sin(t * 0.9 + m.phase) * 9) * step;
      m.y += (m.vy * slow - 13) * step;
      g.globalAlpha = Math.min(1, age * 5) * Math.min(1, (m.born + m.life - t) / 1.2) * (0.55 + 0.45 * Math.sin(t * 3 + m.phase));
      const glow = g.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.size * 2.6);
      glow.addColorStop(0, '#fffbe9');
      glow.addColorStop(0.22, '#f6cf78');
      glow.addColorStop(0.45, '#e3a84466');
      glow.addColorStop(1, '#e0a13a00');
      g.fillStyle = glow;
      g.fillRect(m.x - m.size * 2.6, m.y - m.size * 2.6, m.size * 5.2, m.size * 5.2);
    }
    frame = all.length ? requestAnimationFrame(draw) : 0;
  };

  /** Fait jaillir tant de grains depuis ce point de l'écran, entre 0 et 1. Zéro arrête tout. */
  return (count: number, x = 0.5, y = 0.5) => {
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
    all.push(...Array.from({ length: count }, () => {
      const angle = Math.random() * 2 * Math.PI;
      const speed = width * (0.2 + Math.random() * 1.1);
      return { x: x * width, y: y * height, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size: 1 + Math.random() * 1.9, phase: Math.random() * 6.3, born: last + Math.random() * 0.7, life: 3 + Math.random() * 4 };
    }));
    frame ||= requestAnimationFrame(draw);
  };
}
