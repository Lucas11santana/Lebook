/**
 * Paletas locais para capas editoriais quando o livro ainda não possui imagem personalizada.
 * Mantém a interface 100% offline e visualmente coerente com edições literárias.
 */
export const COVER_THEMES = {
  forest: {
    bg: "#263D34",
    accent: "#C9B99A",
    text: "#F5F1E8",
    subtext: "#C8D3CC",
  },
  terracotta: {
    bg: "#7D3F32",
    accent: "#E3C5A8",
    text: "#FAF4EE",
    subtext: "#E5CEC6",
  },
  navy: {
    bg: "#243447",
    accent: "#B8C7D9",
    text: "#F4F7FA",
    subtext: "#B8C4D0",
  },
  ochre: {
    bg: "#7A5B2B",
    accent: "#EBD8B7",
    text: "#FBF8F1",
    subtext: "#E5D7BF",
  },
  plum: {
    bg: "#4A2E3B",
    accent: "#D9BFC9",
    text: "#FAF4F6",
    subtext: "#D4BFC8",
  },
  charcoal: {
    bg: "#2C2B29",
    accent: "#C4BEB3",
    text: "#F5F3EE",
    subtext: "#BCB6AC",
  },
  linen: {
    bg: "#DFD7C8",
    accent: "#6B5E4C",
    text: "#231F1B",
    subtext: "#5E564C",
  },
  slate: {
    bg: "#3B4A4F",
    accent: "#C5D2D6",
    text: "#F3F6F7",
    subtext: "#C3CDD1",
  },
};

export const STATUS_FILTERS = [
  { key: "all", label: "Todos" },
  { key: "reading", label: "Lendo" },
  { key: "unread", label: "Não iniciados" },
  { key: "completed", label: "Concluídos" },
];

export const MOCK_BOOKS = [
  {
    id: "book-1",
    title: "Dom Casmurro",
    author: "Machado de Assis",
    genre: "Literatura Brasileira",
    description:
      "Memórias de Bento Santiago sobre a juventude no Rio de Janeiro e a história com Capitu.",
    totalPages: 256,
    currentPage: 148,
    status: "reading",
    coverTheme: "forest",
    coverUri: null,
  },
  {
    id: "book-2",
    title: "A Hora da Estrela",
    author: "Clarice Lispector",
    genre: "Ficção",
    description:
      "A trajetória silenciosa de Macabéa e o olhar do narrador Rodrigo S.M. sobre sua existência.",
    totalPages: 96,
    currentPage: 64,
    status: "reading",
    coverTheme: "terracotta",
    coverUri: null,
  },
  {
    id: "book-3",
    title: "O Alienista",
    author: "Machado de Assis",
    genre: "Conto",
    description:
      "Simão Bacamarte funda a Casa Verde em Itaguaí para estudar os limites entre razão e loucura.",
    totalPages: 112,
    currentPage: 112,
    status: "completed",
    coverTheme: "linen",
    coverUri: null,
  },
  {
    id: "book-4",
    title: "Arquitetura Limpa",
    author: "Robert C. Martin",
    genre: "Tecnologia",
    description:
      "Princípios práticos para organizar sistemas e manter o código sustentável ao longo do tempo.",
    totalPages: 432,
    currentPage: 95,
    status: "reading",
    coverTheme: "navy",
    coverUri: null,
  },
  {
    id: "book-5",
    title: "Vidas Secas",
    author: "Graciliano Ramos",
    genre: "Literatura Brasileira",
    description:
      "Retrato seco e humano da família de Fabiano em busca de sobrevivência no sertão nordestino.",
    totalPages: 176,
    currentPage: 0,
    status: "unread",
    coverTheme: "ochre",
    coverUri: null,
  },
  {
    id: "book-6",
    title: "Os Sertões",
    author: "Euclides da Cunha",
    genre: "História",
    description:
      "Relato histórico e literário sobre a terra, o homem e a campanha de Canudos.",
    totalPages: 608,
    currentPage: 0,
    status: "unread",
    coverTheme: "charcoal",
    coverUri: null,
  },
  {
    id: "book-7",
    title: "Poesia Completa",
    author: "Cecília Meireles",
    genre: "Poesia",
    description:
      "Coletânea de poemas marcados por musicalidade, contemplação e delicadeza imagética.",
    totalPages: 320,
    currentPage: 320,
    status: "completed",
    coverTheme: "plum",
    coverUri: null,
  },
  {
    id: "book-8",
    title: "Design de Interfaces",
    author: "Tidwell & Brewer",
    genre: "Design",
    description:
      "Padrões de organização visual, hierarquia tipográfica e fluxos centrados no leitor.",
    totalPages: 384,
    currentPage: 0,
    status: "unread",
    coverTheme: "slate",
    coverUri: null,
  },
];
