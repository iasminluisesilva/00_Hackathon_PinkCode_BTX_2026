import "server-only";
import { ErroApi } from "./api";
import { iaConfigurada, traduzirComIa, traduzirFichaComIa, type Traducao } from "./ia";
import { idiomaSuportado } from "./textos";
import type { Idioma } from "./tipos";

// Tradução: usa o DeepL se DEEPL_API_KEY estiver preenchida; senão (ou se o DeepL falhar) a OpenAI;
// sem nenhuma das duas, repete o português (dá para montar as telas sem chave).
// Plano grátis do DeepL (Developer): crédito único de 1 milhão de caracteres. Docs: https://developers.deepl.com/api-reference/translate

export type { Traducao };

// Português do Brasil, inglês americano e espanhol latino-americano (turistas da América do Sul)
const ALVO: Record<Idioma, string> = { pt: "PT-BR", en: "EN-US", es: "ES-419" };

const CONTEXTO_CHAT =
  "Conversa de WhatsApp entre uma turista e uma mulher de Salvador (Bahia) que oferece uma experiência cultural.";
const CONTEXTO_PAGINA =
  "Página de uma mulher negra de Salvador (Bahia) que oferece uma experiência cultural a turistas. " +
  "A história é contada por ela mesma, em primeira pessoa. Moqueca, vatapá, acarajé, Curuzu e terreiro " +
  "são nomes da cultura afro-baiana.";

export const deeplConfigurado = () => Boolean(process.env.DEEPL_API_KEY);
export const traducaoConfigurada = () => deeplConfigurado() || iaConfigurada();

type Opcoes = { de?: Idioma; contexto?: string; informal?: boolean };

async function deepl(textos: string[], para: Idioma, o: Opcoes = {}) {
  const chave = process.env.DEEPL_API_KEY ?? "";
  // Chave do plano Free termina em ":fx" e usa outro endereço
  const base = chave.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com";
  const r = await fetch(`${base}/v2/translate`, {
    method: "POST",
    headers: { Authorization: `DeepL-Auth-Key ${chave}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      text: textos,
      target_lang: ALVO[para],
      ...(o.de && { source_lang: o.de.toUpperCase() }),
      ...(o.contexto && { context: o.contexto }), // não é traduzido nem cobrado
      ...(o.informal && { formality: "prefer_less" }), // "prefer_": nunca dá erro em idioma sem formalidade
      preserve_formatting: true,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!r.ok) {
    const motivo =
      { 403: "chave inválida", 429: "muitas chamadas seguidas", 456: "acabou a cota do mês" }[r.status] ??
      `erro ${r.status}`;
    const detalhe = (await r.text().catch(() => "")).slice(0, 200);
    throw new Error(`DeepL: ${motivo} ${detalhe}`.trim());
  }
  const { translations } = (await r.json()) as {
    translations: { detected_source_language: string; text: string }[];
  };
  return translations;
}

// Mensagem do chat (WhatsApp ou simulado). "de": idioma de quem escreveu, se já se sabe (a anfitriã fala
// português); sem ele, o idioma é detectado. idioma_original: pt | en | es | outro
export async function traduzir(texto: string, para: Idioma, de?: Idioma): Promise<Traducao> {
  if (deeplConfigurado()) {
    try {
      const [t] = await deepl([texto], para, { de, contexto: CONTEXTO_CHAT, informal: true });
      const idioma = de ?? idiomaSuportado(t.detected_source_language.slice(0, 2).toLowerCase()) ?? "outro";
      // Já estava no idioma de quem recebe: entrega do jeito que foi escrito
      return { idioma_original: idioma, traducao: idioma === para ? texto : t.text };
    } catch (err) {
      console.error(err);
    }
  }
  if (iaConfigurada()) {
    try {
      return await traduzirComIa(texto, para);
    } catch (err) {
      console.error(err);
    }
  }
  // Sem tradução: a mensagem chega mesmo assim, no original
  return { idioma_original: de ?? "outro", traducao: texto };
}

// Campos da página da mulher → inglês e espanhol (fica salvo no banco)
export async function traduzirFicha<K extends string>(
  campos: { [k in K]?: string | null },
): Promise<Record<"en" | "es", Record<K, string | null>>> {
  const preenchidos = Object.fromEntries(
    Object.entries(campos).filter(([, v]) => typeof v === "string" && v.trim()),
  ) as Record<K, string>;
  const chaves = Object.keys(preenchidos) as K[];
  const vazio = Object.fromEntries(Object.keys(campos).map((k) => [k, null])) as Record<K, string | null>;

  if (chaves.length === 0 || !traducaoConfigurada()) {
    return { en: { ...vazio, ...preenchidos }, es: { ...vazio, ...preenchidos } };
  }
  if (deeplConfigurado()) {
    try {
      const textos = chaves.map((k) => preenchidos[k]);
      const [en, es] = await Promise.all(
        (["en", "es"] as const).map((l) => deepl(textos, l, { de: "pt", contexto: CONTEXTO_PAGINA })),
      );
      const montar = (t: { text: string }[]) => ({
        ...vazio,
        ...(Object.fromEntries(chaves.map((k, i) => [k, t[i]?.text ?? null])) as Record<K, string | null>),
      });
      return { en: montar(en), es: montar(es) };
    } catch (err) {
      console.error(err);
      // Melhor avisar do que publicar português no lugar do inglês
      if (!iaConfigurada()) throw new ErroApi(502, "Não deu para traduzir agora. Tente de novo em instantes.");
    }
  }
  const r = await traduzirFichaComIa(preenchidos);
  return {
    en: { ...vazio, ...(r.en as Partial<Record<K, string>>) },
    es: { ...vazio, ...(r.es as Partial<Record<K, string>>) },
  };
}
