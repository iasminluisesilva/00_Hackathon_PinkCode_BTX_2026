import type { ItemVitrine } from "./tipos";

// Reserva da demo: as mesmas mulheres do database/seed.sql (fictícias, exemplo = true).
// Só aparece quando o Supabase não responde, para a vitrine nunca ficar vazia no palco.
const base = {
  foto_url: null,
  foto_desc_en: null,
  foto_desc_es: null,
  historia_audio_url: null,
  local_desc: null,
} satisfies Partial<ItemVitrine>;

export const VITRINE_DEMO: ItemVitrine[] = [
  {
    ...base,
    anfitria_id: "demo-012",
    codigo: "012",
    nome: "Dona Cida",
    bairro: "Curuzu",
    saber: "culinaria",
    foto_desc_pt: "Ilustração de uma mulher negra de 52 anos, de turbante, mexendo uma panela de barro.",
    historia_pt:
      "Aprendi a cozinhar com as mulheres mais velhas do Curuzu, que vendiam quitute na rua para criar os filhos. Moqueca, vatapá, caruru: cada prato tem uma reza e uma história ancestral, que veio da África e passou de mão em mão até chegar em mim. Hoje eu levo esse saber até a sua cozinha.",
    historia_en:
      "I learned to cook from the older women of Curuzu, who sold street food to raise their children. Moqueca, vatapá, caruru: every dish has a prayer and an ancestral story that came from Africa and passed from hand to hand until it reached me. Today I bring this knowledge to your kitchen.",
    historia_es:
      "Aprendí a cocinar con las mujeres mayores del Curuzu, que vendían comida en la calle para criar a sus hijos. Moqueca, vatapá, caruru: cada plato tiene un rezo y una historia ancestral, que vino de África y pasó de mano en mano hasta llegar a mí. Hoy llevo ese saber hasta tu cocina.",
    resumo_pt: "Ensina a moqueca e o vatapá que as cozinheiras do Curuzu passam de geração em geração.",
    resumo_en: "She teaches the moqueca and vatapá that Curuzu's cooks have passed down for generations.",
    resumo_es: "Enseña la moqueca y el vatapá que las cocineras del Curuzu transmiten de generación en generación.",
    experiencia_id: "demo-exp-012",
    onde: "vai_ate_voce",
    titulo_pt: "Aula de moqueca e vatapá, com almoço",
    titulo_en: "Moqueca and vatapá cooking class, with lunch",
    titulo_es: "Clase de moqueca y vatapá, con almuerzo",
    descricao_pt:
      "A Dona Cida leva os ingredientes até o seu Airbnb ou hotel e ensina você a fazer moqueca de peixe, vatapá e caruru. No fim, vocês almoçam juntos o que prepararam, com arroz e farofa de dendê.",
    descricao_en:
      "Dona Cida brings the ingredients to your Airbnb or hotel and teaches you to make fish moqueca, vatapá and caruru. At the end, you all have lunch together with what you cooked, plus rice and dendê farofa.",
    descricao_es:
      "Dona Cida lleva los ingredientes a tu Airbnb u hotel y te enseña a hacer moqueca de pescado, vatapá y caruru. Al final, almuerzan juntos lo que prepararon, con arroz y farofa de dendê.",
    duracao_min: 180,
    preco_pessoa: 120,
    max_pessoas: 10,
    local_desc: "No seu Airbnb ou hotel",
    acessibilidade: ["surdos", "audiodescricao"],
    passos_pt: [
      "Ela chega com os ingredientes e explica cada tempero",
      "Você prepara a moqueca de peixe com ela, passo a passo",
      "Vatapá e caruru, com a história ancestral de cada prato",
      "Almoço servido: moqueca, vatapá, caruru, arroz e farofa",
    ],
    passos_en: [
      "She arrives with the ingredients and explains each spice",
      "You make the fish moqueca with her, step by step",
      "Vatapá and caruru, with the ancestral story of each dish",
      "Lunch is served: moqueca, vatapá, caruru, rice and farofa",
    ],
    passos_es: [
      "Llega con los ingredientes y explica cada condimento",
      "Preparas la moqueca de pescado con ella, paso a paso",
      "Vatapá y caruru, con la historia ancestral de cada plato",
      "Almuerzo servido: moqueca, vatapá, caruru, arroz y farofa",
    ],
  },
  {
    ...base,
    anfitria_id: "demo-021",
    codigo: "021",
    nome: "Mestra Dandara",
    bairro: "Pelourinho",
    saber: "capoeira",
    foto_desc_pt: "Ilustração de uma capoeirista de abadá branco tocando berimbau.",
    historia_pt:
      "Comecei na roda menina, quando quase não tinha mulher jogando. A capoeira é ancestral: foi resistência do nosso povo antes de ser jogo. Hoje ensino as crianças da comunidade e quem chega de fora, do jeito que os mais velhos me ensinaram.",
    historia_en:
      "I joined the roda as a girl, when almost no women played. Capoeira is ancestral: it was our people's resistance before it was a game. Today I teach the children in my community and visitors from outside, the way the elders taught me.",
    historia_es:
      "Entré en la rueda de niña, cuando casi no había mujeres jugando. La capoeira es ancestral: fue resistencia de nuestro pueblo antes de ser juego. Hoy enseño a los niños de la comunidad y a quien viene de fuera, como me enseñaron los mayores.",
    resumo_pt: "Mestra de capoeira há 25 anos, dá aula para iniciantes e para as crianças da comunidade.",
    resumo_en: "A capoeira master for 25 years, she teaches beginners and the children of her community.",
    resumo_es: "Maestra de capoeira desde hace 25 años, da clases a principiantes y a los niños de la comunidad.",
    experiencia_id: "demo-exp-021",
    onde: "no_espaco_dela",
    titulo_pt: "Aula de capoeira: ginga, berimbau e roda",
    titulo_en: "Capoeira class: ginga, berimbau and roda",
    titulo_es: "Clase de capoeira: ginga, berimbau y rueda",
    descricao_pt:
      "Aula de capoeira para iniciantes no espaço da Mestra Dandara, no Pelourinho: você aprende os primeiros movimentos, toca berimbau e pandeiro e entra na roda. Ela empresta os instrumentos.",
    descricao_en:
      "A beginners' capoeira class at Mestra Dandara's space in Pelourinho: you learn the first moves, play the berimbau and pandeiro and join the roda. She lends you the instruments.",
    descricao_es:
      "Clase de capoeira para principiantes en el espacio de Mestra Dandara, en el Pelourinho: aprendes los primeros movimientos, tocas berimbau y pandero y entras en la rueda. Ella presta los instrumentos.",
    duracao_min: 90,
    preco_pessoa: 60,
    max_pessoas: 15,
    local_desc: "Pelourinho",
    lat: -12.9714,
    lng: -38.5101,
    acessibilidade: ["sem_degraus", "banheiro_adaptado", "surdos"],
    passos_pt: [
      "Aquecimento e a história ancestral da capoeira como resistência",
      "Primeiros movimentos: ginga, esquiva e meia-lua",
      "Aula de berimbau, pandeiro e atabaque",
      "Roda final com as crianças da comunidade",
    ],
    passos_en: [
      "Warm-up and the ancestral story of capoeira as resistance",
      "First moves: ginga, dodge and half-moon kick",
      "A lesson on berimbau, pandeiro and atabaque drums",
      "A closing roda with the community's children",
    ],
    passos_es: [
      "Calentamiento y la historia ancestral de la capoeira como resistencia",
      "Primeros movimientos: ginga, esquiva y media luna",
      "Clase de berimbau, pandero y atabaque",
      "Rueda final con los niños de la comunidad",
    ],
  },
  {
    ...base,
    anfitria_id: "demo-030",
    codigo: "030",
    nome: "Neide",
    bairro: "Liberdade",
    saber: "trancas",
    foto_desc_pt: "Ilustração de uma mulher trançando o cabelo de uma menina.",
    historia_pt:
      "Trança é mapa, é história, é cuidado. Na Liberdade, as mulheres trançam umas às outras na porta de casa desde muito antes de mim, e eu aprendi olhando. Cada desenho tem um nome e um significado que vem dos nossos ancestrais.",
    historia_en:
      "A braid is a map, a story, an act of care. In Liberdade, women have braided each other's hair at their front doors since long before me, and I learned by watching. Every pattern has a name and a meaning that comes from our ancestors.",
    historia_es:
      "La trenza es mapa, es historia, es cuidado. En la Liberdade, las mujeres se trenzan unas a otras en la puerta de casa desde mucho antes que yo, y aprendí mirando. Cada diseño tiene un nombre y un significado que viene de nuestros ancestros.",
    resumo_pt: "Trançadeira da Liberdade, faz tranças nagô e ensina o significado ancestral de cada desenho.",
    resumo_en: "A braider from Liberdade, she does cornrows and teaches the ancestral meaning of each pattern.",
    resumo_es: "Trenzadora de la Liberdade, hace trenzas nagô y enseña el significado ancestral de cada diseño.",
    experiencia_id: "demo-exp-030",
    onde: "no_espaco_dela",
    titulo_pt: "Tranças nagô no seu cabelo e aula de turbante",
    titulo_en: "Cornrows in your hair and a head wrap lesson",
    titulo_es: "Trenzas nagô en tu cabello y clase de turbante",
    descricao_pt:
      "A Neide faz tranças nagô no seu cabelo, no desenho que você escolher, e ensina a amarrar um turbante. Você sai com o cabelo trançado e leva o tecido do turbante.",
    descricao_en:
      "Neide braids your hair in cornrows, in the pattern you choose, and teaches you to tie a head wrap. You leave with your hair braided and take the head wrap fabric with you.",
    descricao_es:
      "Neide te hace trenzas nagô en el diseño que elijas y te enseña a atar un turbante. Sales con el cabello trenzado y te llevas la tela del turbante.",
    duracao_min: 120,
    preco_pessoa: 80,
    max_pessoas: 3,
    local_desc: "Liberdade",
    lat: -12.9455,
    lng: -38.4985,
    acessibilidade: ["sem_degraus", "ambiente_calmo"],
    passos_pt: [
      "Você escolhe o desenho e ouve o significado ancestral dele",
      "A Neide faz as tranças nagô enquanto conta histórias do bairro",
      "Ela ensina a amarrar um turbante, e o tecido fica com você",
    ],
    passos_en: [
      "You choose a pattern and hear its ancestral meaning",
      "Neide braids your cornrows while telling stories of the neighborhood",
      "She teaches you to tie a head wrap, and the fabric is yours to keep",
    ],
    passos_es: [
      "Eliges el diseño y escuchas su significado ancestral",
      "Neide te hace las trenzas nagô mientras cuenta historias del barrio",
      "Te enseña a atar un turbante, y la tela es tuya",
    ],
  },
];

