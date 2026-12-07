import type { Idioma } from "@/lib/tipos";

// Textos de cada tela do chat, no idioma de quem está olhando para ela.
// Usados pela conversa simulada (/conversa) e pelo modo pitch (/pitch).

export const LINGUA: Record<Idioma, Record<string, string>> = {
  pt: { pt: "português", en: "inglês", es: "espanhol" },
  en: { pt: "Portuguese", en: "English", es: "Spanish" },
  es: { pt: "portugués", en: "inglés", es: "español" },
};

export const CHAT = {
  pt: {
    fala: (l: string) => `fala ${l}`,
    rotulo: (nome: string) => `Mensagem para ${nome}`,
    placeholder: "Escreva em português",
    enviar: "Enviar",
    gravar: "Gravar áudio",
    pararEnviar: "Parar e enviar o áudio",
    gravando: "Gravando",
    verOriginal: "Ver original",
    esconderOriginal: "Esconder original",
    traduzidoDe: (l: string) => `Traduzido do ${l}`,
    traduzido: "Traduzido",
    voz: "Mensagem de voz, transcrita",
    enviando: "Enviando e traduzindo...",
    falhou: "Não foi enviada.",
    tentar: "Tentar de novo",
    apagar: "Apagar",
    microfone: "Não deu para usar o microfone. Escreva a mensagem.",
    vazioTurista: (nome: string) =>
      `Escreva para ${nome} em português. Ela recebe no idioma dela.`,
    vazioAnfitria:
      "Quando a turista escrever, a mensagem chega aqui em português.",
    esperando: "Espere a turista mandar a primeira mensagem.",
    seuNome: "Seu nome (opcional)",
    // Modo pitch (celular com cara de WhatsApp)
    hoje: "Hoje",
    lida: "Lida",
    aviso: "O Conectaê traduz esta conversa. Escreva ou mande áudio em português.",
  },
  en: {
    fala: (l: string) => `speaks ${l}`,
    rotulo: (nome: string) => `Message to ${nome}`,
    placeholder: "Write in English",
    enviar: "Send",
    gravar: "Record a voice note",
    pararEnviar: "Stop and send the voice note",
    gravando: "Recording",
    verOriginal: "See original",
    esconderOriginal: "Hide original",
    traduzidoDe: (l: string) => `Translated from ${l}`,
    traduzido: "Translated",
    voz: "Voice note, transcribed",
    enviando: "Sending and translating...",
    falhou: "Not sent.",
    tentar: "Try again",
    apagar: "Delete",
    microfone: "We couldn't use the microphone. Please type your message.",
    vazioTurista: (nome: string) =>
      `Write to ${nome} in English. She reads it in Portuguese.`,
    vazioAnfitria:
      "When the traveler writes, the message arrives here in Portuguese.",
    esperando: "Wait for the traveler to send the first message.",
    seuNome: "Your name (optional)",
    hoje: "Today",
    lida: "Read",
    aviso: "Conectaê translates this chat. Write or send voice notes in English.",
  },
  es: {
    fala: (l: string) => `habla ${l}`,
    rotulo: (nome: string) => `Mensaje para ${nome}`,
    placeholder: "Escribe en español",
    enviar: "Enviar",
    gravar: "Grabar audio",
    pararEnviar: "Parar y enviar el audio",
    gravando: "Grabando",
    verOriginal: "Ver original",
    esconderOriginal: "Ocultar original",
    traduzidoDe: (l: string) => `Traducido del ${l}`,
    traduzido: "Traducido",
    voz: "Mensaje de voz, transcrito",
    enviando: "Enviando y traduciendo...",
    falhou: "No se envió.",
    tentar: "Intentar de nuevo",
    apagar: "Borrar",
    microfone: "No pudimos usar el micrófono. Escribe tu mensaje.",
    vazioTurista: (nome: string) =>
      `Escríbele a ${nome} en español. Ella lo lee en portugués.`,
    vazioAnfitria:
      "Cuando la turista escriba, el mensaje llega aquí en portugués.",
    esperando: "Espera a que la turista mande el primer mensaje.",
    seuNome: "Tu nombre (opcional)",
    hoje: "Hoy",
    lida: "Leído",
    aviso: "Conectaê traduce esta conversación. Escribe o manda audios en español.",
  },
} satisfies Record<Idioma, Record<string, unknown>>;

export type TextosChat = (typeof CHAT)["pt"];
