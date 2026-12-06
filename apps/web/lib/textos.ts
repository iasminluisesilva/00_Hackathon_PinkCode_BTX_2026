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
  // Para quem escreve sem código e sem conversa aberta (não sabemos o idioma ainda)
  semPedido: (site: string) =>
    [
      "🇧🇷 Olá! Para falar com uma das mulheres, abra a página dela no site e toque em \"Quero viver essa experiência\".",
      "🇬🇧 Hi! To talk to one of our hosts, open her page on our website and tap \"I want this experience\".",
      "🇪🇸 ¡Hola! Para hablar con una de ellas, abre su página en el sitio y toca \"Quiero vivir esta experiencia\".",
      site,
    ]
      .filter(Boolean)
      .join("\n\n"),
  tipoNaoSuportado:
    "🇧🇷 Por enquanto entendo texto e áudio.\n🇬🇧 For now I understand text and voice messages.\n🇪🇸 Por ahora entiendo texto y audio.",
  anfitriaSemPedido:
    "Não encontrei um pedido aberto para essa mensagem. Para responder uma turista, toque e segure a mensagem do pedido e escolha \"Responder\".",
};