// Os perfis do seed.sql são os mesmos da demo (mesmos códigos). Enquanto o banco não tiver as
// colunas novas (database/migracao_telas.sql), completa acessibilidade, passos e lugar com a demo.
const CAMPOS_NOVOS = ["lat", "lng", "acessibilidade", "passos_pt", "passos_en", "passos_es"] as const;

export function completarComDemo(item: ItemVitrine): ItemVitrine {
  const demo = VITRINE_DEMO.find((d) => d.codigo === item.codigo);
  if (!demo) return { ...item, acessibilidade: item.acessibilidade ?? [] };
  const completo = { ...item };
  for (const c of CAMPOS_NOVOS) {
    const atual = completo[c];
    const vazio = atual == null || (Array.isArray(atual) && atual.length === 0);
    if (vazio && demo[c] != null) (completo as Record<string, unknown>)[c] = demo[c];
  }
  return completo;
}

// Traduções já conhecidas dos textos de exemplo. Sem a IA ligada, a prévia da A2 usa estas
// para a sugestão de exemplo (Dona Cida) aparecer em inglês e espanhol de verdade.
const EXTRAS_EXEMPLO: Record<string, Record<"en" | "es", string>> = {
  "Ela leva os ingredientes até o seu Airbnb ou hotel e ensina você a fazer moqueca de peixe, vatapá e caruru. No fim, vocês almoçam juntos o que prepararam, com arroz e farofa de dendê.": {
    en: "She brings the ingredients to your Airbnb or hotel and teaches you to make fish moqueca, vatapá and caruru. At the end, you all have lunch together with what you cooked, plus rice and dendê farofa.",
    es: "Ella lleva los ingredientes a tu Airbnb u hotel y te enseña a hacer moqueca de pescado, vatapá y caruru. Al final, almuerzan juntos lo que prepararon, con arroz y farofa de dendê.",
  },
};

const CAMPOS_TRADUZIDOS = ["resumo", "historia", "titulo", "descricao"] as const;

export function traducaoDeExemplo(texto: string | null | undefined, lang: "en" | "es"): string | null {
  const alvo = texto?.trim();
  if (!alvo) return null;
  if (EXTRAS_EXEMPLO[alvo]) return EXTRAS_EXEMPLO[alvo][lang];
  for (const item of VITRINE_DEMO) {
    for (const c of CAMPOS_TRADUZIDOS) {
      if ((item[`${c}_pt` as keyof ItemVitrine] as string | null)?.trim() === alvo) {
        return (item[`${c}_${lang}` as keyof ItemVitrine] as string | null) ?? null;
      }
    }
  }
  return null;
}
