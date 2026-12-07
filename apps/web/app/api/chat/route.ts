import { randomUUID } from "node:crypto";
import { connection, type NextRequest } from "next/server";
import { ErroApi, exigir, lerJson, tratar } from "@/lib/api";
import { carregarConversa, pedidoAbertoDaTurista, processarMensagem, type Papel } from "@/lib/conversa";
import { parceiroPorSlug } from "@/lib/parceiros";
import { idiomaInterprete } from "@/lib/precos";

export const maxDuration = 60;

// Chat do app: desde 07/12 é aqui que a conversa acontece (turista em /conversa, anfitriã no painel).
// Nada sai para o WhatsApp.
//
// GET  /api/chat?pedido_id=...   → { pedido, mensagens }
// GET  /api/chat?turista=demo-sofia → conversa aberta dessa turista simulada (a do seed abre a T3 com conteúdo)
// POST /api/chat                 JSON ou FormData:
//   turista começando:  { papel: "turista", codigo: "012", nome?: "Sofía", texto: "¡Hola! ..." }
//                       + do pedido rápido (T5), opcionais: pessoas: 4, data_desejada: "2026-12-12",
//                         necessidades: "uso cadeira de rodas", interprete: "en" | "es" | "libras",
//                         parceiro: "hostel-ladeira" (link ?p= do QR, lib/parceiros.ts)
//   continuando:        { papel: "turista" | "anfitria", pedido_id, texto }
//   áudio:              FormData com "audio" (Blob) + os mesmos campos

export async function GET(req: NextRequest) {
  await connection();
  return tratar(async () => {
    const p = req.nextUrl.searchParams;
    const turista = p.get("turista");
    // Só ids do simulado ("demo-..."): telefone de verdade nunca entra por aqui
    if (!p.get("pedido_id") && turista?.startsWith("demo-")) {
      const pedido = await pedidoAbertoDaTurista(turista);
      if (!pedido) throw new ErroApi(404, "Nenhuma conversa aberta para essa turista");
      return Response.json(await carregarConversa(pedido.id));
    }
    const id = exigir(p.get("pedido_id"), "Mande pedido_id (ou turista=demo-...)");
    return Response.json(await carregarConversa(id));
  });
}

// T5: campos opcionais do pedido rápido. Valor estranho é ignorado (não derruba a mensagem).
function pessoasValidas(v: unknown): number | undefined {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 999 ? n : undefined;
}

function dataValida(v: unknown): string | undefined {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return undefined;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v ? v : undefined;
}

function textoCurto(v: unknown, max = 500): string | undefined {
  return typeof v === "string" ? v.trim().slice(0, max) || undefined : undefined;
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
    if (!campos.pedido_id && papel === "anfitria") {
      throw new ErroApi(400, "A anfitriã responde dentro de um pedido: mande pedido_id");
    }
    // Turista do simulado ganha um id "demo-..." (nunca um telefone): assim nada vai para o WhatsApp
    const de = campos.pedido_id ? undefined : `demo-${randomUUID().slice(0, 8)}`;

    const saida = await processarMensagem({
      papel,
      de,
      pedidoId: campos.pedido_id,
      nome: campos.nome,
      texto: campos.texto,
      codigo: campos.codigo,
      audio,
      pessoas: pessoasValidas(campos.pessoas),
      dataDesejada: dataValida(campos.data_desejada),
      necessidades: textoCurto(campos.necessidades),
      interprete: idiomaInterprete(campos.interprete) ?? undefined,
      parceiro: parceiroPorSlug(campos.parceiro)?.slug,
    });
    if (saida.status !== "ok") return Response.json(saida, { status: 422 });
    return Response.json(saida);
  });
}
