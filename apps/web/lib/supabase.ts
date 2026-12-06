import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ErroApi } from "./api";

// Cliente do servidor, com a service role: ignora o RLS. Nunca importar em componente do front.
let cliente: SupabaseClient | null = null;

export function supabaseConfigurado() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function db(): SupabaseClient {
  if (!supabaseConfigurado()) {
    throw new ErroApi(
      503,
      "Supabase não configurado: preencha NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local",
    );
  }
  cliente ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return cliente;
}

// Lança o erro do Supabase como erro da API
export function checar<T>(r: { data: T; error: { message: string } | null }, contexto: string): T {
  if (r.error) throw new Error(`${contexto}: ${r.error.message}`);
  return r.data;
}

// Igual ao checar, para insert/update com .single(): garante que voltou uma linha
export function checarLinha<T>(r: { data: T; error: { message: string } | null }, contexto: string): NonNullable<T> {
  const dado = checar(r, contexto);
  if (dado === null || dado === undefined) throw new Error(`${contexto}: nenhuma linha retornada`);
  return dado as NonNullable<T>;
}
