import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cliente do front, com a chave pública (anon). Só lê o que a turista pode ver (RLS):
// vitrine, temas, anfitrias, experiencias publicadas e o chat simulado. Ver database/README.md.
let cliente: SupabaseClient | null = null;

export function supabasePublico(): SupabaseClient {
  cliente ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
  return cliente;
}
