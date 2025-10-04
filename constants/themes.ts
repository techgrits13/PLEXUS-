/**
 * Theme System
 * Dark, Light, Neon, Kenya Flag themes
 * Stored locally in AsyncStorage
 */

export type ThemeName = 'dark' | 'light' | 'neon' | 'kenya';

export interface Theme {
  name: ThemeName;
  displayName: string;
  colors: {
    background: string;
    surface: string;
    primary: string;
    secondary: string;
    text: string;
    textSecondary: string;
    border: string;
    error: string;
    success: string;
    warning: string;
    accent: string;
  };
}

export const THEMES: Record<ThemeName, Theme> = {
  dark: {
    name: 'dark',
    displayName: 'Dark Mode',
    colors: {
      background: '#000000',
      surface: '#1c1c1e',
      primary: '#00a86b',
      secondary: '#00d68f',
      text: '#ffffff',
      textSecondary: '#8e8e93',
      border: '#38383a',
      error: '#ff3b30',
      success: '#00a86b',
      warning: '#ff9500',
      accent: '#00d68f',
    },
  },
  
  light: {
    name: 'light',
    displayName: 'Light Mode',
    colors: {
      background: '#ffffff',
      surface: '#f2f2f7',
      primary: '#00a86b',
      secondary: '#00d68f',
      text: '#000000',
      textSecondary: '#6e6e73',
      border: '#c6c6c8',
      error: '#ff3b30',
      success: '#00a86b',
      warning: '#ff9500',
      accent: '#007aff',
    },
  },
  
  neon: {
    name: 'neon',
    displayName: 'Neon Nights',
    colors: {
      background: '#0a0a0a',
      surface: '#1a1a2e',
      primary: '#00ff88',
      secondary: '#ff00ff',
      text: '#ffffff',
      textSecondary: '#a0a0ff',
      border: '#ff00ff',
      error: '#ff0055',
      success: '#00ff88',
      warning: '#ffaa00',
      accent: '#00ffff',
    },
  },
  
  kenya: {
    name: 'kenya',
    displayName: 'Kenya Flag',
    colors: {
      background: '#ffffff',
      surface: '#f5f5f5',
      primary: '#bb0000', // Red
      secondary: '#006600', // Green
      text: '#000000', // Black
      textSecondary: '#666666',
      border: '#bb0000',
      error: '#bb0000',
      success: '#006600',
      warning: '#ff9500',
      accent: '#ffffff', // White
    },
  },
};

/**
 * Get theme by name
 */
export function getTheme(themeName: ThemeName): Theme {
  return THEMES[themeName];
}

/**
 * Get all available themes
 */
export function getAllThemes(): Theme[] {
  return Object.values(THEMES);
}

/**
 * Theme storage key
 */
export const THEME_STORAGE_KEY = '@plexus_theme';
