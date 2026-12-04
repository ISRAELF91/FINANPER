import { Platform, ViewStyle } from 'react-native';

export const spacing = {
  xs: 4,
  sm: 8,
  gutterMobile: 12,
  md: 16,
  margin: 20,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
} as const;

export const shadows: Record<'card' | 'floating' | 'hero', ViewStyle> = {
  card: Platform.select({
    web: {
      boxShadow: '0px 2px 10px rgba(11, 37, 69, 0.04)',
    } as ViewStyle,
    default: {
      shadowColor: '#0B2545',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
  }),
  floating: Platform.select({
    web: {
      boxShadow: '0px 4px 20px rgba(11, 37, 69, 0.08)',
    } as ViewStyle,
    default: {
      shadowColor: '#0B2545',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
      elevation: 4,
    },
  }),
  hero: Platform.select({
    web: {
      boxShadow: '0px 10px 25px rgba(11, 37, 69, 0.20)',
    } as ViewStyle,
    default: {
      shadowColor: '#0B2545',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 20,
      elevation: 8,
    },
  }),
};
