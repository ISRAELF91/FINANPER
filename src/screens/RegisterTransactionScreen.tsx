import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFinance } from '../contexts/FinanceContext';
import { AppTopHeader } from '../components/common/AppTopHeader';
import { InstitutionalFooter } from '../components/common/InstitutionalFooter';
import { TransactionType } from '../types/finance';
import { RootStackParamList } from '../types/navigation';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { formatPEN, parseCurrencyInput } from '../utils/currency';
import { formatFullDateTimeES } from '../utils/date';
import { validateAmount } from '../utils/validators';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'RegisterTransaction'>;
type RouteProps = RouteProp<RootStackParamList, 'RegisterTransaction'>;

export function RegisterTransactionScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteProps>();
  const { accounts, categories, addTransaction } = useFinance();

  const initialType: TransactionType = route.params?.initialType ?? 'expense';
  const [txType, setTxType] = useState<TransactionType>(initialType);
  const [amountText, setAmountText] = useState('');
  const [concept, setConcept] = useState('');
  const [notes, setNotes] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [receiptName, setReceiptName] = useState<string | null>(null);
  const [dateOffsetDays, setDateOffsetDays] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredCategories = useMemo(() => {
    const targetType = txType === 'income' ? 'income' : 'expense';
    return categories.filter((c) => !c.isArchived && c.type === targetType);
  }, [categories, txType]);

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    filteredCategories[0]?.id ?? 'cat_alimentacion'
  );
  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    accounts[0]?.id ?? 'acc_bcp'
  );
  const [destinationAccountId, setDestinationAccountId] = useState<string>(
    accounts[1]?.id ?? accounts[0]?.id ?? 'acc_plin_yape'
  );

  useEffect(() => {
    if (accounts.length > 0 && !accounts.some((a) => a.id === selectedAccountId)) {
      setSelectedAccountId(accounts[0].id);
    }
    if (
      accounts.length > 1 &&
      !accounts.some((a) => a.id === destinationAccountId)
    ) {
      setDestinationAccountId(accounts[1].id);
    }
  }, [accounts, selectedAccountId, destinationAccountId]);

  useEffect(() => {
    if (
      filteredCategories.length > 0 &&
      !filteredCategories.some((c) => c.id === selectedCategoryId)
    ) {
      setSelectedCategoryId(filteredCategories[0].id);
    }
  }, [filteredCategories, selectedCategoryId]);

  const selectedCategory =
    filteredCategories.find((c) => c.id === selectedCategoryId) ?? filteredCategories[0];
  const selectedAccount =
    accounts.find((a) => a.id === selectedAccountId) ?? accounts[0];

  const operationDateISO = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - dateOffsetDays);
    return d.toISOString();
  }, [dateOffsetDays]);

  const handleChangeType = (nextType: TransactionType) => {
    setTxType(nextType);
    setErrorMsg(null);
    if (nextType !== 'transfer') {
      const nextCats = categories.filter(
        (c) => !c.isArchived && c.type === nextType
      );
      if (nextCats[0]) {
        setSelectedCategoryId(nextCats[0].id);
      }
    }
  };

  const handleQuickAddAmount = (delta: number) => {
    const current = parseCurrencyInput(amountText);
    setAmountText((current + delta).toFixed(2));
  };

  const handleClear = () => {
    setAmountText('0.00');
    setConcept('');
    setNotes('');
    setReceiptName(null);
    setErrorMsg(null);
  };

  const handleToggleReceipt = () => {
    if (receiptName) {
      setReceiptName(`Boleta_${Math.floor(1000 + Math.random() * 9000)}.jpg`);
    } else {
      setReceiptName('Boleta B001-0941');
    }
  };

  const handleSave = async () => {
    setErrorMsg(null);
    const amount = parseCurrencyInput(amountText);
    const amountError = validateAmount(amount);
    if (amountError) {
      setErrorMsg(amountError);
      return;
    }

    if (txType === 'transfer' && selectedAccountId === destinationAccountId) {
      setErrorMsg('Selecciona una cuenta destino diferente a la de origen.');
      return;
    }

    setSaving(true);
    try {
      const created = await addTransaction({
        type: txType,
        amount,
        concept:
          concept.trim() ||
          (txType === 'transfer'
            ? 'Transferencia entre cuentas'
            : selectedCategory?.name ?? 'Movimiento'),
        note: notes,
        categoryId: selectedCategory?.id ?? 'cat_alimentacion',
        accountId: selectedAccountId,
        destinationAccountId: txType === 'transfer' ? destinationAccountId : null,
        dateISO: operationDateISO,
        isRecurring,
        receiptName,
        receiptUri: null,
      });

      navigation.replace('TransactionConfirmation', {
        transaction: created,
        isNew: true,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar el movimiento en Cloud Firestore.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AppTopHeader
        variant="stack"
        title="Registrar Movimiento"
        onBack={() => navigation.goBack()}
        onPressProfile={() => navigation.navigate('MainTabs', { screen: 'Perfil' })}
      />

      {/* Sub-barra contextual */}
      <View style={styles.subBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.subBarBtn}
        >
          <MaterialIcons name="close" size={18} color={colors.textSecondary} />
          <Text style={styles.subBarCancel}>Cancelar</Text>
        </TouchableOpacity>
        <View style={styles.subBarCenter}>
          <View style={styles.subBarDot} />
          <Text style={styles.subBarTitle}>Nuevo Movimiento</Text>
        </View>
        <TouchableOpacity onPress={handleClear} style={styles.subBarBtn}>
          <Text style={styles.subBarClear}>Limpiar</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Selector Segmentado */}
          <View style={styles.segmentedWrap}>
            {(
              [
                { id: 'expense', label: 'Gasto', icon: 'arrow-downward' },
                { id: 'income', label: 'Ingreso', icon: 'arrow-upward' },
                { id: 'transfer', label: 'Transferir', icon: 'swap-horiz' },
              ] as { id: TransactionType; label: string; icon: keyof typeof MaterialIcons.glyphMap }[]
            ).map((tab) => {
              const active = txType === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => handleChangeType(tab.id)}
                  style={[
                    styles.segmentBtn,
                    active &&
                      (tab.id === 'income'
                        ? styles.segmentBtnIncome
                        : styles.segmentBtnActive),
                  ]}
                  activeOpacity={0.85}
                >
                  <MaterialIcons
                    name={tab.icon}
                    size={17}
                    color={active ? colors.textOnPrimary : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.segmentText,
                      active && styles.segmentTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Display Principal de Monto */}
          <View style={styles.amountCard}>
            <Text style={styles.amountCaption}>
              {txType === 'income'
                ? 'MONTO DEL INGRESO'
                : txType === 'transfer'
                  ? 'MONTO DE TRANSFERENCIA'
                  : 'MONTO DEL EGRESO'}
            </Text>
            <View style={styles.amountInputRow}>
              <Text
                style={[
                  styles.currencyPrefix,
                  txType === 'income' && { color: colors.income },
                ]}
              >
                S/
              </Text>
              <TextInput
                style={styles.amountInput}
                value={amountText}
                onChangeText={setAmountText}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={colors.outlineVariant}
              />
            </View>
            <View style={styles.quickAddRow}>
              {[10, 50, 100].map((val) => (
                <TouchableOpacity
                  key={val}
                  style={styles.quickAddChip}
                  onPress={() => handleQuickAddAmount(val)}
                >
                  <Text style={styles.quickAddText}>+ S/ {val}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Concepto */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MaterialIcons name="edit-note" size={18} color={colors.secondaryBlue} />
              <Text style={styles.fieldLabel}>Concepto / Descripción</Text>
            </View>
            <View style={styles.inputBox}>
              <TextInput
                style={styles.textInput}
                value={concept}
                onChangeText={setConcept}
                placeholder="Ej. Almuerzo, Cuota UTEA..."
                placeholderTextColor={colors.outlineVariant}
              />
              {concept.length > 0 && (
                <TouchableOpacity onPress={() => setConcept('')}>
                  <MaterialIcons name="cancel" size={18} color={colors.outlineVariant} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Categorías (si no es transferencia) */}
          {txType !== 'transfer' && (
            <View style={styles.fieldGroup}>
              <View style={styles.labelSpread}>
                <View style={styles.labelRow}>
                  <MaterialIcons name="category" size={18} color={colors.secondaryBlue} />
                  <Text style={styles.fieldLabel}>Categoría</Text>
                </View>
                <Text style={styles.selectedCatHint}>
                  {selectedCategory?.name}
                </Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.catChipsRow}
              >
                {filteredCategories.map((cat) => {
                  const active = cat.id === selectedCategory?.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.catChip,
                        active && styles.catChipActive,
                      ]}
                      onPress={() => setSelectedCategoryId(cat.id)}
                    >
                      <Text style={styles.catEmoji}>{cat.emoji}</Text>
                      <Text
                        style={[
                          styles.catChipText,
                          active && styles.catChipTextActive,
                        ]}
                      >
                        {cat.shortName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Fecha y Hora */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MaterialIcons name="schedule" size={18} color={colors.secondaryBlue} />
              <Text style={styles.fieldLabel}>Fecha y Hora de Operación</Text>
            </View>
            <View style={styles.dateBox}>
              <View style={styles.labelRow}>
                <MaterialIcons name="calendar-month" size={20} color={colors.secondaryBlue} />
                <Text style={styles.dateBoxText}>
                  {formatFullDateTimeES(operationDateISO)}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setDateOffsetDays((prev) => (prev === 0 ? 1 : 0))}
              >
                <Text style={styles.changeDateText}>
                  {dateOffsetDays === 0 ? 'Cambiar a ayer' : 'Usar hoy'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Cuenta de Origen / Pago (Grid 2x2) */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelSpread}>
              <View style={styles.labelRow}>
                <MaterialIcons
                  name="account-balance-wallet"
                  size={18}
                  color={colors.secondaryBlue}
                />
                <Text style={styles.fieldLabel}>
                  {txType === 'income' ? 'Cuenta de Abono' : 'Cuenta de Origen / Pago'}
                </Text>
              </View>
              <Text style={styles.availHint}>
                Disp: {formatPEN(selectedAccount?.balance ?? 0)}
              </Text>
            </View>

            <View style={styles.accountsGrid}>
              {accounts.map((acc) => {
                const active = acc.id === selectedAccountId;
                return (
                  <TouchableOpacity
                    key={acc.id}
                    style={[
                      styles.accountGridCard,
                      active && styles.accountGridCardActive,
                    ]}
                    onPress={() => setSelectedAccountId(acc.id)}
                    activeOpacity={0.85}
                  >
                    <View
                      style={[
                        styles.accountGridIcon,
                        active
                          ? { backgroundColor: colors.navyDeep }
                          : { backgroundColor: colors.surfaceContainer },
                      ]}
                    >
                      <MaterialIcons
                        name={acc.icon as keyof typeof MaterialIcons.glyphMap}
                        size={18}
                        color={active ? colors.textOnPrimary : colors.textPrimary}
                      />
                    </View>
                    <View style={styles.accountGridInfo}>
                      <Text style={styles.accountGridName} numberOfLines={1}>
                        {acc.name}
                      </Text>
                      <Text style={styles.accountGridSub} numberOfLines={1}>
                        {acc.lastFour ? `*${acc.lastFour} · ` : ''}
                        {formatPEN(acc.balance)}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Cuenta Destino (solo en Transferencia) */}
          {txType === 'transfer' && (
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <MaterialIcons name="login" size={18} color={colors.secondaryBlue} />
                <Text style={styles.fieldLabel}>Cuenta de Destino</Text>
              </View>
              <View style={styles.accountsGrid}>
                {accounts
                  .filter((a) => a.id !== selectedAccountId)
                  .map((acc) => {
                    const active = acc.id === destinationAccountId;
                    return (
                      <TouchableOpacity
                        key={acc.id}
                        style={[
                          styles.accountGridCard,
                          active && styles.accountGridCardActive,
                        ]}
                        onPress={() => setDestinationAccountId(acc.id)}
                      >
                        <View style={styles.accountGridInfo}>
                          <Text style={styles.accountGridName} numberOfLines={1}>
                            {acc.name}
                          </Text>
                          <Text style={styles.accountGridSub} numberOfLines={1}>
                            {formatPEN(acc.balance)}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
              </View>
            </View>
          )}

          {/* Notas adicionales */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MaterialIcons name="description" size={18} color={colors.secondaryBlue} />
              <Text style={styles.fieldLabel}>Notas adicionales (Opcional)</Text>
            </View>
            <TextInput
              style={styles.notesInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="Agrega contexto, beneficiario o detalles..."
              placeholderTextColor={colors.outlineVariant}
              multiline
              numberOfLines={2}
            />
          </View>

          {/* Switch Recurrente */}
          <View style={styles.recurringCard}>
            <View style={styles.labelRow}>
              <View style={styles.recurringIcon}>
                <MaterialIcons name="sync" size={20} color={colors.secondaryBlue} />
              </View>
              <View>
                <Text style={styles.recurringTitle}>Repetir mensualmente</Text>
                <Text style={styles.recurringSub}>Movimiento recurrente automatizado</Text>
              </View>
            </View>
            <Switch
              value={isRecurring}
              onValueChange={setIsRecurring}
              trackColor={{ false: colors.surfaceContainer, true: colors.navyDeep }}
              thumbColor={colors.surfaceCard}
            />
          </View>

          {/* Comprobante de Pago */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <MaterialIcons name="receipt-long" size={18} color={colors.secondaryBlue} />
              <Text style={styles.fieldLabel}>Comprobante de Pago</Text>
            </View>
            <View style={styles.receiptCard}>
              <View style={styles.receiptLeft}>
                <View style={styles.receiptThumb}>
                  <MaterialIcons name="receipt" size={22} color={colors.secondaryBlue} />
                </View>
                <View style={styles.receiptMeta}>
                  <Text style={styles.receiptName} numberOfLines={1}>
                    {receiptName ?? 'Sin comprobante adjunto'}
                  </Text>
                  <Text style={styles.receiptSub}>
                    {receiptName ? '1.2 MB · Listo para adjuntar' : 'Opcional (boleta o ticket)'}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.receiptBtn}
                onPress={handleToggleReceipt}
              >
                <MaterialIcons name="photo-camera" size={16} color={colors.secondaryBlue} />
                <Text style={styles.receiptBtnText}>
                  {receiptName ? 'Reemplazar' : 'Adjuntar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {errorMsg && (
            <View style={styles.errorBox}>
              <MaterialIcons name="error-outline" size={18} color={colors.error} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          {/* Botón Guardar */}
          <TouchableOpacity
            style={[
              styles.saveBtn,
              txType === 'income' && { backgroundColor: colors.secondaryBlue },
              saving && { opacity: 0.75 },
            ]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.9}
          >
            {saving ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <>
                <MaterialIcons name="check-circle" size={22} color={colors.textOnPrimary} />
                <Text style={styles.saveBtnText}>Guardar Movimiento</Text>
              </>
            )}
          </TouchableOpacity>

          <InstitutionalFooter />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  subBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceLow,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceContainer,
  },
  subBarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 36,
    paddingHorizontal: 6,
  },
  subBarCancel: {
    ...typography.labelMd,
    color: colors.textSecondary,
  },
  subBarCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subBarDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.secondaryBlue,
  },
  subBarTitle: {
    ...typography.labelMd,
    color: colors.primaryInk,
    fontSize: 15,
  },
  subBarClear: {
    ...typography.labelSm,
    color: colors.secondaryBlue,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 480,
    gap: spacing.md,
  },
  segmentedWrap: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainer,
    borderRadius: radius.full,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    height: 40,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  segmentBtnActive: {
    backgroundColor: colors.navyDeep,
    ...shadows.card,
  },
  segmentBtnIncome: {
    backgroundColor: colors.secondaryBlue,
    ...shadows.card,
  },
  segmentText: {
    ...typography.labelMd,
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: colors.textOnPrimary,
  },
  amountCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
    ...shadows.card,
  },
  amountCaption: {
    ...typography.labelSm,
    color: colors.textSecondary,
    letterSpacing: 0.8,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 6,
    width: '100%',
  },
  currencyPrefix: {
    ...typography.headlineMd,
    color: colors.secondaryBlue,
    fontWeight: '700',
  },
  amountInput: {
    ...typography.displayCurrency,
    color: colors.primaryInk,
    minWidth: 160,
    textAlign: 'center',
    paddingVertical: 4,
  },
  quickAddRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  quickAddChip: {
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  quickAddText: {
    ...typography.labelSm,
    color: colors.textPrimary,
  },
  fieldGroup: {
    gap: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  labelSpread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldLabel: {
    ...typography.labelMd,
    color: colors.textPrimary,
  },
  selectedCatHint: {
    ...typography.labelSm,
    color: colors.secondaryBlue,
  },
  availHint: {
    ...typography.labelSm,
    color: colors.outline,
  },
  inputBox: {
    height: 50,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    ...shadows.card,
  },
  textInput: {
    flex: 1,
    ...typography.bodyMd,
    color: colors.textPrimary,
  },
  catChipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
    ...shadows.card,
  },
  catChipActive: {
    backgroundColor: colors.navyDeep,
  },
  catEmoji: {
    fontSize: 15,
  },
  catChipText: {
    ...typography.labelSm,
    color: colors.textSecondary,
  },
  catChipTextActive: {
    color: colors.textOnPrimary,
  },
  dateBox: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.card,
  },
  dateBoxText: {
    ...typography.bodyMd,
    color: colors.textPrimary,
  },
  changeDateText: {
    ...typography.labelSm,
    color: colors.secondaryBlue,
  },
  accountsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  accountGridCard: {
    width: '48.8%',
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    opacity: 0.85,
    ...shadows.card,
  },
  accountGridCardActive: {
    backgroundColor: colors.surfaceLow,
    borderWidth: 2,
    borderColor: colors.secondaryBlue,
    opacity: 1,
  },
  accountGridIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountGridInfo: {
    flex: 1,
  },
  accountGridName: {
    ...typography.labelSm,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  accountGridSub: {
    ...typography.footerInstitutional,
    fontSize: 10,
    textTransform: 'none',
    letterSpacing: 0,
    color: colors.outline,
  },
  notesInput: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 72,
    textAlignVertical: 'top',
    ...typography.bodyMd,
    color: colors.textPrimary,
    ...shadows.card,
  },
  recurringCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.card,
  },
  recurringIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recurringTitle: {
    ...typography.labelMd,
    color: colors.textPrimary,
  },
  recurringSub: {
    ...typography.bodySm,
    color: colors.textSecondary,
  },
  receiptCard: {
    backgroundColor: colors.surfaceLow,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  receiptLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  receiptThumb: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptMeta: {
    flex: 1,
  },
  receiptName: {
    ...typography.labelSm,
    color: colors.textPrimary,
  },
  receiptSub: {
    ...typography.footerInstitutional,
    fontSize: 10,
    textTransform: 'none',
    letterSpacing: 0,
    color: colors.outline,
  },
  receiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceCard,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.md,
    ...shadows.card,
  },
  receiptBtnText: {
    ...typography.labelSm,
    color: colors.secondaryBlue,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.errorContainer,
    padding: 12,
    borderRadius: radius.lg,
  },
  errorText: {
    ...typography.bodySm,
    color: colors.onErrorContainer,
    flex: 1,
  },
  saveBtn: {
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.navyDeep,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...shadows.hero,
  },
  saveBtnText: {
    ...typography.headlineSm,
    color: colors.textOnPrimary,
  },
});
