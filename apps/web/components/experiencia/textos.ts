import { LOCALE } from "@/lib/i18n";
import type { IdiomaInterprete } from "@/lib/precos";
import type { Idioma, ItemVitrine, Saber } from "@/lib/tipos";

// Textos da frente "Experiência": T4 Experiência, T5 Pedido rápido, T6 Conversas e T7 Salvas,
// no idioma da turista. Os textos comuns (porPessoa, quero, fechar...) continuam em lib/i18n.ts (UI).
const pt = {
  // T4 · Experiência
  voltar: "Voltar",
  compartilhar: "Compartilhar",
  linkCopiado: "Link copiado",
  naoCopiou: "Não deu para copiar o link",
  atePessoas: (n: number) => (n === 1 ? "até 1 pessoa" : `até ${n} pessoas`),
  conheca: (nome: string) => `Conheça ${nome}`,
  guardia: "Empreendedora",
  verTranscricao: "Ver transcrição completa",
  esconderTranscricao: "Esconder transcrição",
  vaiViver: "O que você vai viver",
  onde: "Onde",
  combina: "o endereço exato ela combina com você na conversa",
  vaiAteVoce: "Ela vai até você",
  vaiAteVoceTexto: "Hotel, hostel ou Airbnb em Salvador.",
  mapa: "Mapa",
  acessibilidade: "Acessibilidade",
  semAcessibilidade: "Ainda não informou recursos de acessibilidade.",
  outraAdaptacao: "Fale com ela se precisar de outra adaptação.",
  idiomas: "Idiomas",
  idiomasTexto: "Ela fala português. As mensagens com ela são traduzidas aqui no app. Para o encontro, você pode reservar uma intérprete.",
  bomSaber: "Bom saber",
  oQueLevar: "O que levar",
  levar: {
    culinaria: "Venha com fome. Se tiver alergia ou restrição alimentar, avise antes.",
    samba: "Roupa leve e sapato confortável. Na roda, muita gente dança descalça.",
    capoeira: "Roupa confortável para se mexer e uma garrafa de água.",
    trancas: "Cabelo lavado e desembaraçado. Se quiser, fotos de penteados de que você gosta.",
    artesanato: "Roupa que possa sujar. O material ela leva.",
    historias: "Só a sua curiosidade. Se quiser, um caderno para anotar.",
  } as Record<Saber, string>,
  remarcar: "Remarcar ou cancelar",
  remarcarTexto: "Para remarcar ou cancelar, combine com ela pela conversa.",
  precoCombinar: "Preço a combinar com ela",

  // T5 · Pedido rápido
  pedidoTitulo: "Seu pedido",
  seuNome: "Seu nome",
  nomeFalta: "Escreva o seu nome.",
  data: "Data que você prefere",
  opcional: "opcional",
  dataPassada: "Escolha uma data a partir de hoje.",
  dataDica: "Ela confirma a data com você na conversa.",
  quantas: "Quantas pessoas",
  menos: "Uma pessoa a menos",
  mais: "Uma pessoa a mais",
  pessoas: (n: number) => (n === 1 ? "1 pessoa" : `${n} pessoas`),
  maximo: (n: number) => (n === 1 ? "Ela recebe só 1 pessoa." : `Ela recebe até ${n} pessoas.`),
  totalEstimado: "Total estimado",
  necessidades: "Alguma necessidade de acessibilidade?",
  necessidadesDica: "Por exemplo: uso cadeira de rodas, sou surda, preciso de pausas.",
  previa: "A mensagem vai assim:",
  continuarAqui: "Continuar para a conversa",

  // R2 · Quer uma intérprete no encontro? · R3 · Valor (RESERVA_E_INTERPRETES.md)
  conversar: "Quer uma intérprete no encontro?",
  porApp: "Sem intérprete",
  porAppTexto: "Vocês combinam tudo pelas mensagens, que o app traduz. No encontro, ela fala português.",
  gratis: "Grátis",
  interpreteDe: { en: "Intérprete de inglês", es: "Intérprete de espanhol", libras: "Intérprete de Libras" } as Record<IdiomaInterprete, string>,
  interpreteTexto: "Uma intérprete da comunidade vai com vocês.",
  aviso48h: "Intérprete precisa de 48h de antecedência. Se ninguém estiver disponível, a gente te avisa antes e você não paga a taxa.",
  dataInterprete: (d: string) => `Com intérprete, escolha uma data a partir de ${d}.`,
  comInterprete: { en: "com intérprete de inglês", es: "com intérprete de espanhol", libras: "com intérprete de Libras" } as Record<IdiomaInterprete, string>,
  valor: "Valor",
  linhaExperiencia: (preco: string, pessoas: string) => `Experiência (${preco} × ${pessoas})`,
  linhaInterprete: (rotulo: string, horas: number) => `${rotulo} (${horas}h)`,
  taxa: (pct: string) => `Taxa de serviço (${pct})`,
  total: "Total",
  quemRecebe: (nome: string, dela: string, interprete?: string) =>
    interprete
      ? `${nome} recebe ${dela} e a intérprete, ${interprete}: 100% do preço de cada uma.`
      : `${nome} recebe ${dela}: 100% do preço dela.`,
  // A taxa é o sinal da reserva (docs/PARCEIROS.md): paga ao confirmar; a guardiã e a intérprete, no dia
  sinal: (nome: string, taxa: string, comInterprete: boolean) =>
    `Você não paga nada agora. Quando ${nome} confirmar, você paga só a taxa (${taxa}), que garante a reserva. O resto você paga direto ${comInterprete ? "a elas" : "a ela"}, no dia.`,
  parceiroRecebe: (valor: string, parceiro: string) =>
    `${valor} desta taxa vão para quem indicou o Conectaê: ${parceiro}. Você não paga nada a mais.`,

  // T6 · Conversas
  conversasSub: "Suas conversas com as empreendedoras ficam guardadas neste aparelho.",
  conversasVazio: "Quando você falar com uma empreendedora, a conversa aparece aqui.",
  exemplo: "Exemplo",

  // T7 · Salvas
  salvasSub: "Ficam guardadas neste aparelho, sem precisar de login.",
  salvasVazio: "Toque no ♡ de uma experiência para guardar aqui.",
  explorarExperiencias: "Explorar experiências",
};

