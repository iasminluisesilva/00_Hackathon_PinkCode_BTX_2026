import "server-only";
import { cache } from "react";
import { VITRINE_DEMO, completarComDemo } from "./demo";
import { cortadoNoPrerender } from "./prerender";
import { supabasePublico } from "./supabase-publico";
import type { ItemVitrine } from "./tipos";

// Leitura da vitrine (T1, T2) com a chave pública. Sem cache: o que ela publica na A2
// aparece na hora. Se o Supabase não estiver configurado ou falhar, usa a reserva da demo.
export type Origem = "supabase" | "demo";

function configurado() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

// cache(): a home lê a vitrine duas vezes (preço do topo e lista) e o Supabase recebe uma consulta só
export const listarVitrine = cache(async (): Promise<{ itens: ItemVitrine[]; origem: Origem }> => {
  if (!configurado()) return { itens: VITRINE_DEMO, origem: "demo" };
  const { data, error } = await supabasePublico().from("vitrine").select("*").order("nome");
  if (error) {
    if (!cortadoNoPrerender(error)) console.error("vitrine:", error.message);
    return { itens: VITRINE_DEMO, origem: "demo" };
  }
  return { itens: ((data ?? []) as ItemVitrine[]).map(completarComDemo), origem: "supabase" };
});

export async function buscarAnfitria(codigo: string): Promise<ItemVitrine | null> {
  if (!configurado()) return VITRINE_DEMO.find((i) => i.codigo === codigo) ?? null;
  const { data, error } = await supabasePublico()
    .from("vitrine")
    .select("*")
    .eq("codigo", codigo)
    .limit(1)
    .maybeSingle();
  if (error) {
    if (!cortadoNoPrerender(error)) console.error("vitrine:", error.message);
    return VITRINE_DEMO.find((i) => i.codigo === codigo) ?? null;
  }
  return data ? completarComDemo(data as ItemVitrine) : null;
}
