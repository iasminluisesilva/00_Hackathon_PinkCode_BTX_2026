import "server-only";
import { ErroApi } from "./api";
import { checar, db } from "./supabase";

// ?anfitria_id=... ou ?anfitria_codigo=012 → id da anfitriã
export async function resolverAnfitria(p: URLSearchParams): Promise<string> {
  const id = p.get("anfitria_id");
  if (id) return id;
  const codigo = p.get("anfitria_codigo");
  if (!codigo) throw new ErroApi(400, "Mande anfitria_id ou anfitria_codigo");
  const a = checar(await db().from("anfitrias").select("id").eq("codigo", codigo).maybeSingle(), "anfitriã");
  if (!a) throw new ErroApi(404, "Anfitriã não encontrada");
  return a.id;
}
