import { cn } from "@/lib/utils";

/** Gerador pseudoaleatório com semente: o desenho sai igual no servidor e no navegador. */
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const LEVELS = [0.07, 0.16, 0.32, 0.62];

type Cell = { x: number; y: number; level: number; blink: boolean };

/**
 * Relevo em pixel feito de quadradinhos de atividade (os mesmos do mapa de calor do dashboard):
 * cada coluna é uma "pilha de commits" com altura própria, mais forte na base e apagando para cima.
 */
function buildTerrain(cols: number, rows: number, seed: number): Cell[] {
  const random = seeded(seed);
  // Alturas suaves: soma de duas ondas com fase aleatória mais um pouco de ruído por coluna.
  const phaseA = random() * Math.PI * 2;
  const phaseB = random() * Math.PI * 2;
  const heights = Array.from({ length: cols }, (_, col) => {
    const wave = Math.sin(col / 6 + phaseA) * 0.26 + Math.sin(col / 2.4 + phaseB) * 0.09;
    return Math.round(rows * (0.4 + wave) + (random() - 0.5) * 3);
  });
  const cells: Cell[] = [];
  for (let col = 0; col < cols; col++) {
    const height = Math.max(1, Math.min(rows, heights[col]));
    for (let depth = 0; depth < height; depth++) {
      const fromTop = height - depth; // 1 = topo da pilha
      // Topo irregular: as células de cima às vezes faltam.
      if (fromTop <= 2 && random() < 0.35) continue;
      const strength = depth / height + (random() - 0.5) * 0.35;
      const level = strength < 0.25 ? 3 : strength < 0.55 ? 2 : strength < 0.8 ? 1 : 0;
      cells.push({ x: col, y: rows - 1 - depth, level, blink: level >= 2 && random() < 0.04 });
    }
    // Alguns pixels soltos acima do relevo, como poeira.
    if (random() < 0.3) cells.push({ x: col, y: rows - height - 2 - Math.floor(random() * 6), level: 0, blink: random() < 0.3 });
  }
  return cells.filter((cell) => cell.y >= 0);
}

export function PixelField({ className, cols = 56, rows = 30, seed = 7 }: { className?: string; cols?: number; rows?: number; seed?: number }) {
  const cells = buildTerrain(cols, rows, seed);
  const size = 10;
  const gap = 3;
  const step = size + gap;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${cols * step} ${rows * step}`}
      preserveAspectRatio="xMidYMax slice"
      className={cn("pointer-events-none", className)}
    >
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x * step}
          y={cell.y * step}
          width={size}
          height={size}
          rx={1.5}
          fill="#a3e635"
          fillOpacity={LEVELS[cell.level]}
          className={cell.blink ? "pixel-blink" : undefined}
          style={cell.blink ? { animationDelay: `${(cell.x * 7 + cell.y * 13) % 50 / 10}s` } : undefined}
        />
      ))}
    </svg>
  );
}
