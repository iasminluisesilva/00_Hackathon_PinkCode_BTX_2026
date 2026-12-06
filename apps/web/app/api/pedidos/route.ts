import { connection, type NextRequest } from "next/server";
import { resolverAnfitria } from "@/lib/anfitrias";
import { tratar } from "@/lib/api";
import { SELECT_PEDIDO } from "@/lib/conversa";
import { checar, db } from "@/lib/supabase";

// A5: pedidos da anfitriã, do mais novo para o mais antigo
// GET /api/pedidos?anfitria_id=... (ou ?anfitria_codigo=012) [&status=novo]
export async function GET(req: NextRequest) {
  await connection();
  return tratar(async () => {
    const p = req.nextUrl.searchParams;
    const anfitriaId = await resolverAnfitria(p);
    let q = db().from("pedidos").select(SELECT_PEDIDO).eq("anfitria_id", anfitriaId);
    const status = p.get("status");
    if (status) q = q.eq("status", status);
    const pedidos = checar(await q.order("criado_em", { ascending: false }), "listar pedidos");
    return Response.json({ pedidos });
  });
}