export type TextosExperiencia = typeof pt;

export const TEXTOS: Record<Idioma, TextosExperiencia> = {
  pt,
  en: {
    voltar: "Back",
    compartilhar: "Share",
    linkCopiado: "Link copied",
    naoCopiou: "Couldn't copy the link",
    atePessoas: (n: number) => (n === 1 ? "up to 1 person" : `up to ${n} people`),
    conheca: (nome: string) => `Meet ${nome}`,
    guardia: "Your host",
    verTranscricao: "See full transcript",
    esconderTranscricao: "Hide transcript",
    vaiViver: "What you'll do",
    onde: "Where",
    combina: "you'll arrange the exact address with her in the chat",
    vaiAteVoce: "She comes to you",
    vaiAteVoceTexto: "Your hotel, hostel or Airbnb in Salvador.",
    mapa: "Map",
    acessibilidade: "Accessibility",
    semAcessibilidade: "She hasn't listed any accessibility features yet.",
    outraAdaptacao: "Talk to her if you need another accommodation.",
    idiomas: "Languages",
    idiomasTexto: "She speaks Portuguese. Your messages with her are translated here in the app. For the meeting itself, you can book an interpreter.",
    bomSaber: "Good to know",
    oQueLevar: "What to bring",
    levar: {
      culinaria: "Come hungry. If you have allergies or dietary restrictions, let her know ahead of time.",
      samba: "Light clothes and comfortable shoes. In the roda, many people dance barefoot.",
      capoeira: "Comfortable clothes you can move in and a bottle of water.",
      trancas: "Clean, detangled hair. If you like, photos of styles you love.",
      artesanato: "Clothes that can get dirty. She brings the materials.",
      historias: "Just your curiosity. A notebook, if you'd like to take notes.",
    },
    remarcar: "Rescheduling or canceling",
    remarcarTexto: "To reschedule or cancel, arrange it with her in the chat.",
    precoCombinar: "Price to be arranged with her",

    pedidoTitulo: "Your request",
    seuNome: "Your name",
    nomeFalta: "Please write your name.",
    data: "Preferred date",
    opcional: "optional",
    dataPassada: "Choose a date from today onward.",
    dataDica: "She'll confirm the date with you in the chat.",
    quantas: "How many people",
    menos: "One person fewer",
    mais: "One more person",
    pessoas: (n: number) => (n === 1 ? "1 person" : `${n} people`),
    maximo: (n: number) => (n === 1 ? "She hosts only 1 person." : `She hosts up to ${n} people.`),
    totalEstimado: "Estimated total",
    necessidades: "Any accessibility needs?",
    necessidadesDica: "For example: I use a wheelchair, I'm deaf, I need breaks.",
    previa: "Your message will read:",
    continuarAqui: "Continue to the chat",

    conversar: "Do you want an interpreter at the meeting?",
    porApp: "No interpreter",
    porAppTexto: "You arrange everything through messages the app translates. At the meeting, she speaks Portuguese.",
    gratis: "Free",
    interpreteDe: { en: "English interpreter", es: "Spanish interpreter", libras: "Libras interpreter (Brazilian Sign Language)" },
    interpreteTexto: "A local interpreter from the community goes with you.",
    aviso48h: "Interpreters need 48 hours' notice. If no one is available, we'll let you know beforehand and you won't pay the fee.",
    dataInterprete: (d: string) => `With an interpreter, choose a date from ${d} on.`,
    comInterprete: { en: "with an English interpreter", es: "with a Spanish interpreter", libras: "with a Libras interpreter" },
    valor: "Price",
    linhaExperiencia: (preco: string, pessoas: string) => `Experience (${preco} × ${pessoas})`,
    linhaInterprete: (rotulo: string, horas: number) => `${rotulo} (${horas}h)`,
    taxa: (pct: string) => `Service fee (${pct})`,
    total: "Total",
    quemRecebe: (nome: string, dela: string, interprete?: string) =>
      interprete
        ? `${nome} receives ${dela} and the interpreter, ${interprete}: 100% of each one's price.`
        : `${nome} receives ${dela}: 100% of her price.`,
    sinal: (nome: string, taxa: string, comInterprete: boolean) =>
      `You pay nothing now. Once ${nome} confirms, you pay only the fee (${taxa}) to secure your booking. The rest you pay directly to ${comInterprete ? "them" : "her"} on the day.`,
    parceiroRecebe: (valor: string, parceiro: string) =>
      `${valor} of this fee goes to the place that recommended Conectaê: ${parceiro}. You pay nothing extra.`,

    conversasSub: "Your chats with the hosts are kept on this device.",
    conversasVazio: "When you message a host, the chat will show up here.",
    exemplo: "Example",

    salvasSub: "Kept on this device, no login needed.",
    salvasVazio: "Tap the ♡ on an experience to keep it here.",
    explorarExperiencias: "Explore experiences",
  },
  es: {
    voltar: "Volver",
    compartilhar: "Compartir",
    linkCopiado: "Enlace copiado",
    naoCopiou: "No se pudo copiar el enlace",
    atePessoas: (n: number) => (n === 1 ? "hasta 1 persona" : `hasta ${n} personas`),
    conheca: (nome: string) => `Conoce a ${nome}`,
    guardia: "Tu anfitriona",
    verTranscricao: "Ver transcripción completa",
    esconderTranscricao: "Ocultar transcripción",
    vaiViver: "Lo que vas a vivir",
    onde: "Dónde",
    combina: "la dirección exacta la acuerdas con ella en la conversación",
    vaiAteVoce: "Ella va hasta ti",
    vaiAteVoceTexto: "Hotel, hostal o Airbnb en Salvador.",
    mapa: "Mapa",
    acessibilidade: "Accesibilidad",
    semAcessibilidade: "Todavía no informó recursos de accesibilidad.",
    outraAdaptacao: "Habla con ella si necesitas otra adaptación.",
    idiomas: "Idiomas",
    idiomasTexto: "Ella habla portugués. Los mensajes con ella se traducen aquí en la app. Para el encuentro, puedes reservar una intérprete.",
    bomSaber: "Bueno saber",
    oQueLevar: "Qué llevar",
    levar: {
      culinaria: "Ven con hambre. Si tienes alergias o restricciones alimentarias, avísale antes.",
      samba: "Ropa ligera y zapatos cómodos. En la rueda, mucha gente baila descalza.",
      capoeira: "Ropa cómoda para moverte y una botella de agua.",
      trancas: "Cabello lavado y desenredado. Si quieres, fotos de peinados que te gusten.",
      artesanato: "Ropa que se pueda ensuciar. Ella lleva los materiales.",
      historias: "Solo tu curiosidad. Si quieres, un cuaderno para tomar notas.",
    },
    remarcar: "Cambiar la fecha o cancelar",
    remarcarTexto: "Para cambiar la fecha o cancelar, acuérdalo con ella en la conversación.",
    precoCombinar: "Precio a convenir con ella",

    pedidoTitulo: "Tu pedido",
    seuNome: "Tu nombre",
    nomeFalta: "Escribe tu nombre.",
    data: "Fecha que prefieres",
    opcional: "opcional",
    dataPassada: "Elige una fecha a partir de hoy.",
    dataDica: "Ella confirma la fecha contigo en la conversación.",
    quantas: "Cuántas personas",
    menos: "Una persona menos",
    mais: "Una persona más",
    pessoas: (n: number) => (n === 1 ? "1 persona" : `${n} personas`),
    maximo: (n: number) => (n === 1 ? "Recibe solo 1 persona." : `Recibe hasta ${n} personas.`),
    totalEstimado: "Total estimado",
    necessidades: "¿Alguna necesidad de accesibilidad?",
    necessidadesDica: "Por ejemplo: uso silla de ruedas, soy sorda, necesito pausas.",
    previa: "Tu mensaje quedará así:",
    continuarAqui: "Continuar a la conversación",

    conversar: "¿Quieres una intérprete en el encuentro?",
    porApp: "Sin intérprete",
    porAppTexto: "Coordinan todo por mensajes que la app traduce. En el encuentro, ella habla portugués.",
    gratis: "Gratis",
    interpreteDe: { en: "Intérprete de inglés", es: "Intérprete de español", libras: "Intérprete de Libras (lengua de señas brasileña)" },
    interpreteTexto: "Una intérprete de la comunidad va con ustedes.",
    aviso48h: "La intérprete necesita 48 horas de anticipación. Si nadie está disponible, te avisamos antes y no pagas la tarifa.",
    dataInterprete: (d: string) => `Con intérprete, elige una fecha a partir del ${d}.`,
    comInterprete: { en: "con intérprete de inglés", es: "con intérprete de español", libras: "con intérprete de Libras" },
    valor: "Precio",
    linhaExperiencia: (preco: string, pessoas: string) => `Experiencia (${preco} × ${pessoas})`,
    linhaInterprete: (rotulo: string, horas: number) => `${rotulo} (${horas} h)`,
    taxa: (pct: string) => `Tarifa de servicio (${pct})`,
    total: "Total",
    quemRecebe: (nome: string, dela: string, interprete?: string) =>
      interprete
        ? `${nome} recibe ${dela} y la intérprete, ${interprete}: el 100% del precio de cada una.`
        : `${nome} recibe ${dela}: el 100% de su precio.`,
    sinal: (nome: string, taxa: string, comInterprete: boolean) =>
      `No pagas nada ahora. Cuando ${nome} confirme, pagas solo la tarifa (${taxa}), que asegura la reserva. El resto se lo pagas directamente ${comInterprete ? "a ellas" : "a ella"}, el día de la experiencia.`,
    parceiroRecebe: (valor: string, parceiro: string) =>
      `${valor} de esta tarifa va para quien recomendó Conectaê: ${parceiro}. No pagas nada más.`,

    conversasSub: "Tus conversaciones con las anfitrionas se guardan en este dispositivo.",
    conversasVazio: "Cuando le escribas a una anfitriona, la conversación aparecerá aquí.",
    exemplo: "Ejemplo",

    salvasSub: "Se guardan en este dispositivo, sin iniciar sesión.",
    salvasVazio: "Toca el ♡ de una experiencia para guardarla aquí.",
    explorarExperiencias: "Explorar experiencias",
  },
};

