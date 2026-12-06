import { connection } from "next/server";
import { ErroApi, lerJson, tratar } from "@/lib/api";
import { carregarConversa, mudarStatus } from "@/lib/conversa";

export const maxDuration = 60;

// A5: abrir o pedido com a conversa já traduzida
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  return tratar(async () => Response.json(await carregarConversa((await params).id)));
}

// A5: Aceitar / Recusar. Corpo: { status: "aceito" | "recusado" | "realizado" | "cancelado" }
// A turista recebe o aviso no idioma dela.
const PERMITIDOS = ["aceito", "recusado", "realizado", "cancelado"] as const;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return tratar(async () => {
    const { status } = await lerJson<{ status: (typeof PERMITIDOS)[number] }>(req);
    if (!PERMITIDOS.includes(status)) throw new ErroApi(400, `status deve ser: ${PERMITIDOS.join(", ")}`);
    return Response.json(await mudarStatus((await params).id, status));
  });
}
