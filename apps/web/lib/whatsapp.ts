import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { variantesTelefone } from "./telefone";

// WhatsApp Cloud API (Meta). Desligado desde 07/12 (a conversa é só no app): sem WHATSAPP_TOKEN,
// whatsappConfigurado() dá false e nada é enviado.
const graph = () => `https://graph.facebook.com/${process.env.GRAPH_VERSION || "v23.0"}`;
const auth = () => ({ Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` });

export const whatsappConfigurado = () =>
  Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);

// Envia texto e devolve o id da mensagem (wamid), que vai em mensagens.wa_id_enviada.
// Tenta o número com e sem o 9º dígito antes de desistir.
export async function enviarTexto(para: string, texto: string): Promise<string> {
  let erro = "";
  for (const numero of variantesTelefone(para)) {
    const r = await fetch(`${graph()}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: { ...auth(), "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: numero,
        type: "text",
        text: { body: texto.slice(0, 4096), preview_url: false },
      }),
    });
    const j = await r.json().catch(() => ({}));
    const id = j?.messages?.[0]?.id;
    if (r.ok && id) return id;
    erro = j?.error?.message ?? `HTTP ${r.status}`;
  }
  throw new Error(`WhatsApp não entregou para ${para}: ${erro}`);
}

// Baixa um áudio recebido: id da mídia → URL temporária → arquivo (precisa do token nos dois passos)
export async function baixarMidia(mediaId: string): Promise<Blob> {
  const meta = await fetch(`${graph()}/${mediaId}`, { headers: auth() });
  if (!meta.ok) throw new Error(`Mídia ${mediaId} não encontrada (HTTP ${meta.status})`);
  const { url, mime_type } = (await meta.json()) as { url: string; mime_type?: string };
  const arquivo = await fetch(url, { headers: auth() });
  if (!arquivo.ok) throw new Error(`Falha ao baixar a mídia ${mediaId} (HTTP ${arquivo.status})`);
  const bytes = await arquivo.arrayBuffer();
  return new Blob([bytes], { type: mime_type ?? "audio/ogg" });
}

// Confere a assinatura X-Hub-Signature-256 quando WHATSAPP_APP_SECRET está preenchido
export function assinaturaValida(corpo: string, assinatura: string | null): boolean {
  const segredo = process.env.WHATSAPP_APP_SECRET;
  if (!segredo) return true;
  if (!assinatura?.startsWith("sha256=")) return false;
  const esperado = createHmac("sha256", segredo).update(corpo).digest("hex");
  const a = Buffer.from(assinatura.slice(7));
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}
