import { TAXA_SERVICO } from "./precos";
import type { Acessibilidade, Idioma, ItemVitrine, Onde, Saber } from "./tipos";

// Taxa de quem compra, em texto ("15%"): a mesma de lib/precos.ts
const TAXA = `${Math.round(TAXA_SERVICO * 100)}%`;

// Mesmos nomes de data/categorias.json (o Next não importa arquivos de fora de apps/web)
const SABER: Record<Saber, Record<Idioma, string>> = {
  culinaria: { pt: "Culinária", en: "Food", es: "Cocina" },
  samba: { pt: "Samba de roda", en: "Samba de roda", es: "Samba de roda" },
  capoeira: { pt: "Capoeira", en: "Capoeira", es: "Capoeira" },
  trancas: { pt: "Tranças e turbantes", en: "Braids and head wraps", es: "Trenzas y turbantes" },
  artesanato: { pt: "Artesanato", en: "Crafts", es: "Artesanía" },
  historias: { pt: "Histórias e memória", en: "Stories and memory", es: "Historias y memoria" },
};

const ONDE: Record<Onde, Record<Idioma, string>> = {
  vai_ate_voce: { pt: "Vai até você", en: "Comes to you", es: "Va a ti" },
  no_espaco_dela: { pt: "No espaço dela", en: "At her place", es: "En su espacio" },
};

// Acessibilidade: nome curto (selo do card) e completo (filtro T2, lista da T4, checklist E3)
const ACESS: Record<Acessibilidade, Record<Idioma, [string, string]>> = {
  sem_degraus: {
    pt: ["Sem degraus", "Acesso sem degraus (cadeirante)"],
    en: ["Step-free", "Step-free access (wheelchair)"],
    es: ["Sin escalones", "Acceso sin escalones (silla de ruedas)"],
  },
  banheiro_adaptado: {
    pt: ["Banheiro adaptado", "Banheiro adaptado"],
    en: ["Accessible restroom", "Accessible restroom"],
    es: ["Baño adaptado", "Baño adaptado"],
  },
  surdos: {
    pt: ["Para surdos", "Atendimento para surdos (por texto ou Libras)"],
    en: ["Deaf-friendly", "Deaf-friendly (by text or sign language)"],
    es: ["Para personas sordas", "Atención para personas sordas (por texto o lengua de señas)"],
  },
  audiodescricao: {
    pt: ["Descrição em áudio", "Descrição em áudio (cegos e baixa visão)"],
    en: ["Audio description", "Audio description (blind and low vision)"],
    es: ["Audiodescripción", "Audiodescripción (ciegos y baja visión)"],
  },
  ambiente_calmo: {
    pt: ["Ambiente calmo", "Ambiente calmo e grupo pequeno (autismo, TDAH, sensibilidade a barulho)"],
    en: ["Calm setting", "Calm setting and small group (autism, ADHD, noise sensitivity)"],
    es: ["Ambiente tranquilo", "Ambiente tranquilo y grupo pequeño (autismo, TDAH, sensibilidad al ruido)"],
  },
};

export function nomeAcessibilidade(a: Acessibilidade, lang: Idioma, completo = false): string {
  return ACESS[a]?.[lang]?.[completo ? 1 : 0] ?? a;
}

