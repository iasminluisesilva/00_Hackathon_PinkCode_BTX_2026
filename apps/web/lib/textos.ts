import type { Idioma } from "./tipos";

// Mensagens fixas do bot, sem IA (rápidas e previsíveis)
export function idiomaSuportado(i?: string | null): Idioma | null {
  return i === "pt" || i === "en" || i === "es" ? i : null;
}

export const NOME_IDIOMA_PT: Record<string, string> = {
  pt: "português",
  en: "inglês",
  es: "espanhol",
  outro: "outro idioma",
};

export const TEXTOS = {
  pedidoEnviado: {
    pt: (anfitria: string) =>
      `✅ Sua mensagem foi enviada para ${anfitria}. A resposta dela chega aqui, já traduzida.`,
    en: (anfitria: string) =>
      `✅ Your message was sent to ${anfitria}. Her reply will arrive here, translated into English.`,
    es: (anfitria: string) =>
      `✅ Tu mensaje fue enviado a ${anfitria}. Su respuesta llegará aquí, traducida al español.`,
  },
  pedidoAceito: {
    pt: (anfitria: string, titulo: string) =>
      `🎉 ${anfitria} aceitou seu pedido: "${titulo}". Combinem aqui o dia e o local.`,
    en: (anfitria: string, titulo: string) =>
      `🎉 ${anfitria} accepted your request: "${titulo}". Agree on the day and place here.`,
    es: (anfitria: string, titulo: string) =>
      `🎉 ${anfitria} aceptó tu pedido: "${titulo}". Acuerden aquí el día y el lugar.`,
  },
  pedidoRecusado: {
    pt: (anfitria: string, titulo: string) =>
      `${anfitria} não poderá atender o pedido "${titulo}" desta vez. Veja outras experiências no site.`,
    en: (anfitria: string, titulo: string) =>
      `${anfitria} can't take the request "${titulo}" this time. See other experiences on the website.`,
    es: (anfitria: string, titulo: string) =>
      `${anfitria} no podrá atender el pedido "${titulo}" esta vez. Mira otras experiencias en el sitio.`,
  },
  // Para quem escreve sem código e sem conversa aberta (não sabemos o idioma ainda)
  semPedido: (site: string) =>
    [
      "🇧🇷 Olá! Para falar com uma anfitriã, abra a experiência no site e toque em \"Quero essa experiência\".",
      "🇬🇧 Hi! To talk to a host, open the experience on our website and tap \"I want this experience\".",
      "🇪🇸 ¡Hola! Para hablar con una anfitriona, abre la experiencia en el sitio y toca \"Quiero esta experiencia\".",
      site,
    ]
      .filter(Boolean)
      .join("\n\n"),
  tipoNaoSuportado:
    "🇧🇷 Por enquanto entendo texto e áudio.\n🇬🇧 For now I understand text and voice messages.\n🇪🇸 Por ahora entiendo texto y audio.",
  anfitriaSemPedido:
    "Não encontrei um pedido aberto para essa mensagem. Para responder uma turista, toque e segure a mensagem do pedido e escolha \"Responder\".",
};
