import { after, connection, type NextRequest } from "next/server";
import { processarMensagem } from "@/lib/conversa";
import { TEXTOS } from "@/lib/textos";
import { assinaturaValida, enviarTexto, whatsappConfigurado } from "@/lib/whatsapp";

export const maxDuration = 60;

// Webhook do WhatsApp (Meta). Desligado desde 07/12: a conversa acontece só no app (/api/chat).
// Fica guardado caso um dia volte; sem as chaves WHATSAPP_* ele não faz nada.

// Verificação do webhook pela Meta
export async function GET(req: NextRequest) {
  await connection();
  const p = req.nextUrl.searchParams;
  const token = process.env.WHATSAPP_VERIFY_TOKEN;
  if (token && p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === token) {
    return new Response(p.get("hub.challenge") ?? "");
  }
  return new Response("forbidden", { status: 403 });
}

type MensagemMeta = {
  id: string;
  from: string;
  type: string;
  text?: { body: string };
  audio?: { id: string; mime_type?: string };
  button?: { text: string };
  interactive?: { button_reply?: { title: string }; list_reply?: { title: string } };
  context?: { id: string };
};

// Mensagens recebidas: responde 200 na hora (senão a Meta reenvia) e processa depois, com after()
export async function POST(req: Request) {
  const bruto = await req.text();
  if (!assinaturaValida(bruto, req.headers.get("x-hub-signature-256"))) {
    return new Response("assinatura inválida", { status: 401 });
  }
  let corpo: { entry?: { changes?: { value?: { messages?: MensagemMeta[]; contacts?: { wa_id: string; profile?: { name?: string } }[] } }[] }[] };
  try {
    corpo = JSON.parse(bruto);
  } catch {
    return new Response("ok");
  }

  for (const entrada of corpo.entry ?? []) {
    for (const mudanca of entrada.changes ?? []) {
      const valor = mudanca.value;
      for (const msg of valor?.messages ?? []) {
        const nome = valor?.contacts?.find((c) => c.wa_id === msg.from)?.profile?.name;
        after(() => tratarMensagem(msg, nome));
      }
      // valor.statuses (entregue, lida...) é ignorado
    }
  }
  return new Response("ok");
}

async function tratarMensagem(msg: MensagemMeta, nome?: string) {
  try {
    const base = { de: msg.from, nome, waId: msg.id, contextId: msg.context?.id };
    const texto = msg.text?.body ?? msg.button?.text ?? msg.interactive?.button_reply?.title ?? msg.interactive?.list_reply?.title;

    if (texto) {
      const r = await processarMensagem({ ...base, texto });
      console.log("whatsapp texto:", r.status, "motivo" in r ? r.motivo : r.pedido.id);
    } else if (msg.type === "audio" && msg.audio?.id) {
      const r = await processarMensagem({ ...base, audio: { mediaId: msg.audio.id, nomeArquivo: "audio.ogg" } });
      console.log("whatsapp áudio:", r.status, "motivo" in r ? r.motivo : r.pedido.id);
    } else if (msg.type !== "reaction" && whatsappConfigurado()) {
      await enviarTexto(msg.from, TEXTOS.tipoNaoSuportado);
    }
  } catch (e) {
    console.error("webhook do WhatsApp:", e);
  }
}