// Textos fixos do lado da turista (T1, T2). O lado da mulher (A1, A2) é só em português.
export const UI = {
  pt: {
    pularConteudo: "Pular para o conteúdo",
    idioma: "Idioma",
    fonteMaior: "Aumentar o texto",
    fonteNormal: "Voltar o texto ao normal",
    // "Guardiã" não dizia nada para quem vende (feedback de 07/12): o link é para ela ganhar com o que sabe fazer
    souAnfitria: "Sou empreendedora",
    // Fim da página (lista no estilo de app)
    mais: "Mais do Conectaê",
    souInterprete: "Sou intérprete",
    impactoAtalho: "O que já mudou para as mulheres",
    guardiaAtalho: "Ganhe com o que você sabe fazer: pedidos e renda",
    interpreteAtalho: "Vagas para ir junto com uma empreendedora",
    souParceiro: "Tenho hotel, hostel ou Airbnb",
    parceiroAtalho: "Divulgar é grátis e rende 5% das reservas",
    explorar: "Contratar",
    salvas: "Salvas",
    conversas: "Conversas",
    navegacao: "Navegação principal",
    salvar: (titulo: string) => `Salvar ${titulo}`,
    tirarDasSalvas: (titulo: string) => `Tirar ${titulo} das salvas`,
    fechar: "Fechar",
    olho: "Descubra a Bahia por quem faz a Bahia",
    // Home: dizer de cara o que se vende (feedback da mentoria, 07/12): experiências pagas, com elas, para reservar
    tituloAntes: "Reserve experiências com as ",
    tituloDestaque: "mulheres",
    tituloDepois: " de Salvador.",
    fatos: [
      "Ela vai até o seu hotel ou Airbnb, ou recebe no espaço dela",
      "Conversa traduzida: cada uma escreve na sua língua",
      "Sem criar conta. 100% do preço vai para ela",
    ],
    aPartirDe: (preco: string) => `A partir de ${preco} por pessoa`,
    verExperiencias: "Ver experiências e preços",
    comoTitulo: "Como funciona",
    passos: [
      ["Escolha", "Cozinha, samba de roda, capoeira, tranças, artesanato. Veja o preço, a duração e onde acontece, e ouça a história dela."],
      ["Converse e reserve", "Peça aqui no app e combinem o dia, cada uma no seu idioma. A gente traduz texto e áudio."],
      ["Viva a experiência", `Você paga a taxa de ${TAXA} quando ela confirma e o resto direto a ela, no dia.`],
    ] as [string, string][],
    subtitulo:
      "Aula de cozinha baiana, roda de samba, capoeira, tranças e turbantes, com as mulheres negras que guardam esses saberes.",
    porPessoa: "por pessoa",
    exemplo: "Dados de demonstração",
    rodape: "Descubra a Bahia por quem faz a Bahia.",
    voltar: "Voltar para a vitrine",
    historiaDela: "A história dela",
    historiaDelaSub: "Contada por ela, com legenda.",
    semAudio: "A gravação da voz dela ainda não foi enviada. Leia a história abaixo.",
    tocar: "Tocar a história",
    pausar: "Pausar",
    legenda: "Legenda",
    ouvirPagina: "Ouvir esta página",
    pararLeitura: "Parar a leitura",
    aExperiencia: "A experiência",
    duracao: "Duração",
    pessoas: "Pessoas",
    ate: (n: number) => `até ${n}`,
    preco: "Preço",
    onde: "Onde",
    quero: "Quero viver essa experiência",
    queroSubSite: "Você conversa com ela aqui no Conectaê, cada uma no seu idioma.",
    conversaTitulo: "Conversa sem barreira de idioma",
    conversaSub: "Cada uma escreve ou manda áudio na sua língua. A tradução chega na hora.",
    conversaAviso: (nome: string) => `${nome} lê em português e responde por aqui. A resposta chega no seu idioma.`,
    veEm: (nome: string, lingua: string) => `${nome} lê em ${lingua}`,
    turista: "turista",
    anfitria: "anfitriã",
    pedidoNovo: "Pedido novo",
    pedidoAceito: "Pedido aceito",
    pedidoFechado: "Conversa encerrada",
    semConversa: "Não encontramos essa conversa.",
    naoEncontrada: "Não encontramos essa página.",
    erroTitulo: "Não conseguimos carregar agora.",
    erroTexto: "Verifique a sua conexão e tente de novo.",
    tentar: "Tentar de novo",
    chamadaAnfitria: "Você guarda um saber da sua família ou da sua comunidade?",
    chamadaAnfitriaTexto: "Conte a sua história com a sua voz. Nós transformamos em uma experiência paga, em três idiomas.",
    chamadaAnfitriaBotao: "Contar minha história",
    impacto: "Nosso impacto",
    impactoTitulo: "Cada história contada vira renda",
    impactoSub: "O que já mudou para as mulheres que guardam a cultura de Salvador.",
    historiasRegistradas: "histórias registradas na voz delas",
    mulheresAtivas: "mulheres com experiência no ar",
    rendaGerada: "de renda para elas",
    rendaNota: "Soma das experiências já realizadas. Cada encontro entra na conta quando acontece.",
    quemEsta: "Quem já está na vitrine",
    mensagemPedido: (titulo: string, codigo: string) => `Olá! Quero viver: ${titulo} (#${codigo})`,
    // Modo pitch (/pitch): os dois lados da conversa do app, em dois celulares
    pitchTitulo: "Cada uma escreve na sua língua",
    pitchSub: "A conversa acontece no Conectaê: de um lado, a turista; do outro, a anfitriã. O app traduz texto e áudio no meio do caminho.",
    pitchPonte: "Conectaê traduz",
    pitchNova: "Começar conversa nova",
    pitchFrases: "Frases prontas",
    pitchFrasesDica: "Toque numa frase para escrever no celular.",
  },
  en: {
    pularConteudo: "Skip to content",
    idioma: "Language",
    fonteMaior: "Make text bigger",
    fonteNormal: "Reset text size",
    souAnfitria: "I'm a host",
    mais: "More from Conectaê",
    souInterprete: "I'm an interpreter",
    impactoAtalho: "What has changed for the women",
    guardiaAtalho: "Requests and income, in Portuguese",
    interpreteAtalho: "Go along with a host, in Portuguese",
    souParceiro: "I run a hotel, hostel or Airbnb",
    parceiroAtalho: "Free to join, 5% of bookings, in Portuguese",
    explorar: "Book",
    salvas: "Saved",
    conversas: "Chats",
    navegacao: "Main navigation",
    salvar: (titulo: string) => `Save ${titulo}`,
    tirarDasSalvas: (titulo: string) => `Remove ${titulo} from saved`,
    fechar: "Close",
    olho: "Discover Bahia through the people who make Bahia",
    tituloAntes: "Book experiences with the ",
    tituloDestaque: "women",
    tituloDepois: " of Salvador.",
    fatos: [
      "She comes to your hotel or Airbnb, or hosts you at her place",
      "Translated chat: each of you writes in your own language",
      "No account needed. 100% of the price goes to her",
    ],
    aPartirDe: (preco: string) => `From ${preco} per person`,
    verExperiencias: "See experiences and prices",
    comoTitulo: "How it works",
    passos: [
      ["Choose", "Food, samba de roda, capoeira, braids, crafts. See the price, how long it takes and where it happens, and hear her story."],
      ["Chat and book", "Ask right here in the app and agree on the day, each in your own language. We translate texts and voice messages."],
      ["Live it", `You pay the ${TAXA} fee when she confirms, and the rest directly to her on the day.`],
    ] as [string, string][],
    subtitulo:
      "Bahian cooking classes, samba de roda, capoeira, braids and head wraps, with the Black women who keep these traditions alive.",
    porPessoa: "per person",
    exemplo: "Demo data",
    rodape: "Discover Bahia through the people who make Bahia.",
    voltar: "Back to all women",
    historiaDela: "Her story",
    historiaDelaSub: "Told by her, with captions.",
    semAudio: "Her voice recording hasn't been uploaded yet. Read her story below.",
    tocar: "Play her story",
    pausar: "Pause",
    legenda: "Captions",
    ouvirPagina: "Read this page aloud",
    pararLeitura: "Stop reading",
    aExperiencia: "The experience",
    duracao: "Duration",
    pessoas: "Group size",
    ate: (n: number) => `up to ${n}`,
    preco: "Price",
    onde: "Where",
    quero: "I want this experience",
    queroSubSite: "You chat with her right here on Conectaê, each in your own language.",
    conversaTitulo: "A conversation with no language barrier",
    conversaSub: "Each person writes or sends voice notes in their own language. The translation arrives instantly.",
    conversaAviso: (nome: string) => `${nome} reads it in Portuguese and replies here. Her answer arrives in your language.`,
    veEm: (nome: string, lingua: string) => `${nome} reads it in ${lingua}`,
    turista: "traveler",
    anfitria: "host",
    pedidoNovo: "New request",
    pedidoAceito: "Request accepted",
    pedidoFechado: "Conversation closed",
    semConversa: "We couldn't find this conversation.",
    naoEncontrada: "We couldn't find this page.",
    erroTitulo: "We couldn't load this right now.",
    erroTexto: "Check your connection and try again.",
    tentar: "Try again",
    chamadaAnfitria: "Você guarda um saber da sua família ou da sua comunidade?",
    chamadaAnfitriaTexto: "Conte a sua história com a sua voz. Nós transformamos em uma experiência paga, em três idiomas.",
    chamadaAnfitriaBotao: "Contar minha história",
    impacto: "Our impact",
    impactoTitulo: "Every story told becomes income",
    impactoSub: "What has already changed for the women who keep Salvador's culture alive.",
    historiasRegistradas: "stories recorded in their own voices",
    mulheresAtivas: "women with a live experience",
    rendaGerada: "in income for them",
    rendaNota: "Total from experiences that already happened. Each meeting counts once it takes place.",
    quemEsta: "Who's already here",
    mensagemPedido: (titulo: string, codigo: string) => `Hi! I want: ${titulo} (#${codigo})`,
    pitchTitulo: "Everyone writes in their own language",
    pitchSub: "The chat happens on Conectaê: the traveler on one side, the host on the other. The app translates text and voice notes along the way.",
    pitchPonte: "Conectaê translates",
    pitchNova: "Start a new chat",
    pitchFrases: "Ready-made lines",
    pitchFrasesDica: "Tap a line to type it on the phone.",
  },
  es: {
    pularConteudo: "Saltar al contenido",
    idioma: "Idioma",
    fonteMaior: "Agrandar el texto",
    fonteNormal: "Volver el texto al tamaño normal",
    souAnfitria: "Soy anfitriona",
    mais: "Más de Conectaê",
    souInterprete: "Soy intérprete",
    impactoAtalho: "Lo que ya cambió para las mujeres",
    guardiaAtalho: "Pedidos e ingresos, en portugués",
    interpreteAtalho: "Acompaña a una anfitriona, en portugués",
    souParceiro: "Tengo hotel, hostal o Airbnb",
    parceiroAtalho: "Gratis y con 5% de las reservas, en portugués",
    explorar: "Reservar",
    salvas: "Guardadas",
    conversas: "Chats",
    navegacao: "Navegación principal",
    salvar: (titulo: string) => `Guardar ${titulo}`,
    tirarDasSalvas: (titulo: string) => `Quitar ${titulo} de guardadas`,
    fechar: "Cerrar",
    olho: "Descubre Bahía a través de quienes hacen Bahía",
    tituloAntes: "Reserva experiencias con las ",
    tituloDestaque: "mujeres",
    tituloDepois: " de Salvador.",
    fatos: [
      "Va a tu hotel o Airbnb, o te recibe en su espacio",
      "Conversación traducida: cada una escribe en su idioma",
      "Sin crear cuenta. El 100% del precio es para ella",
    ],
    aPartirDe: (preco: string) => `Desde ${preco} por persona`,
    verExperiencias: "Ver experiencias y precios",
    comoTitulo: "Cómo funciona",
    passos: [
      ["Elige", "Cocina, samba de roda, capoeira, trenzas, artesanía. Mira el precio, la duración y dónde es, y escucha su historia."],
      ["Conversa y reserva", "Pide aquí en la app y acuerden el día, cada una en su idioma. Traducimos textos y audios."],
      ["Vive la experiencia", `Pagas la tarifa del ${TAXA} cuando ella confirma y el resto directamente a ella, el día de la experiencia.`],
    ] as [string, string][],
    subtitulo:
      "Clases de cocina bahiana, samba de roda, capoeira, trenzas y turbantes, con las mujeres negras que guardan estos saberes.",
    porPessoa: "por persona",
    exemplo: "Datos de demostración",
    rodape: "Descubre Bahía a través de quienes hacen Bahía.",
    voltar: "Volver a todas",
    historiaDela: "Su historia",
    historiaDelaSub: "Contada por ella, con subtítulos.",
    semAudio: "Todavía no se subió la grabación de su voz. Lee su historia abajo.",
    tocar: "Reproducir su historia",
    pausar: "Pausar",
    legenda: "Subtítulos",
    ouvirPagina: "Escuchar esta página",
    pararLeitura: "Detener la lectura",
    aExperiencia: "La experiencia",
    duracao: "Duración",
    pessoas: "Personas",
    ate: (n: number) => `hasta ${n}`,
    preco: "Precio",
    onde: "Dónde",
    quero: "Quiero vivir esta experiencia",
    queroSubSite: "Conversas con ella aquí en Conectaê, cada una en su idioma.",
    conversaTitulo: "Una conversación sin barrera de idioma",
    conversaSub: "Cada una escribe o manda audios en su idioma. La traducción llega al instante.",
    conversaAviso: (nome: string) => `${nome} lo lee en portugués y responde por aquí. Su respuesta llega en tu idioma.`,
    veEm: (nome: string, lingua: string) => `${nome} lo lee en ${lingua}`,
    turista: "turista",
    anfitria: "anfitriona",
    pedidoNovo: "Pedido nuevo",
    pedidoAceito: "Pedido aceptado",
    pedidoFechado: "Conversación cerrada",
    semConversa: "No encontramos esta conversación.",
    naoEncontrada: "No encontramos esta página.",
    erroTitulo: "No pudimos cargar ahora.",
    erroTexto: "Revisa tu conexión e inténtalo de nuevo.",
    tentar: "Intentar de nuevo",
    chamadaAnfitria: "Você guarda um saber da sua família ou da sua comunidade?",
    chamadaAnfitriaTexto: "Conte a sua história com a sua voz. Nós transformamos em uma experiência paga, em três idiomas.",
    chamadaAnfitriaBotao: "Contar minha história",
    impacto: "Nuestro impacto",
    impactoTitulo: "Cada historia contada se vuelve ingreso",
    impactoSub: "Lo que ya cambió para las mujeres que guardan la cultura de Salvador.",
    historiasRegistradas: "historias grabadas con su propia voz",
    mulheresAtivas: "mujeres con una experiencia activa",
    rendaGerada: "de ingresos para ellas",
    rendaNota: "Suma de las experiencias ya realizadas. Cada encuentro cuenta cuando sucede.",
    quemEsta: "Quiénes ya están aquí",
    mensagemPedido: (titulo: string, codigo: string) => `¡Hola! Quiero vivir: ${titulo} (#${codigo})`,
    pitchTitulo: "Cada una escribe en su idioma",
    pitchSub: "La conversación ocurre en Conectaê: de un lado, la turista; del otro, la anfitriona. La app traduce texto y audios en el camino.",
    pitchPonte: "Conectaê traduce",
    pitchNova: "Empezar una conversación nueva",
    pitchFrases: "Frases listas",
    pitchFrasesDica: "Toca una frase para escribirla en el celular.",
  },
} satisfies Record<Idioma, Record<string, unknown>>;

