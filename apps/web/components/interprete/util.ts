import { NOME_IDIOMA_INTERPRETE, type IdiomaInterprete } from "@/lib/precos";

// Ajudantes das telas da intérprete (I0 a I4): servem no servidor e no navegador.

// Na demo não tem login: o perfil escolhido na entrada fica no aparelho e vai na URL (?interprete=<id>)
export const CHAVE_INTERPRETE = "interprete";
export const ID_VALIDO = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const CLASSE_MAIN = "mx-auto flex w-full max-w-4xl flex-1 flex-col gap-10 px-4 pb-28 pt-6 sm:px-6 sm:pt-10 lg:pb-16";

// Link de uma tela dela, levando o id junto
export function rota(caminho: string, id: string | null | undefined): string {
  return id ? `${caminho}?interprete=${encodeURIComponent(id)}` : caminho;
}

// ["en", "es"] → "Inglês e espanhol" (ou "inglês e espanhol" no meio da frase; Libras sempre maiúscula)
export function idiomasTexto(idiomas: IdiomaInterprete[], inicio = true): string {
  const nomes = idiomas.map((i) => NOME_IDIOMA_INTERPRETE[i]);
  const frase = nomes.length > 1 ? `${nomes.slice(0, -1).join(", ")} e ${nomes.at(-1)}` : (nomes[0] ?? "");
  return inicio ? frase.charAt(0).toUpperCase() + frase.slice(1) : frase;
}

// "2026-12-12" → "sábado, 12 de dezembro" (sem fuso: a data é do calendário)
export function dataLonga(iso: string | null): string | null {
  if (!iso) return null;
  const [a, m, d] = iso.split("-").map(Number);
  if (!a || !m || !d) return null;
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(a, m - 1, d)),
  );
}

// "no sábado, 12 de dezembro" · "na segunda-feira, 14 de dezembro" · "na data combinada"
export function quandoTexto(iso: string | null): string {
  const d = dataLonga(iso);
  if (!d) return "na data combinada";
  return `${d.startsWith("sábado") || d.startsWith("domingo") ? "no" : "na"} ${d}`;
}

export const maiuscula = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

// 90 → "1h30" · 120 → "2h"
export function duracaoTexto(min: number | null): string | null {
  if (!min) return null;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? (m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`) : `${m} min`;
}
