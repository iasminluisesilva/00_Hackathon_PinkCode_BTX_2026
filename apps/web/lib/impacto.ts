import "server-only";
import { VITRINE_DEMO } from "./demo";
import { cortadoNoPrerender } from "./prerender";
import { supabasePublico } from "./supabase-publico";

// P1 · Impacto: a view "impacto" do Supabase (database/schema.sql), lida com a chave pública.
// empreendedoras_pct só existe depois de database/migracao_telas.sql e fica null enquanto
// ninguém respondeu à pergunta: null = a tela esconde o número (não inventa).
export type Impacto = {
  historias_registradas: number;
  mulheres_ativas: number;
  renda_gerada: number;
  empreendedoras_pct: number | null;
};

function porcentagem(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : null;
}

export async function lerImpacto(): Promise<Impacto | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    // Sem Supabase: os números da reserva da demo
    return {
      historias_registradas: VITRINE_DEMO.length,
      mulheres_ativas: VITRINE_DEMO.length,
      renda_gerada: 0,
      empreendedoras_pct: null,
    };
  }
  const { data, error } = await supabasePublico().from("impacto").select("*").single();
  if (error || !data) {
    if (!cortadoNoPrerender(error)) console.error("impacto:", error?.message);
    return null;
  }
  return {
    historias_registradas: Number(data.historias_registradas) || 0,
    mulheres_ativas: Number(data.mulheres_ativas) || 0,
    renda_gerada: Number(data.renda_gerada) || 0,
    empreendedoras_pct: porcentagem(data.empreendedoras_pct),
  };
}