export type Textos = (typeof UI)["pt"];

export const NOME_IDIOMA: Record<Idioma, string> = { pt: "Português", en: "English", es: "Español" };
export const LOCALE: Record<Idioma, string> = { pt: "pt-BR", en: "en-US", es: "es-ES" };

export function nomeSaber(saber: Saber, lang: Idioma): string {
  return SABER[saber]?.[lang] ?? saber;
}

export function nomeOnde(onde: Onde, lang: Idioma): string {
  return ONDE[onde]?.[lang] ?? onde;
}

type CampoTraduzido = "titulo" | "descricao" | "historia" | "resumo" | "foto_desc";

// Texto no idioma escolhido, com o português como reserva (API.md)
export function campo(item: ItemVitrine, nome: CampoTraduzido, lang: Idioma): string {
  const v = item[`${nome}_${lang}` as keyof ItemVitrine] as string | null;
  const pt = item[`${nome}_pt` as keyof ItemVitrine] as string | null;
  return (v || pt || "").trim();
}

export function formatarPreco(valor: number | null, lang: Idioma): string {
  if (valor == null) return "";
  return new Intl.NumberFormat(LOCALE[lang], {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: valor % 1 === 0 ? 0 : 2,
  }).format(valor);
}

export function formatarDuracao(min: number | null): string {
  if (!min) return "";
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m}`;
}
