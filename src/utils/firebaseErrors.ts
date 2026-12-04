/**
 * Mapeo de códigos de error de Firebase Auth y Cloud Firestore a mensajes en español.
 */
export function mapFirebaseErrorToSpanish(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    case 'auth/user-disabled':
      return 'Esta cuenta ha sido deshabilitada. Contacta al administrador.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Correo electrónico o contraseña incorrectos.';
    case 'auth/email-already-in-use':
      return 'Este correo electrónico ya está registrado. Intenta iniciar sesión.';
    case 'auth/weak-password':
      return 'La contraseña es muy débil. Usa al menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Espera unos minutos e inténtalo de nuevo.';
    case 'auth/network-request-failed':
      return 'Sin conexión a internet. Verifica tu red e inténtalo nuevamente.';
    case 'auth/popup-closed-by-user':
      return 'Se cerró la ventana de inicio de sesión con Google antes de completar el acceso.';
    case 'auth/popup-blocked':
      return 'El navegador bloqueó la ventana emergente de Google. Permite las ventanas emergentes e intenta otra vez.';
    case 'auth/cancelled-popup-request':
      return 'Se canceló la solicitud anterior de inicio de sesión con Google.';
    case 'auth/operation-not-allowed':
      return 'Este método de acceso no está habilitado en Firebase Authentication.';
    case 'auth/requires-recent-login':
      return 'Por seguridad, vuelve a iniciar sesión para realizar esta acción.';
    case 'permission-denied':
      return 'No tienes permisos para acceder a estos datos.';
    case 'unavailable':
      return 'El servicio de Cloud Firestore no está disponible temporalmente. Inténtalo de nuevo.';
    default:
      if (error instanceof Error && error.message) {
        return 'Ocurrió un error al conectar con el servicio. Inténtalo nuevamente.';
      }
      return 'Ocurrió un error inesperado. Inténtalo nuevamente.';
  }
}
