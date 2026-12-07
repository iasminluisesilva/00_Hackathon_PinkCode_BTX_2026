import "server-only";
import { VITRINE_DEMO } from "./demo";
import { supabasePublico } from "./supabase-publico";

// P1 · Impacto: a view "impacto" do Supabase (database/schema.sql), lida com a chave pública
export type Impacto = { historias_registradas: number; mulheres_ativas: number; renda_gerada: number };

export async function lerImpacto(): Promise<Impacto | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    // Sem Supabase: os números da reserva da demo
    return { historias_registradas: VITRINE_DEMO.length, mulheres_ativas: VITRINE_DEMO.length, renda_gerada: 0 };
  }
  const { data, error } = await supabasePublico().from("impacto").select("*").single();
  if (error || !data) {
    console.error("impacto:", error?.message);
    return null;
  }
  return {
    historias_registradas: Number(data.historias_registradas) || 0,
    mulheres_ativas: Number(data.mulheres_ativas) || 0,
    renda_gerada: Number(data.renda_gerada) || 0,
  };
}
