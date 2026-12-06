/**
 * Paletas locais para capas editoriais quando o livro não possui imagem personalizada.
 * Mantém a interface 100% offline e alinhada à identidade visual do Lêbook.
 */
export const COVER_THEMES = {
  forest: {
    label: "Verde Lêbook",
    bg: "#46644D",
    accent: "#DCE6DE",
    text: "#FAF8F5",
    subtext: "#D3DDD5",
  },
  terracotta: {
    label: "Terracota",
    bg: "#7D3F32",
    accent: "#E3C5A8",
    text: "#FAF4EE",
    subtext: "#E5CEC6",
  },
  navy: {
    label: "Azul Marinho",
    bg: "#243447",
    accent: "#B8C7D9",
    text: "#F4F7FA",
    subtext: "#B8C4D0",
  },
  ochre: {
    label: "Ocre",
    bg: "#7A5B2B",
    accent: "#EBD8B7",
    text: "#FBF8F1",
    subtext: "#E5D7BF",
  },
  plum: {
    label: "Vinho",
    bg: "#4A2E3B",
    accent: "#D9BFC9",
    text: "#FAF4F6",
    subtext: "#D4BFC8",
  },
  charcoal: {
    label: "Carvão",
    bg: "#2C2B29",
    accent: "#C4BEB3",
    text: "#F5F3EE",
    subtext: "#BCB6AC",
  },
  linen: {
    label: "Linho",
    bg: "#DFD7C8",
    accent: "#6B5E4C",
    text: "#231F1B",
    subtext: "#5E564C",
  },
  slate: {
    label: "Ardósia",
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

export const SUGGESTED_GENRES = [
  "Ficção",
  "Literatura",
  "Técnico",
  "História",
  "Filosofia",
  "Poesia",
  "Biografia",
  "Geral",
];
