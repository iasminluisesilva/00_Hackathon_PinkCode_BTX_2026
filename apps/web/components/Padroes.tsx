import { useId } from "react";

// Padrões e rabiscos desenhados em SVG (sem imagens externas). Todos decorativos.

export type VariantePadrao = "pintas" | "triangulos" | "zigzag" | "losangos" | "pontos";

const TAMANHO: Record<VariantePadrao, number> = { pintas: 120, triangulos: 40, zigzag: 32, losangos: 36, pontos: 22 };

function Tile({ variante, cor }: { variante: VariantePadrao; cor: string }) {
  switch (variante) {
    case "pintas": // manchas de onça, como nas referências
      return (
        <g fill={cor}>
          <path d="M18 14c10-6 26-2 28 9s-8 20-20 19S6 34 8 25s0-8 10-11z" />
          <path d="M78 8c12-3 24 6 22 17s-15 14-24 10-12-24 2-27z" />
          <path d="M52 62c11-5 25 1 26 13s-10 19-22 18-17-9-15-18 3-9 11-13z" />
          <path d="M100 74c9-2 18 5 17 13s-10 12-18 10-10-21 1-23z" />
          <path d="M14 82c8-4 19 0 20 9s-7 15-16 14-12-7-11-14 1-6 7-9z" />
        </g>
      );
    case "triangulos":
      return (
        <g fill={cor}>
          <path d="M0 40 20 8l20 32z" opacity="0.9" />
          <circle cx="40" cy="12" r="3" />
        </g>
      );
    case "zigzag":
      return <path d="M0 22 8 10l8 12 8-12 8 12" fill="none" stroke={cor} strokeWidth="4" strokeLinejoin="round" />;
    case "losangos":
      return (
        <g fill="none" stroke={cor} strokeWidth="3">
          <path d="M18 2 34 18 18 34 2 18z" />
          <path d="M18 11 25 18 18 25 11 18z" fill={cor} stroke="none" />
        </g>
      );
    case "pontos":
      return <circle cx="11" cy="11" r="3.5" fill={cor} />;
  }
}

export function Padrao({
  variante,
  cor,
  className = "",
  escala = 1,
}: {
  variante: VariantePadrao;
  cor: string;
  className?: string;
  escala?: number;
}) {
  const id = useId().replace(/:/g, "");
  const t = TAMANHO[variante];
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <defs>
        <pattern id={id} width={t} height={t} patternUnits="userSpaceOnUse" patternTransform={`scale(${escala})`}>
          <Tile variante={variante} cor={cor} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

// Pintura gasta: manchas claras grandes (cor desbotada pelo sol) e um grão fino por cima.
// Fica sobre a cor e os padrões do bloco; não muda o contraste do texto de forma relevante.
export function Gasto({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <defs>
        <filter id={`${id}-m`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.009" numOctaves="3" seed="7" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.96  0 0 0 0 0.9  2.2 0 0 0 -1.05" />
        </filter>
        <filter id={`${id}-g`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="100%" height="100%" filter={`url(#${id}-m)`} opacity="0.1" />
      <rect width="100%" height="100%" filter={`url(#${id}-g)`} opacity="0.22" style={{ mixBlendMode: "multiply" }} />
    </svg>
  );
}

// Faixa de triângulos coloridos, como as bordas de tecido das referências.
// "relative" a põe na frente dos padrões e da textura do bloco (que são absolutos).
export function Faixa({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg aria-hidden className={`relative block h-7 w-full ${className}`}>
      <defs>
        <pattern id={id} width="64" height="28" patternUnits="userSpaceOnUse">
          <rect width="64" height="28" fill="#0d1b22" />
          <path d="M0 28 16 4l16 24z" fill="#de8f05" />
          <path d="M32 28 48 4l16 24z" fill="#094c21" />
          <circle cx="32" cy="10" r="3" fill="#f1d1a4" />
          <circle cx="0" cy="10" r="3" fill="#a12104" />
          <circle cx="64" cy="10" r="3" fill="#a12104" />
        </pattern>
      </defs>
      <rect width="100%" height="28" fill={`url(#${id})`} />
    </svg>
  );
}

// Raios do sol arredondados: servidor e navegador calculam seno/cosseno com diferenças
// na última casa decimal, o que quebraria a hidratação
const r2 = (n: number) => Math.round(n * 100) / 100;
const RAIOS = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  const fim = i % 2 ? 42 : 47;
  return [r2(50 + Math.cos(a) * 30), r2(50 + Math.sin(a) * 30), r2(50 + Math.cos(a) * fim), r2(50 + Math.sin(a) * fim)];
});

// Sol com raios: rabisco de acento
export function Sol({ className = "", cor = "#de8f05" }: { className?: string; cor?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={className}>
      <g stroke={cor} strokeWidth="6" strokeLinecap="round">
        {RAIOS.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
      </g>
      <circle cx="50" cy="50" r="21" fill={cor} />
    </svg>
  );
}

// Traço de pincel para sublinhar
export function Rabisco({ className = "", cor = "#de8f05" }: { className?: string; cor?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 20" preserveAspectRatio="none" className={className}>
      <path d="M4 14c40-8 92-11 192-6" fill="none" stroke={cor} strokeWidth="7" strokeLinecap="round" />
      <path d="M30 18c40-4 80-5 130-2" fill="none" stroke={cor} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}