type CampoTraduzido = "titulo" | "descricao" | "historia" | "resumo";

// Idioma em que o texto realmente está: se faltar a tradução, campo() cai no português
export function idiomaDoCampo(item: ItemVitrine, nome: CampoTraduzido, lang: Idioma): string {
  return item[`${nome}_${lang}` as keyof ItemVitrine] ? LOCALE[lang] : "pt-BR";
}

// "O que você vai viver" (T4): passos no idioma dela, com o português como reserva
export function passosDe(item: ItemVitrine, lang: Idioma): { passos: string[]; lang: string } {
  const traduzidos = lang === "pt" ? null : item[`passos_${lang}`];
  if (traduzidos?.length) return { passos: traduzidos, lang: LOCALE[lang] };
  return { passos: item.passos_pt ?? [], lang: "pt-BR" };
}

// Quando foi a última mensagem (T6): "há 5 minutos", "ontem", "12 de dez."
export function quando(iso: string, lang: Idioma): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const s = (d.getTime() - Date.now()) / 1000;
  const abs = Math.abs(s);
  const rtf = new Intl.RelativeTimeFormat(LOCALE[lang], { numeric: "auto" });
  if (abs < 60) return rtf.format(0, "second");
  if (abs < 3600) return rtf.format(Math.round(s / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(s / 3600), "hour");
  if (abs < 7 * 86400) return rtf.format(Math.round(s / 86400), "day");
  return new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "short" }).format(d);
}
