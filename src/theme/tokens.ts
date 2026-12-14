// Cozy Peach & Milk-Tea Pastel Diary Design System
// Designed for maximum warmth, adorableness, and effortless readability for women & 40-60+ users.

export const COLORS = {
  // Warm Milk-Tea & Peach Cream Canvas
  bg: '#FFF8F2',
  bgElevated: '#FFFFFF',
  bgCard: '#FFF3E9',
  bgTintPink: '#FFEAE6',
  bgTintLavender: '#F3EEFF',
  bgTintButter: '#FFF7DF',
  bgTintMint: '#EAF8F1',

  // Cozy Rose-Peach & Honey-Gold Accents
  primary: '#E6736B', // Warm Rose Coral (high contrast button)
  primarySoft: '#F9B8B2',
  gold: '#D99438', // Warm Honey Caramel Gold
  goldSoft: '#B9721B', // Accessible warm caramel text on light bg
  goldMuted: '#F1DFC8',
  goldBorder: '#E9C5A8',
  lavender: '#8B74CC',

  // Semantic & High-Contrast Readable Cocoa Text (WCAG AAA on cream)
  crimson: '#E25E66',
  cyan: '#4F94DE',
  emerald: '#3B9E6D',
  textPrimary: '#3A2822', // Deep Warm Cocoa
  textSecondary: '#6A534A', // Soft Mocha
  textMuted: '#987E74', // Gentle Latte
  danger: '#D95353',
  success: '#3B9E6D',
  white: '#FFFFFF',
} as const;

export const RADIUS = {
  sm: 14,
  md: 20,
  lg: 26,
  pill: 999,
} as const;

export const SPACING = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
} as const;

// Senior- & Women-friendly generous typography scale
export const FONT = {
  xs: 12,
  sm: 14,
  md: 15,
  lg: 18,
  xl: 22,
  hero: 27,
} as const;

export const SHADOW = {
  soft: {
    shadowColor: '#C99678',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 4,
  },
  card: {
    shadowColor: '#B88164',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 6,
  },
} as const;
