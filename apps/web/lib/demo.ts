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
      "Aprendi a cozinhar com minha avó, que vendia quitute na rua para criar os filhos. Moqueca, vatapá, caruru: cada prato tem uma reza e uma história. Nunca vendi, mas tudo que eu sei veio dela.",
    historia_en:
      "I learned to cook from my grandmother, who sold street snacks to raise her children. Moqueca, vatapá, caruru: every dish has a prayer and a story. I never sold food, but everything I know came from her.",
    historia_es:
      "Aprendí a cocinar con mi abuela, que vendía bocadillos en la calle para criar a sus hijos. Moqueca, vatapá, caruru: cada plato tiene un rezo y una historia. Nunca vendí, pero todo lo que sé vino de ella.",
    resumo_pt: "Aprendeu a cozinhar com a avó, que criou os filhos vendendo quitute.",
    resumo_en: "Learned to cook from her grandmother, who raised her children selling street food.",
    resumo_es: "Aprendió a cocinar con su abuela, que crió a sus hijos vendiendo comida en la calle.",
    experiencia_id: "demo-exp-012",
    onde: "vai_ate_voce",
    titulo_pt: "Cozinha de avó: moqueca e vatapá",
    titulo_en: "Grandma's kitchen: moqueca and vatapá",
    titulo_es: "Cocina de abuela: moqueca y vatapá",
    descricao_pt: "A Dona Cida vai até o seu Airbnb ou hotel, cozinha com você e conta a história de cada prato.",
    descricao_en: "Dona Cida comes to your Airbnb or hotel, cooks with you and tells the story of each dish.",
    descricao_es: "Dona Cida va a tu Airbnb u hotel, cocina contigo y cuenta la historia de cada plato.",
    duracao_min: 180,
    preco_pessoa: 120,
    max_pessoas: 10,
    local_desc: "No seu Airbnb ou hotel",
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
      "Comecei na roda menina, quando quase não tinha mulher jogando. Hoje ensino as crianças da comunidade e conto para elas que a capoeira foi resistência antes de ser jogo.",
    historia_en:
      "I joined the roda as a girl, when almost no women played. Today I teach the children in my community and tell them that capoeira was resistance before it was a game.",
    historia_es:
      "Entré en la rueda de niña, cuando casi no había mujeres jugando. Hoy enseño a los niños de la comunidad y les cuento que la capoeira fue resistencia antes de ser juego.",
    resumo_pt: "Capoeirista há 25 anos, ensina que a capoeira foi resistência antes de ser jogo.",
    resumo_en: "A capoeirista for 25 years, she teaches that capoeira was resistance before it was a game.",
    resumo_es: "Capoeirista desde hace 25 años, enseña que la capoeira fue resistencia antes de ser juego.",
    experiencia_id: "demo-exp-021",
    onde: "no_espaco_dela",
    titulo_pt: "Roda de capoeira com mestra",
    titulo_en: "Capoeira circle with a master",
    titulo_es: "Rueda de capoeira con maestra",
    descricao_pt: "Primeiros passos, música e a história da capoeira como resistência.",
    descricao_en: "First moves, music and the history of capoeira as resistance.",
    descricao_es: "Primeros pasos, música y la historia de la capoeira como resistencia.",
    duracao_min: 90,
    preco_pessoa: 60,
    max_pessoas: 15,
    local_desc: "Pelourinho",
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
      "Trança é mapa, é história, é cuidado. Minha mãe trançava as vizinhas na porta de casa e eu ficava olhando. Cada desenho tem um nome e um significado.",
    historia_en:
      "A braid is a map, a story, an act of care. My mother braided the neighbors' hair at our front door while I watched. Every pattern has a name and a meaning.",
    historia_es:
      "La trenza es mapa, es historia, es cuidado. Mi madre trenzaba a las vecinas en la puerta de casa y yo la miraba. Cada diseño tiene un nombre y un significado.",
    resumo_pt: "Trançadeira desde criança, conta o significado de cada desenho.",
    resumo_en: "A braider since childhood, she shares the meaning of every pattern.",
    resumo_es: "Trenzadora desde niña, cuenta el significado de cada diseño.",
    experiencia_id: "demo-exp-030",
    onde: "no_espaco_dela",
    titulo_pt: "Tranças e suas histórias",
    titulo_en: "Braids and their stories",
    titulo_es: "Trenzas y sus historias",
    descricao_pt: "Aprenda o nome e o significado de cada trança enquanto a Neide trança o seu cabelo.",
    descricao_en: "Learn the name and meaning of each braid while Neide braids your hair.",
    descricao_es: "Aprende el nombre y el significado de cada trenza mientras Neide te trenza el cabello.",
    duracao_min: 120,
    preco_pessoa: 80,
    max_pessoas: 3,
    local_desc: "Liberdade",
  },
];

// Traduções já conhecidas dos textos de exemplo. Sem a IA ligada, a prévia da A2 usa estas
// para a sugestão de exemplo (Dona Cida) aparecer em inglês e espanhol de verdade.
const EXTRAS_EXEMPLO: Record<string, Record<"en" | "es", string>> = {
  "Ela vai até o seu Airbnb ou hotel, cozinha com você e conta a história de cada prato.": {
    en: "She comes to your Airbnb or hotel, cooks with you and tells the story of each dish.",
    es: "Ella va a tu Airbnb u hotel, cocina contigo y cuenta la historia de cada plato.",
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
