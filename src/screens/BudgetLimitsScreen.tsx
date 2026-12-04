import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFinance } from '../contexts/FinanceContext';
import { AppTopHeader } from '../components/common/AppTopHeader';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { InstitutionalFooter } from '../components/common/InstitutionalFooter';
import { ToastBanner } from '../components/common/ToastBanner';
import { RootStackParamList } from '../types/navigation';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { formatAmountNumber, formatPEN, parseCurrencyInput } from '../utils/currency';
import {
  formatMonthLabel,
  getDaysRemainingInMonth,
  getMonthKey,
  getMonthNameOnly,
  shiftMonthKey,
} from '../utils/date';
import { calculateBudgetStatuses } from '../utils/financeCalculations';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export function BudgetLimitsScreen() {
  const navigation = useNavigation<NavProp>();
  const { budgets, categories, transactions, upsertBudget, deleteBudget } = useFinance();

  const [monthKey, setMonthKey] = useState(getMonthKey());
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('cat_alimentacion');
  const [limitInput, setLimitInput] = useState('');
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const expenseCategories = useMemo(
    () => categories.filter((c) => !c.isArchived && c.type === 'expense'),
    [categories]
  );

  const summary = useMemo(
    () => calculateBudgetStatuses(budgets, transactions, monthKey),
    [budgets, transactions, monthKey]
  );

  const daysLeft = getDaysRemainingInMonth(monthKey);
  const monthName = getMonthNameOnly(monthKey);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2200);
  };

  const openCreateModal = () => {
    const usedIds = new Set(summary.items.map((i) => i.budget.categoryId));
    const available =
      expenseCategories.find((c) => !usedIds.has(c.id)) ?? expenseCategories[0];
    setSelectedCategoryId(available?.id ?? 'cat_alimentacion');
    setLimitInput('');
    setEditingBudgetId(null);
    setModalOpen(true);
  };

  const openEditModal = (categoryId: string, currentLimit: number, budgetId: string) => {
    setSelectedCategoryId(categoryId);
    setLimitInput(currentLimit.toFixed(2));
    setEditingBudgetId(budgetId);
    setModalOpen(true);
  };

  const handleSaveLimit = async () => {
    const amount = parseCurrencyInput(limitInput);
    if (amount <= 0) {
      showToast('Ingresa un límite mayor a S/ 0.00');
      return;
    }
    try {
      await upsertBudget(selectedCategoryId, monthKey, amount);
      setModalOpen(false);
      showToast(editingBudgetId ? 'Límite actualizado' : 'Límite creado correctamente');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error al guardar límite');
    }
  };

  return (
    <View style={styles.root}>
      <AppTopHeader
        variant="tab"
        title="FINANPER"
        onPressNotifications={() => showToast('Control de límites activo')}
        onPressProfile={() => navigation.navigate('MainTabs', { screen: 'Perfil' })}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Header Sección con Selector de Mes */}
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.overline}>CONTROL & METAS</Text>
              <Text style={styles.pageTitle}>Presupuesto Mensual</Text>
            </View>
            <View style={styles.monthPill}>
              <TouchableOpacity
                onPress={() => setMonthKey((prev) => shiftMonthKey(prev, -1))}
                style={styles.monthArrow}
              >
                <MaterialIcons name="chevron-left" size={18} color={colors.secondaryBlue} />
              </TouchableOpacity>
              <Text style={styles.monthText}>{formatMonthLabel(monthKey)}</Text>
              <TouchableOpacity
                onPress={() => setMonthKey((prev) => shiftMonthKey(prev, 1))}
                style={styles.monthArrow}
              >
                <MaterialIcons name="chevron-right" size={18} color={colors.secondaryBlue} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Tarjeta Maestra Global (#0B2545) */}
          <View style={styles.masterCard}>
            <View style={styles.masterTop}>
              <View>
                <Text style={styles.masterOverline}>PRESUPUESTO TOTAL ASIGNADO</Text>
                <Text style={styles.masterAmount}>
                  S/ {formatAmountNumber(summary.totalLimit)}
                </Text>
              </View>
              <View style={styles.daysRemainingPill}>
                <MaterialIcons
                  name="timelapse"
                  size={14}
                  color={colors.secondaryContainer}
                />
                <Text style={styles.daysRemainingText}>{daysLeft} días restantes</Text>
              </View>
            </View>

            <View style={styles.meterWrap}>
              <View style={styles.masterTrack}>
                <View
                  style={[
                    styles.masterFill,
                    {
                      width: `${Math.min(100, summary.globalPercentage)}%`,
                      backgroundColor:
                        summary.globalPercentage >= 100
                          ? colors.expense
                          : colors.secondaryContainer,
                    },
                  ]}
                />
              </View>
              <View style={styles.masterMetricsRow}>
                <View style={styles.spentMetric}>
                  <View style={styles.metricDot} />
                  <Text style={styles.metricTextMuted}>
                    Gastado:{' '}
                    <Text style={styles.metricTextWhite}>
                      {formatPEN(summary.totalSpent)}
                    </Text>{' '}
                    ({summary.globalPercentage.toFixed(1)}%)
                  </Text>
                </View>
                <Text style={styles.metricTextWhite}>
                  Disp: {formatPEN(summary.totalRemaining)}
                </Text>
              </View>
            </View>

            <View style={styles.paceBox}>
              <MaterialIcons
                name="tips-and-updates"
                size={20}
                color={colors.secondaryContainer}
              />
              <Text style={styles.paceText}>
                Ritmo promedio:{' '}
                <Text style={styles.paceHighlight}>
                  {formatPEN(summary.dailyPaceAllowed)}/día
                </Text>{' '}
                para no rebasar tu asignación de {monthName}.
              </Text>
            </View>
          </View>

          {/* Encabezado Límites por Categoría */}
          <View style={styles.listHeader}>
            <View style={styles.listTitleRow}>
              <Text style={styles.listTitle}>Límites por Categoría</Text>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>
                  {summary.items.length} activas
                </Text>
              </View>
            </View>
            <View style={styles.sortRow}>
              <Text style={styles.sortText}>Orden: Urgencia</Text>
              <MaterialIcons name="swap-vert" size={16} color={colors.secondaryBlue} />
            </View>
          </View>

          {/* Lista de Tarjetas */}
          {summary.items.length === 0 ? (
            <View style={styles.emptyBox}>
              <MaterialIcons
                name="account-balance-wallet"
                size={36}
                color={colors.secondaryBlue}
              />
              <Text style={styles.emptyTitle}>Sin límites configurados</Text>
              <Text style={styles.emptySub}>
                Crea límites mensuales por categoría para controlar tus gastos en {monthName}.
              </Text>
            </View>
          ) : (
            <View style={styles.cardsList}>
              {summary.items.map((item) => {
                const { budget, spentAmount, remainingAmount, percentage, status } = item;
                const isExceeded = status === 'exceeded';
                const isWarning = status === 'warning';

                return (
                  <TouchableOpacity
                    key={budget.id}
                    style={[
                      styles.limitCard,
                      isExceeded && styles.limitCardExceeded,
                      isWarning && styles.limitCardWarning,
                    ]}
                    onPress={() =>
                      openEditModal(budget.categoryId, budget.limitAmount, budget.id)
                    }
                    activeOpacity={0.85}
                  >
                    <View style={styles.limitCardTop}>
                      <View style={styles.limitCardLeft}>
                        <View
                          style={[
                            styles.limitIconCircle,
                            isExceeded
                              ? { backgroundColor: colors.errorContainer }
                              : { backgroundColor: colors.surfaceHigh },
                          ]}
                        >
                          <MaterialIcons
                            name={budget.categoryIcon as keyof typeof MaterialIcons.glyphMap}
                            size={20}
                            color={
                              isExceeded ? colors.onErrorContainer : colors.onSecondaryContainer
                            }
                          />
                        </View>
                        <View style={styles.limitInfo}>
                          <Text style={styles.limitTitle} numberOfLines={1}>
                            {budget.categoryName}
                          </Text>
                          <Text style={styles.limitSub}>
                            Límite mensual: {formatPEN(budget.limitAmount)}
                          </Text>
                        </View>
                      </View>

                      <View
                        style={[
                          styles.pctBadge,
                          isExceeded && { backgroundColor: colors.error },
                          isWarning && { backgroundColor: colors.warningSoft },
                        ]}
                      >
                        {(isExceeded || isWarning) && (
                          <MaterialIcons
                            name={isExceeded ? 'report-problem' : 'warning'}
                            size={13}
                            color={isExceeded ? colors.textOnPrimary : colors.warningDark}
                          />
                        )}
                        <Text
                          style={[
                            styles.pctBadgeText,
                            isExceeded && { color: colors.textOnPrimary },
                            isWarning && { color: colors.warningDark },
                          ]}
                        >
                          {percentage.toFixed(1)}%
                        </Text>
                      </View>
                    </View>

                    <View style={styles.limitMeterBlock}>
                      <View style={styles.limitTrack}>
                        <View
                          style={[
                            styles.limitFill,
                            {
                              width: `${Math.min(100, percentage)}%`,
                              backgroundColor: isExceeded
                                ? colors.error
                                : isWarning
                                  ? colors.warning
                                  : colors.secondaryBlue,
                            },
                          ]}
                        />
                      </View>
                      <View style={styles.limitAmountsRow}>
                        <Text
                          style={[
                            styles.limitSpent,
                            isExceeded && { color: colors.error },
                          ]}
                        >
                          Gastado: {formatPEN(spentAmount)}
                        </Text>
                        <Text
                          style={[
                            styles.limitDisp,
                            isExceeded && { color: colors.onErrorContainer },
                          ]}
                        >
                          {remainingAmount >= 0
                            ? `Quedan ${formatPEN(remainingAmount)}`
                            : `Excedido por ${formatPEN(Math.abs(remainingAmount))}`}
                        </Text>
                      </View>
                    </View>

                    {isExceeded && (
                      <View style={styles.alertStrip}>
                        <MaterialIcons name="priority-high" size={16} color={colors.error} />
                        <Text style={styles.alertStripError}>
                          Límite superado. Revisa tus gastos de {budget.categoryName}.
                        </Text>
                      </View>
                    )}

                    {isWarning && (
                      <View style={[styles.alertStrip, { backgroundColor: colors.warningSoft }]}>
                        <MaterialIcons
                          name="crisis-alert"
                          size={16}
                          color={colors.warningDark}
                        />
                        <Text style={styles.alertStripWarning}>
                          ¡Cuidado! Te queda {formatPEN(remainingAmount)} para {daysLeft} días.
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Botón Crear Nuevo Límite */}
          <TouchableOpacity
            style={styles.createBtn}
            onPress={openCreateModal}
            activeOpacity={0.9}
          >
            <MaterialIcons name="add-circle" size={20} color={colors.textOnPrimary} />
            <Text style={styles.createBtnText}>Crear Nuevo Límite</Text>
          </TouchableOpacity>

          {/* Banner Regla 50/30/20 */}
          <View style={styles.ruleBanner}>
            <View style={styles.ruleIconWrap}>
              <MaterialIcons name="psychology" size={20} color={colors.secondaryBlue} />
            </View>
            <View style={styles.ruleContent}>
              <Text style={styles.ruleTitle}>Regla 50/30/20 Recomendada</Text>
              <Text style={styles.ruleDesc}>
                Asigna el 50% a necesidades, 30% a metas personales y el 20% al fondo de ahorro universitario.
              </Text>
            </View>
          </View>

          <InstitutionalFooter />
        </View>
      </ScrollView>

      <ToastBanner visible={Boolean(toastMsg)} message={toastMsg ?? ''} />

      {/* Modal Crear / Editar Límite */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingBudgetId ? 'Editar Límite Mensual' : 'Crear Nuevo Límite'}
            </Text>

            {!editingBudgetId && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.modalCatsRow}
              >
                {expenseCategories.map((cat) => {
                  const active = cat.id === selectedCategoryId;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.modalCatChip,
                        active && styles.modalCatChipActive,
                      ]}
                      onPress={() => setSelectedCategoryId(cat.id)}
                    >
                      <Text style={styles.modalCatEmoji}>{cat.emoji}</Text>
                      <Text
                        style={[
                          styles.modalCatText,
                          active && styles.modalCatTextActive,
                        ]}
                      >
                        {cat.shortName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            <TextInput
              style={styles.modalInput}
              placeholder="Monto límite en S/ (ej. 500.00)"
              placeholderTextColor={colors.outlineVariant}
              keyboardType="decimal-pad"
              value={limitInput}
              onChangeText={setLimitInput}
            />

            <View style={styles.modalActions}>
              {editingBudgetId && (
                <TouchableOpacity
                  style={styles.modalDeleteBtn}
                  onPress={() => {
                    setModalOpen(false);
                    setConfirmDeleteId(editingBudgetId);
                  }}
                >
                  <Text style={styles.modalDeleteText}>Eliminar</Text>
                </TouchableOpacity>
              )}
              <View style={styles.modalRightBtns}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setModalOpen(false)}
                >
                  <Text style={styles.modalCancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalSaveBtn} onPress={handleSaveLimit}>
                  <Text style={styles.modalSaveText}>Guardar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={Boolean(confirmDeleteId)}
        title="Eliminar límite"
        message="¿Deseas eliminar este límite de presupuesto mensual?"
        confirmLabel="Eliminar"
        destructive
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          if (confirmDeleteId) {
            try {
              await deleteBudget(confirmDeleteId);
              showToast('Límite eliminado');
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Error al eliminar límite');
            }
          }
          setConfirmDeleteId(null);
        }}
      />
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
  container: { width: '100%', maxWidth: 480, gap: spacing.lg },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  overline: {
    ...typography.labelSm,
    color: colors.secondaryBlue,
    letterSpacing: 0.7,
  },
  pageTitle: { ...typography.headlineMd, color: colors.primaryInk },
  monthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderRadius: radius.full,
    paddingHorizontal: 6,
    paddingVertical: 4,
    ...shadows.card,
  },
  monthArrow: { padding: 4 },
  monthText: { ...typography.labelSm, color: colors.textPrimary, paddingHorizontal: 4 },
  masterCard: {
    backgroundColor: colors.navyDeep,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.md,
    ...shadows.hero,
  },
  masterTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  masterOverline: {
    ...typography.labelSm,
    color: colors.primaryFixedDim,
    letterSpacing: 0.5,
  },
  masterAmount: {
    ...typography.displayCurrency,
    color: colors.textOnPrimary,
    marginTop: 2,
  },
  daysRemainingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  daysRemainingText: { ...typography.labelSm, color: colors.textOnPrimary },
  meterWrap: { gap: 6 },
  masterTrack: {
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primaryInk,
    padding: 2,
    overflow: 'hidden',
  },
  masterFill: { height: '100%', borderRadius: 5 },
  masterMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  spentMetric: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metricDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.secondaryContainer,
  },
  metricTextMuted: { ...typography.bodySm, color: colors.primaryFixedDim },
  metricTextWhite: { ...typography.labelSm, color: colors.textOnPrimary, fontWeight: '700' },
  paceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.lg,
    padding: 10,
  },
  paceText: { ...typography.bodySm, color: colors.primaryFixed, flex: 1 },
  paceHighlight: { color: colors.textOnPrimary, fontWeight: '700' },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  listTitle: { ...typography.headlineSm, color: colors.primaryInk },
  activeBadge: {
    backgroundColor: colors.surfaceHigh,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  activeBadgeText: { ...typography.labelSm, color: colors.onSecondaryContainer },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  sortText: { ...typography.labelSm, color: colors.secondaryBlue },
  cardsList: { gap: spacing.sm },
  limitCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadows.card,
  },
  limitCardExceeded: {
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: colors.errorContainer,
  },
  limitCardWarning: {
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.warningBorder,
  },
  limitCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  limitCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  limitIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  limitInfo: { flex: 1 },
  limitTitle: { ...typography.headlineSm, fontSize: 16, color: colors.textPrimary },
  limitSub: { ...typography.bodySm, color: colors.textSecondary },
  pctBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  pctBadgeText: { ...typography.labelSm, color: colors.secondaryBlue, fontWeight: '700' },
  limitMeterBlock: { gap: 4 },
  limitTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.surfaceContainer,
    overflow: 'hidden',
  },
  limitFill: { height: '100%', borderRadius: 5 },
  limitAmountsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  limitSpent: { ...typography.bodySm, fontWeight: '600', color: colors.textPrimary },
  limitDisp: { ...typography.bodySm, fontWeight: '600', color: colors.secondaryBlue },
  alertStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  alertStripError: { ...typography.bodySm, color: colors.error, flex: 1, fontWeight: '500' },
  alertStripWarning: {
    ...typography.bodySm,
    color: colors.warningDark,
    flex: 1,
    fontWeight: '500',
  },
  createBtn: {
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.navyDeep,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...shadows.floating,
  },
  createBtnText: { ...typography.labelMd, fontSize: 14, color: colors.textOnPrimary },
  ruleBanner: {
    backgroundColor: colors.surfaceLow,
    borderRadius: radius.xl,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ruleIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleContent: { flex: 1 },
  ruleTitle: { ...typography.headlineSm, fontSize: 15, color: colors.textPrimary },
  ruleDesc: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  emptyBox: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: 8,
    ...shadows.card,
  },
  emptyTitle: { ...typography.headlineSm, color: colors.textPrimary },
  emptySub: { ...typography.bodySm, color: colors.textSecondary, textAlign: 'center' },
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
  modalTitle: { ...typography.headlineSm, color: colors.textPrimary },
  modalCatsRow: { gap: 8 },
  modalCatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  modalCatChipActive: { backgroundColor: colors.navyDeep },
  modalCatEmoji: { fontSize: 14 },
  modalCatText: { ...typography.labelSm, color: colors.textSecondary },
  modalCatTextActive: { color: colors.textOnPrimary },
  modalInput: {
    height: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderNeutral,
    paddingHorizontal: spacing.md,
    ...typography.bodyMd,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  modalActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  modalDeleteBtn: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.expenseSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDeleteText: { ...typography.labelMd, color: colors.error },
  modalRightBtns: { flexDirection: 'row', gap: 8, marginLeft: 'auto' },
  modalCancelBtn: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: { ...typography.labelMd, color: colors.textSecondary },
  modalSaveBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.navyDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSaveText: { ...typography.labelMd, color: colors.textOnPrimary },
});
