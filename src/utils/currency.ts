/**
 * Utilidades de formateo monetario en Sol peruano (PEN / S/).
 */
export function formatPEN(amount: number, options?: { showSign?: boolean; isExpense?: boolean }): string {
  const absFormatted = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (options?.showSign) {
    if (options.isExpense || amount < 0) {
      return `- S/\u00A0${absFormatted}`;
    }
    return `+ S/\u00A0${absFormatted}`;
  }

  if (amount < 0) {
    return `S/\u00A0-${absFormatted}`;
  }

  return `S/\u00A0${absFormatted}`;
}

export function formatAmountNumber(amount: number): string {
  return Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function parseCurrencyInput(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  const normalized =
    parts.length > 1 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
  const parsed = parseFloat(normalized);
  if (Number.isNaN(parsed)) {
    return 0;
  }
  return Math.round(parsed * 100) / 100;
}
