// Paleta de Cores Premium (tema claro)
export const lightPalette = {
  primary: '#2563EB',
  primaryDark: '#1E40AF',
  secondary: '#10B981',
  background: '#F8FAFC',
  card: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  border: '#E2E8F0',
  danger: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
  accent: '#F472B6',
};

// Paleta dark simples
export const darkPalette = {
  primary: '#1D4ED8',
  primaryDark: '#1E3A8A',
  secondary: '#34D399',
  background: '#0B1220',
  card: '#111827',
  text: '#E5E7EB',
  muted: '#94A3B8',
  border: '#1F2937',
  danger: '#FCA5A5',
  warning: '#FBBF24',
  info: '#2563EB',
  accent: '#F472B6',
};

export const themes = {
  light: lightPalette,
  dark: darkPalette,
};

export const palette = lightPalette;

export const spacing = (value) => value * 8; // Sistema de grid de 8px

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
};

// Sombras modernas (estilo iOS/Android novo)
export const shadow = {
  sm: {
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  card: {
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  floating: {
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
};

export const typography = {
  h1: 28,
  h2: 22,
  subtitle: 16,
  body: 14,
  caption: 12,
};
