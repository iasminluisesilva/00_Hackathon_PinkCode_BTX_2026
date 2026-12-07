// Cache Components: quando o Next pré-renderiza uma página (no build, ao revalidar ou no prefetch da
// Vercel), ele corta no fim o que é dinâmico (io(), fetch sem cache). Esse corte chega aos nossos
// try/catch como erro, mas não é falha: a página de verdade é montada depois, no pedido.
// Sem isto, cada corte aparecia como "Error" nos logs da Vercel.
const CORTE = "rejects when the prerender is complete";

export function cortadoNoPrerender(e: unknown): boolean {
  if (!e || typeof e !== "object") return false;
  if ((e as { digest?: unknown }).digest === "HANGING_PROMISE_REJECTION") return true;
  // O Supabase transforma o fetch cortado num erro com a mesma mensagem (às vezes embrulhada pelo checar)
  const msg = (e as { message?: unknown }).message;
  return typeof msg === "string" && msg.includes(CORTE);
}

// No começo de um catch: devolve o corte para o React tratar, como pede a documentação do Next.
export function relancarCorte(e: unknown): void {
  if (cortadoNoPrerender(e)) throw e;
}
