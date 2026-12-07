import type { Idioma } from "@/lib/tipos";

// Textos da frente Explorar (T1 lista, T2 filtros, T3 mapa) nos três idiomas da turista.
// Os nomes de saber, onde e acessibilidade vêm de lib/i18n (nomeSaber, nomeOnde, nomeAcessibilidade).
export const TEXTOS = {
  pt: {
    // T1 · lista
    titulo: "Experiências em Salvador",
    sub: "Preço por pessoa, duração e onde acontece. Toque numa experiência para ouvir a história dela e reservar.",
    busca: "O que você quer viver?",
    limparBusca: "Limpar a busca",
    filtrarSaber: "Filtrar por saber",
    todos: "Todos",
    filtros: "Filtros",
    ativos: (n: number) => `(${n} ${n === 1 ? "ativo" : "ativos"})`,
    acessivel: "Acessível",
    verComo: "Ver como",
    lista: "Lista",
    mapa: "Mapa",
    experiencias: (n: number) => (n === 1 ? "1 experiência" : `${n} experiências`),
    vazio: "Nenhuma experiência com esses filtros.",
    limparFiltros: "Limpar filtros",
    exemplo: "Dados de demonstração",

    // Card
    ate: (n: number) => (n === 1 ? "até 1 pessoa" : `até ${n} pessoas`),
    porPessoa: "por pessoa",
    ouvir: "Ouvir a história",
    sufixoOuvir: (nome: string) => ` de ${nome}`,
    parar: "Parar",
    sufixoParar: (nome: string) => ` a história de ${nome}`,
    legenda: "Legenda",
    selos: "Onde e acessibilidade",
    maisSelos: (n: number, nomes: string) => `e mais ${n}: ${nomes}`,

    // T2 · filtros
    fechar: "Fechar",
    onde: "Onde",
    tantoFaz: "Tanto faz",
    ondeSub: {
      vai_ate_voce: "No seu hotel, hostel ou Airbnb",
      no_espaco_dela: "Você vai até o bairro dela",
      tanto_faz: "Mostrar as duas",
    },
    saber: "Saber",
    acessibilidade: "Acessibilidade",
    marqueQuantas: "Marque quantas quiser.",
    preco: "Preço por pessoa",
    qualquer: "Qualquer",
    precoAte: (v: string) => `Até ${v}`,
    precoEntre: (a: string, b: string) => `${a} a ${b}`,
    precoAcima: (v: string) => `Acima de ${v}`,
    duracao: "Duração",
    duracaoOpcoes: { ate1h: "Até 1 h", "1a3h": "De 1 h a 3 h", mais3h: "Mais de 3 h" },
    grupo: "Tamanho do grupo",
    grupoDica: "Só aparecem as experiências que recebem o seu grupo.",
    menos: "Uma pessoa a menos",
    mais: "Uma pessoa a mais",
    pessoas: (n: number) => (n === 1 ? "1 pessoa" : `${n} pessoas`),
    limpar: "Limpar",
    mostrar: (n: number) => (n === 1 ? "Mostrar 1 experiência" : `Mostrar ${n} experiências`),

    // T3 · mapa
    rotuloMapa: "Mapa das experiências no espaço delas",
    alternativaMapa:
      "No mapa estão só as experiências no espaço delas. A lista mostra todas, com as mesmas informações.",
    foraDoMapa: (n: number, vaoAteVoce: boolean) =>
      vaoAteVoce
        ? n === 1
          ? "1 experiência vai até você e não aparece no mapa"
          : `${n} experiências vão até você e não aparecem no mapa`
        : n === 1
          ? "1 experiência não aparece no mapa"
          : `${n} experiências não aparecem no mapa`,
    verLista: "Ver lista",
    fecharResumo: "Fechar o resumo",
    aproximar: "Aproximar",
    afastar: "Afastar",
    carregandoMapa: "Carregando o mapa",
  },
  en: {
    titulo: "Experiences in Salvador",
    sub: "Price per person, how long it takes and where it happens. Tap an experience to hear her story and book.",
    busca: "What would you like to experience?",
    limparBusca: "Clear search",
    filtrarSaber: "Filter by craft",
    todos: "All",
    filtros: "Filters",
    ativos: (n: number) => `(${n} active)`,
    acessivel: "Accessible",
    verComo: "View as",
    lista: "List",
    mapa: "Map",
    experiencias: (n: number) => (n === 1 ? "1 experience" : `${n} experiences`),
    vazio: "No experiences match these filters.",
    limparFiltros: "Clear filters",
    exemplo: "Demo data",

    ate: (n: number) => (n === 1 ? "up to 1 person" : `up to ${n} people`),
    porPessoa: "per person",
    ouvir: "Hear the story",
    sufixoOuvir: (nome: string) => ` of ${nome}`,
    parar: "Stop",
    sufixoParar: (nome: string) => ` ${nome}'s story`,
    legenda: "Captions",
    selos: "Location and accessibility",
    maisSelos: (n: number, nomes: string) => `and ${n} more: ${nomes}`,

    fechar: "Close",
    onde: "Where",
    tantoFaz: "No preference",
    ondeSub: {
      vai_ate_voce: "At your hotel, hostel or Airbnb",
      no_espaco_dela: "You go to her neighborhood",
      tanto_faz: "Show both",
    },
    saber: "Craft",
    acessibilidade: "Accessibility",
    marqueQuantas: "Choose as many as you like.",
    preco: "Price per person",
    qualquer: "Any",
    precoAte: (v: string) => `Up to ${v}`,
    precoEntre: (a: string, b: string) => `${a} to ${b}`,
    precoAcima: (v: string) => `Over ${v}`,
    duracao: "Duration",
    duracaoOpcoes: { ate1h: "Up to 1 h", "1a3h": "1 to 3 h", mais3h: "Over 3 h" },
    grupo: "Group size",
    grupoDica: "Only experiences that fit your group are shown.",
    menos: "Remove one person",
    mais: "Add one person",
    pessoas: (n: number) => (n === 1 ? "1 person" : `${n} people`),
    limpar: "Clear",
    mostrar: (n: number) => (n === 1 ? "Show 1 experience" : `Show ${n} experiences`),

    rotuloMapa: "Map of the experiences at her place",
    alternativaMapa:
      "The map only shows experiences at her place. The list shows all of them, with the same information.",
    foraDoMapa: (n: number, vaoAteVoce: boolean) =>
      vaoAteVoce
        ? n === 1
          ? "1 experience comes to you and isn't on the map"
          : `${n} experiences come to you and aren't on the map`
        : n === 1
          ? "1 experience isn't on the map"
          : `${n} experiences aren't on the map`,
    verLista: "See list",
    fecharResumo: "Close summary",
    aproximar: "Zoom in",
    afastar: "Zoom out",
    carregandoMapa: "Loading the map",
  },
  es: {
    titulo: "Experiencias en Salvador",
    sub: "Precio por persona, duración y dónde es. Toca una experiencia para escuchar su historia y reservar.",
    busca: "¿Qué quieres vivir?",
    limparBusca: "Borrar la búsqueda",
    filtrarSaber: "Filtrar por saber",
    todos: "Todos",
    filtros: "Filtros",
    ativos: (n: number) => `(${n} ${n === 1 ? "activo" : "activos"})`,
    acessivel: "Accesible",
    verComo: "Ver como",
    lista: "Lista",
    mapa: "Mapa",
    experiencias: (n: number) => (n === 1 ? "1 experiencia" : `${n} experiencias`),
    vazio: "Ninguna experiencia con estos filtros.",
    limparFiltros: "Quitar filtros",
    exemplo: "Datos de demostración",

    ate: (n: number) => (n === 1 ? "hasta 1 persona" : `hasta ${n} personas`),
    porPessoa: "por persona",
    ouvir: "Escuchar la historia",
    sufixoOuvir: (nome: string) => ` de ${nome}`,
    parar: "Parar",
    sufixoParar: (nome: string) => ` la historia de ${nome}`,
    legenda: "Subtítulos",
    selos: "Lugar y accesibilidad",
    maisSelos: (n: number, nomes: string) => `y ${n} más: ${nomes}`,

    fechar: "Cerrar",
    onde: "Dónde",
    tantoFaz: "Da igual",
    ondeSub: {
      vai_ate_voce: "En tu hotel, hostal o Airbnb",
      no_espaco_dela: "Vas a su barrio",
      tanto_faz: "Mostrar las dos",
    },
    saber: "Saber",
    acessibilidade: "Accesibilidad",
    marqueQuantas: "Marca todas las que quieras.",
    preco: "Precio por persona",
    qualquer: "Cualquiera",
    precoAte: (v: string) => `Hasta ${v}`,
    precoEntre: (a: string, b: string) => `De ${a} a ${b}`,
    precoAcima: (v: string) => `Más de ${v}`,
    duracao: "Duración",
    duracaoOpcoes: { ate1h: "Hasta 1 h", "1a3h": "De 1 a 3 h", mais3h: "Más de 3 h" },
    grupo: "Tamaño del grupo",
    grupoDica: "Solo aparecen las experiencias que reciben a tu grupo.",
    menos: "Una persona menos",
    mais: "Una persona más",
    pessoas: (n: number) => (n === 1 ? "1 persona" : `${n} personas`),
    limpar: "Borrar",
    mostrar: (n: number) => (n === 1 ? "Mostrar 1 experiencia" : `Mostrar ${n} experiencias`),

    rotuloMapa: "Mapa de las experiencias en su espacio",
    alternativaMapa:
      "El mapa solo muestra las experiencias en su espacio. La lista las muestra todas, con la misma información.",
    foraDoMapa: (n: number, vaoAteVoce: boolean) =>
      vaoAteVoce
        ? n === 1
          ? "1 experiencia va a ti y no aparece en el mapa"
          : `${n} experiencias van a ti y no aparecen en el mapa`
        : n === 1
          ? "1 experiencia no aparece en el mapa"
          : `${n} experiencias no aparecen en el mapa`,
    verLista: "Ver lista",
    fecharResumo: "Cerrar el resumen",
    aproximar: "Acercar",
    afastar: "Alejar",
    carregandoMapa: "Cargando el mapa",
  },
} satisfies Record<Idioma, Record<string, unknown>>;

export type TextosExplorar = (typeof TEXTOS)["pt"];
