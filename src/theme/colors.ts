/**
 * Paleta oficial "Azul Presidencial Financiero" de FINANPER.
 * Alineada con design/stitch/stitch_finanper_finance_app_ui/azul_presidencial_financiero/DESIGN.md
 */
export const colors = {
  // Identidad Azul Presidencial
  navyDeep: '#0B2545',       // primary-container / Azul Marino Profundo
  blueClassic: '#133C7A',    // Azul Clásico (degradado Hero y botones secundarios)
  royalBlue: '#1D4ED8',      // Azul Real Vibrante (CTA, acentos y segmentos)
  primaryInk: '#001026',     // primary / Tinta oscura institucional
  secondaryBlue: '#3B5D9D',  // secondary / Tab activo, enlaces e íconos
  skyAccent: '#38BDF8',      // Azul Cielo de Acento

  // Fondos y superficies tonales
  background: '#F8F9FF',     // Lienzo base (surface / background)
  surfaceCard: '#FFFFFF',    // surface-container-lowest
  surfaceLow: '#EFF4FF',     // surface-container-low
  surfaceContainer: '#E5EEFF', // surface-container
  surfaceHigh: '#DCE9FF',    // surface-container-high
  surfaceHighest: '#D3E4FE', // surface-container-highest
  primaryFixed: '#D5E3FF',   // primary-fixed
  primaryFixedDim: '#B1C7F0',
  secondaryContainer: '#97B8FF',
  onSecondaryContainer: '#234886',
  secondaryFixedDim: '#ADC6FF',

  // Bordes y texto
  borderLight: '#F1F5F9',
  borderNeutral: '#E2E8F0',
  outlineVariant: '#C4C6CF',
  outline: '#74777F',
  textPrimary: '#0B1C30',
  textSecondary: '#44474E',
  textSlate: '#64748B',
  textOnPrimary: '#FFFFFF',
  textOnPrimaryMuted: '#D5E3FF',

  // Estados semánticos financieros
  income: '#10B981',         // Verde Esmeralda
  incomeDark: '#047857',
  incomeSoft: '#ECFDF5',
  warning: '#F59E0B',        // Ámbar Alerta
  warningDark: '#B45309',
  warningSoft: '#FFFBEB',
  warningBorder: '#FDE68A',
  expense: '#EF4444',        // Rojo Coral
  error: '#BA1A1A',          // Error institucional Material
  expenseSoft: '#FEE2E2',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
} as const;

export type AppColor = typeof colors;
