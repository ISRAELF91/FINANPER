export function generateReferenceCode(date: Date = new Date()): string {
  const year = date.getFullYear();
  const randomFiveDigits = Math.floor(10000 + Math.random() * 90000);
  return `#FNP-${year}-${randomFiveDigits}`;
}
