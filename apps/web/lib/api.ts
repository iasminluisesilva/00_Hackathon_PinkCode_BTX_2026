// Respostas de erro padronizadas para as rotas de API: { erro: "mensagem" }
export class ErroApi extends Error {
  constructor(
    public status: number,
    mensagem: string,
  ) {
    super(mensagem);
  }
}

export async function tratar(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ErroApi) return Response.json({ erro: e.message }, { status: e.status });
    console.error(e);
    const mensagem = e instanceof Error ? e.message : "Erro inesperado";
    return Response.json({ erro: mensagem }, { status: 500 });
  }
}

export async function lerJson<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new ErroApi(400, "O corpo da requisição precisa ser JSON");
  }
}

export function exigir<T>(valor: T | null | undefined, mensagem: string): T {
  if (valor === null || valor === undefined || valor === "") throw new ErroApi(400, mensagem);
  return valor;
}
