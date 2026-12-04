export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Ingresa tu correo electrónico.';
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(trimmed)) return 'Ingresa un correo electrónico válido.';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Ingresa tu contraseña.';
  if (password.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
  return null;
}

export function validateAmount(amount: number): string | null {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'El monto debe ser mayor a S/ 0.00.';
  }
  return null;
}
