import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { FinanperLogo } from '../components/common/FinanperLogo';
import { GoogleIcon } from '../components/common/GoogleIcon';
import { InstitutionalFooter } from '../components/common/InstitutionalFooter';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { validateEmail, validatePassword } from '../utils/validators';

export function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { loginWithEmail, registerWithEmail, loginWithGoogle, requestPasswordReset } =
    useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Recuperación de contraseña
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetFeedback, setResetFeedback] = useState<string | null>(null);

  const handleSubmit = async () => {
    setErrorMessage(null);

    if (mode === 'register' && fullName.trim().length < 2) {
      setErrorMessage('Ingresa tu nombre completo (mínimo 2 caracteres).');
      return;
    }

    const emailErr = validateEmail(email);
    if (emailErr) {
      setErrorMessage(emailErr);
      return;
    }

    const passErr = validatePassword(password);
    if (passErr) {
      setErrorMessage(passErr);
      return;
    }

    if (mode === 'register' && password !== confirmPassword) {
      setErrorMessage('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(fullName, email, password);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'No se pudo completar el acceso. Inténtalo nuevamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMessage(null);
    setLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'No se pudo iniciar sesión con Google.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendReset = async () => {
    const err = validateEmail(resetEmail);
    if (err) {
      setResetFeedback(err);
      return;
    }
    try {
      await requestPasswordReset(resetEmail);
      setResetFeedback(
        'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.'
      );
    } catch (resetErr) {
      setResetFeedback(
        resetErr instanceof Error
          ? resetErr.message
          : 'No se pudo enviar el correo de recuperación.'
      );
    }
  };

  const toggleMode = () => {
    setErrorMessage(null);
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top + 12, 24),
            paddingBottom: Math.max(insets.bottom + 12, 20),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.innerContainer}>
          {/* Branding & Header */}
          <View style={styles.brandSection}>
            <View style={styles.logoCard}>
              <FinanperLogo size={68} />
            </View>
            <Text style={styles.brandTitle}>FINANPER</Text>
            <Text style={styles.brandSubtitle}>
              Gestión inteligente de tus finanzas personales
            </Text>
          </View>

          {/* Welcome Banner Card */}
          <View style={styles.welcomeCard}>
            <View style={styles.accessBadge}>
              <MaterialIcons name="lock" size={14} color={colors.secondaryBlue} />
              <Text style={styles.accessBadgeText}>Acceso Seguro</Text>
            </View>
            <Text style={styles.welcomeTitle}>
              {mode === 'login' ? 'Bienvenido de nuevo' : 'Crea tu cuenta FINANPER'}
            </Text>
            <Text style={styles.welcomeSubtitle}>
              {mode === 'login'
                ? 'Toma el control de tu dinero hoy'
                : 'Organiza tus cuentas, gastos y presupuestos en S/'}
            </Text>
          </View>

          {/* Google CTA */}
          <TouchableOpacity
            style={styles.googleButton}
            onPress={handleGoogle}
            disabled={loading}
            activeOpacity={0.85}
          >
            <GoogleIcon size={20} />
            <Text style={styles.googleButtonText}>Continuar con Google</Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>
              {mode === 'login' ? 'o ingresa con tu correo' : 'o regístrate con tu correo'}
            </Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Form */}
          <View style={styles.form}>
            {mode === 'register' && (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Nombre Completo</Text>
                <View style={styles.inputBox}>
                  <MaterialIcons
                    name="person-outline"
                    size={20}
                    color={colors.outline}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.textInput}
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Ej. Carlos Mendoza"
                    placeholderTextColor={colors.outlineVariant}
                    autoCapitalize="words"
                  />
                </View>
              </View>
            )}

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Correo Electrónico</Text>
              <View style={styles.inputBox}>
                <MaterialIcons
                  name="mail-outline"
                  size={20}
                  color={colors.outline}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.textInput}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="ejemplo@utea.edu.pe"
                  placeholderTextColor={colors.outlineVariant}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.passwordLabelRow}>
                <Text style={styles.fieldLabel}>Contraseña</Text>
                {mode === 'login' && (
                  <TouchableOpacity
                    onPress={() => {
                      setResetEmail(email);
                      setResetFeedback(null);
                      setResetModalOpen(true);
                    }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text style={styles.forgotLink}>¿Olvidaste tu contraseña?</Text>
                  </TouchableOpacity>
                )}
              </View>
              <View style={styles.inputBox}>
                <MaterialIcons
                  name="lock-outline"
                  size={20}
                  color={colors.outline}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.textInput}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={colors.outlineVariant}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                  accessibilityLabel={
                    showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                  }
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={styles.eyeButton}
                >
                  <MaterialIcons
                    name={showPassword ? 'visibility-off' : 'visibility'}
                    size={20}
                    color={colors.outline}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {mode === 'register' && (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Confirmar Contraseña</Text>
                <View style={styles.inputBox}>
                  <MaterialIcons
                    name="lock-outline"
                    size={20}
                    color={colors.outline}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.textInput}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Repite tu contraseña"
                    placeholderTextColor={colors.outlineVariant}
                    secureTextEntry={!showPassword}
                  />
                </View>
              </View>
            )}

            {errorMessage && (
              <View style={styles.errorBox}>
                <MaterialIcons name="error-outline" size={18} color={colors.error} />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            <TouchableOpacity
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.9}
              style={styles.submitWrapper}
            >
              <LinearGradient
                colors={[colors.navyDeep, colors.blueClassic, colors.secondaryBlue]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitGradient}
              >
                {loading ? (
                  <ActivityIndicator color={colors.textOnPrimary} />
                ) : (
                  <>
                    <Text style={styles.submitText}>
                      {mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
                    </Text>
                    <MaterialIcons
                      name="arrow-forward"
                      size={18}
                      color={colors.textOnPrimary}
                    />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Switch Mode */}
          <View style={styles.switchRow}>
            <Text style={styles.switchPrompt}>
              {mode === 'login' ? '¿No tienes una cuenta?' : '¿Ya tienes una cuenta?'}
            </Text>
            <TouchableOpacity onPress={toggleMode} style={styles.switchActionBtn}>
              <Text style={styles.switchActionText}>
                {mode === 'login' ? 'Regístrate gratis' : 'Inicia sesión'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Security Badge */}
          <View style={styles.securityBadge}>
            <MaterialIcons name="verified-user" size={16} color={colors.outline} />
            <Text style={styles.securityText}>
              Conexión cifrada de grado bancario (SSL 256-bit)
            </Text>
          </View>

          <InstitutionalFooter />
        </View>
      </ScrollView>

      {/* Modal Recuperar Contraseña */}
      <Modal
        visible={resetModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setResetModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Recuperar Contraseña</Text>
            <Text style={styles.modalDesc}>
              Ingresa el correo asociado a tu cuenta para enviarte instrucciones de restablecimiento.
            </Text>
            <View style={styles.inputBox}>
              <MaterialIcons
                name="mail-outline"
                size={20}
                color={colors.outline}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.textInput}
                value={resetEmail}
                onChangeText={setResetEmail}
                placeholder="ejemplo@utea.edu.pe"
                placeholderTextColor={colors.outlineVariant}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            {resetFeedback && (
              <Text style={styles.resetFeedback}>{resetFeedback}</Text>
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setResetModalOpen(false)}
              >
                <Text style={styles.modalCancelText}>Cerrar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSendBtn} onPress={handleSendReset}>
                <Text style={styles.modalSendText}>Enviar enlace</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  innerContainer: {
    width: '100%',
    maxWidth: 440,
  },
  brandSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  logoCard: {
    width: 80,
    height: 80,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    ...shadows.floating,
  },
  brandTitle: {
    ...typography.headlineLg,
    color: colors.primaryInk,
  },
  brandSubtitle: {
    ...typography.bodySm,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 260,
    marginTop: 2,
  },
  welcomeCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.card,
  },
  accessBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceHigh,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    marginBottom: 6,
  },
  accessBadgeText: {
    ...typography.labelSm,
    color: colors.secondaryBlue,
  },
  welcomeTitle: {
    ...typography.headlineMd,
    color: colors.textPrimary,
  },
  welcomeSubtitle: {
    ...typography.bodyMd,
    color: colors.outline,
    marginTop: 2,
  },
  googleButton: {
    height: 48,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadows.card,
  },
  googleButtonText: {
    ...typography.labelMd,
    color: colors.textPrimary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.md,
    gap: spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.surfaceHighest,
  },
  dividerText: {
    ...typography.labelSm,
    color: colors.outline,
  },
  form: {
    gap: spacing.md,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    ...typography.labelMd,
    color: colors.textPrimary,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  forgotLink: {
    ...typography.labelSm,
    color: colors.secondaryBlue,
  },
  inputBox: {
    height: 52,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.borderNeutral,
    ...shadows.card,
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    height: '100%',
    ...typography.bodyMd,
    color: colors.textPrimary,
  },
  eyeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.errorContainer,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.lg,
  },
  errorText: {
    ...typography.bodySm,
    color: colors.onErrorContainer,
    flex: 1,
  },
  submitWrapper: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginTop: spacing.xs,
    ...shadows.floating,
  },
  submitGradient: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  submitText: {
    ...typography.labelMd,
    color: colors.textOnPrimary,
    fontSize: 14,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    gap: 4,
  },
  switchPrompt: {
    ...typography.bodyMd,
    color: colors.textSecondary,
  },
  switchActionBtn: {
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  switchActionText: {
    ...typography.labelMd,
    color: colors.secondaryBlue,
  },
  securityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.xs,
  },
  securityText: {
    ...typography.labelSm,
    color: colors.outline,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 28, 48, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadows.floating,
  },
  modalTitle: {
    ...typography.headlineSm,
    color: colors.textPrimary,
  },
  modalDesc: {
    ...typography.bodySm,
    color: colors.textSecondary,
  },
  resetFeedback: {
    ...typography.bodySm,
    color: colors.secondaryBlue,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  modalCancelBtn: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    ...typography.labelMd,
    color: colors.textSecondary,
  },
  modalSendBtn: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.navyDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSendText: {
    ...typography.labelMd,
    color: colors.textOnPrimary,
  },
});
