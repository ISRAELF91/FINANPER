const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const MONTHS_SHORT_ES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

const WEEKDAYS_ES = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

/**
 * Calcula la clave YYYY-MM en hora local del dispositivo (evita desfase UTC).
 */
export function getMonthKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const monthIndex = Number(monthStr) - 1;
  const monthName = MONTHS_ES[monthIndex] ?? 'Mes';
  return `${monthName} ${yearStr}`;
}

export function getMonthNameOnly(monthKey: string): string {
  const [, monthStr] = monthKey.split('-');
  const monthIndex = Number(monthStr) - 1;
  return MONTHS_ES[monthIndex] ?? 'Mes';
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const d = new Date(Number(yearStr), Number(monthStr) - 1 + delta, 1);
  return getMonthKey(d);
}

export function formatContextDate(date: Date = new Date()): string {
  const dayName = WEEKDAYS_ES[date.getDay()];
  const day = date.getDate();
  const month = MONTHS_ES[date.getMonth()];
  return `${dayName}, ${day} de ${month}`;
}

export function formatRelativeDateTime(iso: string): string {
  const target = new Date(iso);
  const now = new Date();

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfTarget.getTime()) / (1000 * 60 * 60 * 24)
  );

  const hh = String(target.getHours()).padStart(2, '0');
  const mm = String(target.getMinutes()).padStart(2, '0');

  if (diffDays === 0) return `Hoy ${hh}:${mm}`;
  if (diffDays === 1) return 'Ayer';
  return `${target.getDate()} ${MONTHS_SHORT_ES[target.getMonth()]}`;
}

export function formatFullDateTimeES(iso: string): string {
  const d = new Date(iso);
  const day = d.getDate();
  const month = MONTHS_ES[d.getMonth()];
  const year = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year}, ${hh}:${mm} hrs`;
}

export function getDaysRemainingInMonth(monthKey: string): number {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const lastDayOfMonth = new Date(year, monthIndex + 1, 0).getDate();
  const now = new Date();
  if (getMonthKey(now) === monthKey) {
    return Math.max(1, lastDayOfMonth - now.getDate());
  }
  return lastDayOfMonth;
}

export function getDaysInMonth(monthKey: string): number {
  const [yearStr, monthStr] = monthKey.split('-');
  return new Date(Number(yearStr), Number(monthStr), 0).getDate();
}
