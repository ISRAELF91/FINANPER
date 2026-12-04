import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useFinance } from '../contexts/FinanceContext';
import { AppTopHeader } from '../components/common/AppTopHeader';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { InstitutionalFooter } from '../components/common/InstitutionalFooter';
import { ToastBanner } from '../components/common/ToastBanner';
import { colors, radius, shadows, spacing, typography } from '../theme';

export function ProfileScreen() {
  const { user, updateProfile, requestPasswordReset, logout } = useAuth();
  const { categories, addCategory } = useFinance();

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<'expense' | 'income'>('expense');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2200);
  };

  const handleAddCategory = async () => {
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    try {
      await addCategory({
        name: trimmed,
        shortName: trimmed.split(' ')[0],
        emoji: newCatType === 'income' ? '💰' : '📌',
        type: newCatType,
        icon: newCatType === 'income' ? 'attach-money' : 'label',
        color: newCatType === 'income' ? colors.income : colors.royalBlue,
        bgColor: newCatType === 'income' ? colors.incomeSoft : colors.surfaceLow,
      });
      setNewCatName('');
      setCatModalOpen(false);
      showToast('Categoría agregada en la nube');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error al agregar categoría');
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    try {
      await requestPasswordReset(user.email);
      showToast('Enviamos un enlace de cambio de contraseña a tu correo');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'No se pudo enviar el correo');
    }
  };

  const initial = (user?.displayName?.[0] ?? 'C').toUpperCase();

  return (
    <View style={styles.root}>
      <AppTopHeader
        variant="tab"
        title="FINANPER"
        onPressNotifications={() => showToast('Sincronizado en tiempo real con Firebase')}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Tarjeta de Perfil */}
          <View style={styles.profileCard}>
            <View style={styles.avatarLarge}>
              <Text style={styles.avatarLargeText}>{initial}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.displayName ?? 'Carlos'}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
              <View style={styles.providerPill}>
                <MaterialIcons
                  name={user?.authProvider === 'google' ? 'verified' : 'mail'}
                  size={14}
                  color={colors.secondaryBlue}
                />
                <Text style={styles.providerText}>
                  {user?.authProvider === 'google'
                    ? 'Cuenta de Google'
                    : 'Correo y contraseña'}
                </Text>
              </View>
            </View>
          </View>

          {/* Preferencias */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Preferencias</Text>

            <View style={styles.prefRow}>
              <View>
                <Text style={styles.prefLabel}>Moneda base</Text>
                <Text style={styles.prefSub}>Sol peruano (S/ PEN)</Text>
              </View>
              <View style={styles.currencyBadge}>
                <Text style={styles.currencyBadgeText}>S/ PEN</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.prefRow}>
              <View style={styles.prefTextCol}>
                <Text style={styles.prefLabel}>Alertas visuales de presupuesto</Text>
                <Text style={styles.prefSub}>Avisar al superar el 80% del límite</Text>
              </View>
              <Switch
                value={user?.budgetAlertsEnabled ?? true}
                onValueChange={(val) => updateProfile({ budgetAlertsEnabled: val })}
                trackColor={{ false: colors.surfaceContainer, true: colors.navyDeep }}
                thumbColor={colors.surfaceCard}
              />
            </View>
          </View>

          {/* Mis Categorías */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeadSpread}>
              <Text style={styles.sectionTitle}>Mis Categorías ({categories.length})</Text>
              <TouchableOpacity onPress={() => setCatModalOpen(true)}>
                <Text style={styles.addCatLink}>+ Agregar</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.catsWrap}>
              {categories.map((cat) => (
                <View key={cat.id} style={styles.catBadge}>
                  <Text style={styles.catEmoji}>{cat.emoji}</Text>
                  <Text style={styles.catBadgeText}>{cat.shortName}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Cuenta y Seguridad */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Cuenta y Seguridad</Text>
            <Text style={styles.modeNotice}>
              Conectado en tiempo real a Firebase Auth y Cloud Firestore (finanper-68526).
            </Text>
            {user?.authProvider === 'password' && (
              <TouchableOpacity
                style={styles.resetPassBtn}
                onPress={handlePasswordReset}
                activeOpacity={0.85}
              >
                <MaterialIcons name="lock-reset" size={20} color={colors.secondaryBlue} />
                <Text style={styles.resetPassText}>Cambiar contraseña</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.logoutBtn}
              onPress={() => setLogoutConfirmOpen(true)}
              activeOpacity={0.85}
            >
              <MaterialIcons name="logout" size={20} color={colors.error} />
              <Text style={styles.logoutText}>Cerrar sesión</Text>
            </TouchableOpacity>
          </View>

          <InstitutionalFooter />
        </View>
      </ScrollView>

      <ToastBanner visible={Boolean(toastMsg)} message={toastMsg ?? ''} />

      <ConfirmDialog
        visible={logoutConfirmOpen}
        title="Cerrar sesión"
        message="¿Deseas salir de tu cuenta actual y volver a la pantalla de inicio de sesión?"
        confirmLabel="Cerrar sesión"
        destructive
        onCancel={() => setLogoutConfirmOpen(false)}
        onConfirm={async () => {
          setLogoutConfirmOpen(false);
          await logout();
        }}
      />

      <Modal
        visible={catModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCatModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Nueva Categoría</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ej. Mascotas, Suscripciones..."
              placeholderTextColor={colors.outlineVariant}
              value={newCatName}
              onChangeText={setNewCatName}
            />
            <View style={styles.typeRow}>
              <TouchableOpacity
                style={[styles.typeChip, newCatType === 'expense' && styles.typeChipActive]}
                onPress={() => setNewCatType('expense')}
              >
                <Text
                  style={[
                    styles.typeChipText,
                    newCatType === 'expense' && styles.typeChipTextActive,
                  ]}
                >
                  Gasto
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeChip, newCatType === 'income' && styles.typeChipActive]}
                onPress={() => setNewCatType('income')}
              >
                <Text
                  style={[
                    styles.typeChipText,
                    newCatType === 'income' && styles.typeChipTextActive,
                  ]}
                >
                  Ingreso
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setCatModalOpen(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSave} onPress={handleAddCategory}>
                <Text style={styles.modalSaveText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    alignItems: 'center',
  },
  container: { width: '100%', maxWidth: 480, gap: spacing.md },
  profileCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    ...shadows.floating,
  },
  avatarLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.navyDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLargeText: { ...typography.headlineLg, color: colors.textOnPrimary },
  profileInfo: { flex: 1, gap: 4 },
  profileName: { ...typography.headlineMd, color: colors.primaryInk },
  profileEmail: { ...typography.bodySm, color: colors.textSecondary },
  providerPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    marginTop: 4,
  },
  providerText: { ...typography.labelSm, color: colors.secondaryBlue },
  sectionCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadows.card,
  },
  sectionHeadSpread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { ...typography.headlineSm, color: colors.primaryInk },
  addCatLink: { ...typography.labelMd, color: colors.secondaryBlue },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  prefTextCol: { flex: 1 },
  prefLabel: { ...typography.labelMd, color: colors.textPrimary },
  prefSub: { ...typography.bodySm, color: colors.textSecondary },
  currencyBadge: {
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  currencyBadgeText: { ...typography.labelSm, color: colors.navyDeep },
  divider: { height: 1, backgroundColor: colors.borderLight },
  catsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  catEmoji: { fontSize: 13 },
  catBadgeText: { ...typography.labelSm, color: colors.textPrimary },
  modeNotice: { ...typography.bodySm, color: colors.textSecondary },
  resetPassBtn: {
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceLow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  resetPassText: { ...typography.labelMd, color: colors.secondaryBlue },
  logoutBtn: {
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.expenseSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  logoutText: { ...typography.labelMd, color: colors.error },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 28, 48, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadows.floating,
  },
  modalTitle: { ...typography.headlineSm, color: colors.textPrimary },
  modalInput: {
    height: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderNeutral,
    paddingHorizontal: spacing.md,
    ...typography.bodyMd,
    color: colors.textPrimary,
  },
  typeRow: { flexDirection: 'row', gap: 8 },
  typeChip: {
    flex: 1,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeChipActive: { backgroundColor: colors.navyDeep },
  typeChipText: { ...typography.labelMd, color: colors.textSecondary },
  typeChipTextActive: { color: colors.textOnPrimary },
  modalBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  modalCancel: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: { ...typography.labelMd, color: colors.textSecondary },
  modalSave: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.navyDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSaveText: { ...typography.labelMd, color: colors.textOnPrimary },
});
