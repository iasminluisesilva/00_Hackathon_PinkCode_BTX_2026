import { LOCALE, UI } from "@/lib/i18n";
import type { IdiomaInterprete } from "@/lib/precos";
import type { Idioma } from "@/lib/tipos";
import { TEXTOS } from "./textos";

export function linkWhatsapp(numero: string, mensagem: string) {
  return `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(mensagem)}`;
}

// Hoje (ou daqui a `dias` dias) no fuso do aparelho, no formato do <input type="date"> (YYYY-MM-DD)
export function hojeISO(dias = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// "2026-12-12" → "Dec 12" · "12 de dez." · "12 dic" (com o ano só se não for o ano atual)
export function formatarData(iso: string, lang: Idioma): string {
  const [a, m, d] = iso.split("-").map(Number);
  if (!a || !m || !d) return iso;
  const data = new Date(a, m - 1, d);
  return new Intl.DateTimeFormat(LOCALE[lang], {
    day: "numeric",
    month: "short",
    ...(a !== new Date().getFullYear() && { year: "numeric" }),
  }).format(data);
}

// T5: mensagem pronta no idioma da turista. O código (#012) e "4 people" o servidor reconhece.
//   Hi! I want: Grandma's kitchen (#012) · 4 people · Dec 12 · wheelchair user
export function montarMensagem(p: {
  lang: Idioma;
  titulo: string;
  codigo: string;
  pessoas: number;
  data?: string;
  necessidades?: string;
  interprete?: IdiomaInterprete | null;
}): string {
  const partes = [UI[p.lang].mensagemWhats(p.titulo, p.codigo), TEXTOS[p.lang].pessoas(p.pessoas)];
  if (p.data) partes.push(formatarData(p.data, p.lang));
  if (p.interprete) partes.push(TEXTOS[p.lang].comInterprete[p.interprete]);
  const necessidades = p.necessidades?.replace(/\s+/g, " ").trim();
  if (necessidades) partes.push(necessidades);
  return partes.join(" · ");
}
