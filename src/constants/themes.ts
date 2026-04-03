import { AppTheme } from '../types';

export interface ThemeTokens {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  card: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  muted: string;
  success: string;
  warning: string;
  shadow: string;
}

export const themes: Record<AppTheme, ThemeTokens> = {
  feminine_wine: {
    primary: '#7A1E3A', // Wine
    secondary: '#8E4585', // Plum
    accent: '#6C3FA4', // Violet
    background: '#FAF6F7', // Warm Cream
    surface: '#FFFFFF',
    card: '#FFFFFF',
    textPrimary: '#1A1A1A',
    textSecondary: '#7A1E3A99', // 60% opacity wine
    border: '#7A1E3A1A', // 10% opacity wine
    muted: '#F3E7E9', // Nude
    success: '#2D5A27',
    warning: '#A45C3F',
    shadow: 'rgba(122, 30, 58, 0.08)',
  },
  violet_plum: {
    primary: '#6C3FA4', // Violet
    secondary: '#8E4585', // Plum
    accent: '#B76E79', // Mauve
    background: '#F7F6FA', // Soft Lavender
    surface: '#FFFFFF',
    card: '#FFFFFF',
    textPrimary: '#1A1A1A',
    textSecondary: '#6C3FA499',
    border: '#6C3FA41A',
    muted: '#E8E4F0',
    success: '#2D5A27',
    warning: '#A45C3F',
    shadow: 'rgba(108, 63, 164, 0.08)',
  },
  soft_rose: {
    primary: '#B76E79', // Rosewood
    secondary: '#D4A5A5', // Dusty Rose
    accent: '#8E4585', // Plum
    background: '#FAF7F8', // Ivory
    surface: '#FFFFFF',
    card: '#FFFFFF',
    textPrimary: '#1A1A1A',
    textSecondary: '#B76E7999',
    border: '#B76E791A',
    muted: '#F5E6E8',
    success: '#2D5A27',
    warning: '#A45C3F',
    shadow: 'rgba(183, 110, 121, 0.08)',
  },
};

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  xxl: '48px',
};

export const borderRadius = {
  sm: '8px',
  md: '12px',
  lg: '24px',
  xl: '32px',
  full: '9999px',
};
