import { randomUUID } from "node:crypto";
import { connection, type NextRequest } from "next/server";
import { ErroApi, exigir, lerJson, tratar } from "@/lib/api";
import { carregarConversa, pedidoPorId, processarMensagem, type Papel } from "@/lib/conversa";
import type { Canal } from "@/lib/tipos";

export const maxDuration = 60;

// Plano B (T5) e resposta pelo app (A5), com a mesma lógica do WhatsApp.
//
// GET  /api/chat?pedido_id=...   → { pedido, mensagens }
// POST /api/chat                 JSON ou FormData:
//   turista começando:  { papel: "turista", texto: "Hola! ...", codigo: "101", nome?: "Sofía" }
//   continuando:        { papel: "turista" | "anfitria", pedido_id, texto }
//   áudio:              FormData com "audio" (Blob) + os mesmos campos
// Pedido simulado não sai para o WhatsApp. Pedido real (canal whatsapp) respondido pela A5 sai.

export async function GET(req: NextRequest) {
  await connection();
  return tratar(async () => {
    const id = exigir(req.nextUrl.searchParams.get("pedido_id"), "Mande pedido_id");
    return Response.json(await carregarConversa(id));
  });
}

export async function POST(req: Request) {
  return tratar(async () => {
    let campos: Record<string, string | undefined>;
    let audio: { arquivo: Blob; nomeArquivo: string } | undefined;

    if ((req.headers.get("content-type") ?? "").includes("multipart/form-data")) {
      const form = await req.formData();
      campos = {};
      for (const [k, v] of form.entries()) if (typeof v === "string") campos[k] = v;
      const a = form.get("audio");
      if (a instanceof Blob && a.size > 0) {
        audio = { arquivo: a, nomeArquivo: a instanceof File && a.name ? a.name : "audio.webm" };
      }
    } else {
      campos = await lerJson(req);
    }

    const papel = campos.papel as Papel;
    if (papel !== "turista" && papel !== "anfitria") throw new ErroApi(400, "papel deve ser 'turista' ou 'anfitria'");

    let canal: Canal = "simulado";
    let de = campos.de;
    if (campos.pedido_id) {
      const pedido = await pedidoPorId(campos.pedido_id);
      if (!pedido) throw new ErroApi(404, "Pedido não encontrado");
      canal = pedido.canal;
    } else {
      if (papel === "anfitria") throw new ErroApi(400, "A anfitriã responde dentro de um pedido: mande pedido_id");
      de ??= `demo-${randomUUID().slice(0, 8)}`;
    }

    const saida = await processarMensagem({
      canal,
      papel,
      de,
      pedidoId: campos.pedido_id,
      nome: campos.nome,
      texto: campos.texto,
      codigo: campos.codigo,
      audio,
    });
    if (saida.status !== "ok") return Response.json(saida, { status: 422 });
    return Response.json({ ...saida, de });
  });
}
