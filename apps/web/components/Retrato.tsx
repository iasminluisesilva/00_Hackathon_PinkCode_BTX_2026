import { BookOpen, ChefHat, Drum, Gem, Music, Sparkles, type LucideIcon } from "lucide-react";
import type { Saber } from "@/lib/tipos";
import { Padrao, type VariantePadrao } from "./Padroes";

// Sem foto (regra do time: nunca foto de pessoa real sem autorização), cada mulher ganha
// uma ilustração chapada no estilo das referências: cor e padrão do saber, turbante,
// black power ou tranças, brincos de argola.
export const ICONE_SABER: Record<Saber, LucideIcon> = {
  culinaria: ChefHat,
  samba: Music,
  capoeira: Drum,
  trancas: Sparkles,
  artesanato: Gem,
  historias: BookOpen,
};

type Cabelo = "turbante" | "black" | "trancas";

type Estilo = {
  fundo: string;
  padrao: VariantePadrao;
  padraoCor: string;
  halo: string;
  roupa: string;
  detalhe: string;
  cabelo: Cabelo;
  turbante?: string;
  pintasTurbante?: string;
};

const ESTILO: Record<Saber, Estilo> = {
  culinaria: { fundo: "#de8f05", padrao: "pintas", padraoCor: "#c27a04", halo: "#f1d1a4", roupa: "#a12104", detalhe: "#f1d1a4", cabelo: "turbante", turbante: "#094c21", pintasTurbante: "#de8f05" },
  samba: { fundo: "#a12104", padrao: "losangos", padraoCor: "#8a1c03", halo: "#de8f05", roupa: "#fff4e0", detalhe: "#a12104", cabelo: "turbante", turbante: "#de8f05", pintasTurbante: "#a12104" },
  capoeira: { fundo: "#094c21", padrao: "zigzag", padraoCor: "#0c5a28", halo: "#de8f05", roupa: "#fff4e0", detalhe: "#094c21", cabelo: "black" },
  trancas: { fundo: "#0d1b22", padrao: "pontos", padraoCor: "#24343c", halo: "#a12104", roupa: "#de8f05", detalhe: "#0d1b22", cabelo: "trancas" },
  artesanato: { fundo: "#f8d9cc", padrao: "triangulos", padraoCor: "#efc2b0", halo: "#de8f05", roupa: "#094c21", detalhe: "#f1d1a4", cabelo: "turbante", turbante: "#a12104", pintasTurbante: "#f1d1a4" },
  historias: { fundo: "#fbe3b0", padrao: "pontos", padraoCor: "#f0cd85", halo: "#a12104", roupa: "#0d1b22", detalhe: "#de8f05", cabelo: "turbante", turbante: "#fff4e0", pintasTurbante: "#a12104" },
};

const PELES = ["#5a2f1b", "#6e3b22", "#3f2015", "#7d4a2b"];
const CABELO = "#1a0f0a";

function tomDePele(nome: string) {
  let h = 0;
  for (const c of nome) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PELES[h % PELES.length];
}

function Figura({ e, pele }: { e: Estilo; pele: string }) {
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-[94%] w-full" aria-hidden>
      <circle cx="100" cy="96" r="62" fill={e.halo} />

      {/* cabelo atrás da cabeça */}
      {e.cabelo === "black" && <circle cx="100" cy="80" r="47" fill={CABELO} />}

      {/* ombros, decote e estampa */}
      <path d="M22 200c4-40 38-54 78-54s74 14 78 54z" fill={e.roupa} />
      <path d="M84 147q16 29 32 0z" fill={pele} />
      <path d="M40 188l12-10 12 10 12-10 12 10 12-10 12 10 12-10 12 10 12-10 12 10" fill="none" stroke={e.detalhe} strokeWidth="4" strokeLinejoin="round" />

      {/* pescoço e rosto */}
      <path d="M88 116v32q12 8 24 0v-32z" fill={pele} />
      <ellipse cx="100" cy="96" rx="27" ry="32" fill={pele} />

      {/* brincos de argola */}
      <circle cx="73" cy="110" r="7" fill="none" stroke="#de8f05" strokeWidth="3" />
      <circle cx="127" cy="110" r="7" fill="none" stroke="#de8f05" strokeWidth="3" />

      {e.cabelo === "turbante" && (
        <g>
          <path d="M71 92c-5-34 3-70 33-74 30-4 38 32 25 74-7-12-17-18-29-18s-22 6-29 18z" fill={e.turbante} />
          <ellipse cx="121" cy="24" rx="15" ry="10" transform="rotate(-24 121 24)" fill={e.turbante} />
          <path d="M74 84c12-12 40-12 52 0" fill="none" stroke="#0d1b22" strokeWidth="2.5" opacity="0.35" />
          <path d="M84 40c10-6 24-6 34 2" fill="none" stroke="#0d1b22" strokeWidth="2.5" opacity="0.35" />
          <g fill={e.pintasTurbante}>
            <circle cx="90" cy="56" r="4" />
            <circle cx="108" cy="48" r="4" />
            <circle cx="118" cy="66" r="4" />
            <circle cx="98" cy="32" r="3.5" />
          </g>
        </g>
      )}

      {e.cabelo === "black" && <path d="M73 92c-1-24 13-34 27-34s28 10 27 34c-7-14-47-14-54 0z" fill={CABELO} />}

      {e.cabelo === "trancas" && (
        <g fill={CABELO}>
          <path d="M70 98c-4-36 14-44 30-44s34 8 30 44c-4-18-16-28-30-28s-26 10-30 28z" />
          {[66, 76, 124, 134].map((x) =>
            Array.from({ length: 7 }, (_, i) => (
              <ellipse key={`${x}-${i}`} cx={x + (x < 100 ? -i * 0.8 : i * 0.8)} cy={104 + i * 11} rx="5" ry="7" />
            )),
          )}
          {[66, 76, 124, 134].map((x) => (
            <circle key={`conta-${x}`} cx={x + (x < 100 ? -5 : 5)} cy="182" r="4" fill="#de8f05" />
          ))}
          <path d="M100 56v14" stroke="#3a2418" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

type Props = {
  nome: string;
  saber: Saber;
  fotoUrl?: string | null;
  alt: string;
  className?: string;
  tamanho?: "card" | "grande";
  decorativo?: boolean;
  semIcone?: boolean;
};

export function Retrato({ nome, saber, fotoUrl, alt, className = "", tamanho = "card", decorativo, semIcone }: Props) {
  if (fotoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- URL do Storage, domínio muda por projeto
      <img src={fotoUrl} alt={decorativo ? "" : alt} className={`h-full w-full object-cover ${className}`} />
    );
  }
  const e = ESTILO[saber] ?? ESTILO.historias;
  const Icone = ICONE_SABER[saber] ?? BookOpen;
  return (
    <div
      {...(decorativo ? { "aria-hidden": true } : { role: "img", "aria-label": alt })}
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={{ background: e.fundo }}
    >
      <Padrao variante={e.padrao} cor={e.padraoCor} escala={tamanho === "grande" ? 1.4 : 1} />
      <Figura e={e} pele={tomDePele(nome)} />
      {!semIcone && (
        <span
          aria-hidden
          className={`absolute grid place-items-center rounded-full bg-creme text-tinta ${
            tamanho === "grande" ? "right-5 top-5 size-14" : "right-3 top-3 size-11"
          }`}
        >
          <Icone className={tamanho === "grande" ? "size-7" : "size-5"} strokeWidth={2} />
        </span>
      )}
    </div>
  );
}
