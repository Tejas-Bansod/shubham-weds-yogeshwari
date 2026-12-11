/**
 * Centralized Indian Traditional Wedding color tokens.
 * Shared across Tailwind CSS variables, Three.js / R3F materials, and GLSL shaders.
 */
export const WEDDING_THEME = {
  colors: {
    ivory: "#FBF6EE",
    surface: "#F3E8D6",
    charcoal: "#241414",
    muted: "#6B4C48",

    sindoor: "#8B1E24",
    sindoorDeep: "#5A0F14",
    sindoorBright: "#B82930",

    gold: "#C99A3B",
    goldLight: "#E8C872",
    marigold: "#E88D14",
    haldi: "#F4B41A",

    mehendi: "#2B5B42",
    peacock: "#174E5C",
  },
} as const;

export type WeddingThemeColor = keyof typeof WEDDING_THEME.colors;
