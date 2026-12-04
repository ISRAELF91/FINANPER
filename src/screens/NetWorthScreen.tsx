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
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import { useFinance } from '../contexts/FinanceContext';
import { AppTopHeader } from '../components/common/AppTopHeader';
import { InstitutionalFooter } from '../components/common/InstitutionalFooter';
import { ToastBanner } from '../components/common/ToastBanner';
import { AccountType } from '../types/finance';
import { RootStackParamList } from '../types/navigation';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { formatAmountNumber, formatPEN, parseCurrencyInput } from '../utils/currency';
import { formatContextDate, formatRelativeDateTime, getMonthKey } from '../utils/date';
import { calculateMonthlyTotals, calculateNetWorth } from '../utils/financeCalculations';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export function NetWorthScreen() {
  const navigation = useNavigation<NavProp>();
  const { user, updateProfile } = useAuth();
  const { accounts, transactions, savingsGoal, firestoreError, addAccount } = useFinance();

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccBalance, setNewAccBalance] = useState('');
  const [newAccType, setNewAccType] = useState<AccountType>('bank');

  const currentMonthKey = getMonthKey();
  const netWorth = useMemo(() => calculateNetWorth(accounts), [accounts]);
  const monthlyTotals = useMemo(
    () => calculateMonthlyTotals(transactions, currentMonthKey),
    [transactions, currentMonthKey]
  );

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime())
      .slice(0, 4);
  }, [transactions]);

  const goalPercent =
    savingsGoal.targetAmount > 0
      ? Math.min(100, Math.round((savingsGoal.currentAmount / savingsGoal.targetAmount) * 100))
      : 0;

  const isBalanceHidden = user?.hideBalance ?? false;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2200);
  };

  const handleToggleBalance = () => {
    void updateProfile({ hideBalance: !isBalanceHidden });
  };

  const handleCreateAccount = async () => {
    const trimmed = newAccName.trim();
    if (!trimmed) return;
    const parsedBal = parseCurrencyInput(newAccBalance);
    const metaMap: Record<
      AccountType,
      { badge: string; icon: string; color: string; bg: string }
    > = {
      bank: {
        badge: 'Banco',
        icon: 'account-balance',
        color: '#133C7A',
        bg: '#EFF4FF',
      },
      digital_wallet: {
        badge: 'Digital',
        icon: 'qr-code-2',
        color: '#9333EA',
        bg: '#FAF5FF',
      },
      cash: {
        badge: 'Efectivo',
        icon: 'payments',
        color: '#059669',
        bg: '#ECFDF5',
      },
      credit_card: {
        badge: 'Por Pagar',
        icon: 'credit-card',
        color: '#EF4444',
        bg: '#FEF2F2',
      },
    };
    const meta = metaMap[newAccType];
    try {
      await addAccount({
        name: trimmed,
        accountType: newAccType,
        badgeLabel: meta.badge,
        balance: newAccType === 'credit_card' ? -Math.abs(parsedBal) : parsedBal,
        icon: meta.icon,
        accentColor: meta.color,
        accentBg: meta.bg,
      });
      setNewAccName('');
      setNewAccBalance('');
      setAccountModalOpen(false);
      showToast('Cuenta agregada correctamente');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error al guardar cuenta');
    }
  };

  const firstName = user?.displayName?.split(' ')[0] || 'Carlos';

  return (
    <View style={styles.root}>
      <AppTopHeader
        variant="tab"
        title="FINANPER"
        onPressNotifications={() => showToast('Tus finanzas están al día')}
        onPressProfile={() => navigation.navigate('MainTabs', { screen: 'Perfil' })}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Saludo y fecha de contexto */}
          <View style={styles.greetingRow}>
            <View>
              <Text style={styles.greetingTitle}>Hola, {firstName} 👋</Text>
              <View style={styles.dateRow}>
                <MaterialIcons name="calendar-today" size={14} color={colors.secondaryBlue} />
                <Text style={styles.dateText}>{formatContextDate()}</Text>
              </View>
            </View>
            <View style={styles.statusPill}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Al día</Text>
            </View>
          </View>

          {/* Tarjeta Hero: Patrimonio Neto Total */}
          <LinearGradient
            colors={[colors.navyDeep, colors.blueClassic, colors.royalBlue]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 400 220"
              preserveAspectRatio="none"
              style={styles.heroWave}
            >
              <Path
                d="M0 160C100 120 180 200 280 140C340 100 370 120 400 90V220H0V160Z"
                fill="rgba(255,255,255,0.08)"
              />
            </Svg>

            <View style={styles.heroHeader}>
              <View style={styles.heroLabelRow}>
                <MaterialIcons name="account-balance" size={18} color={colors.primaryFixed} />
                <Text style={styles.heroLabel}>PATRIMONIO NETO TOTAL</Text>
              </View>
              <TouchableOpacity
                accessibilityLabel={isBalanceHidden ? 'Mostrar saldo' : 'Ocultar saldo'}
                onPress={handleToggleBalance}
                style={styles.eyeCircleBtn}
              >
                <MaterialIcons
                  name={isBalanceHidden ? 'visibility-off' : 'visibility'}
                  size={20}
                  color={colors.textOnPrimary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.heroAmountBlock}>
              <View style={styles.heroAmountRow}>
                <Text style={styles.heroCurrency}>S/</Text>
                <Text style={styles.heroAmount}>
                  {isBalanceHidden ? '••••••••' : formatAmountNumber(netWorth)}
                </Text>
              </View>
              <View style={styles.deltaRow}>
                <View style={styles.deltaPill}>
                  <MaterialIcons name="trending-up" size={14} color="#6EE7B7" />
                  <Text style={styles.deltaPillText}>+12.4% este mes</Text>
                </View>
                <Text style={styles.deltaSub}>
                  ({monthlyTotals.netDelta >= 0 ? '+' : ''}
                  {formatPEN(monthlyTotals.netDelta)})
                </Text>
              </View>
            </View>

            <View style={styles.heroSummaryBox}>
              <View style={styles.summaryHalf}>
                <View style={[styles.summaryIconWrap, { backgroundColor: 'rgba(16,185,129,0.22)' }]}>
                  <MaterialIcons name="arrow-downward" size={18} color="#6EE7B7" />
                </View>
                <View style={styles.summaryTextCol}>
                  <Text style={styles.summaryLabel}>Ingresos</Text>
                  <Text style={styles.summaryValue} numberOfLines={1}>
                    {isBalanceHidden ? 'S/ ••••' : formatPEN(monthlyTotals.income)}
                  </Text>
                </View>
              </View>

              <View style={styles.summaryHalf}>
                <View style={[styles.summaryIconWrap, { backgroundColor: 'rgba(244,63,94,0.22)' }]}>
                  <MaterialIcons name="arrow-upward" size={18} color="#FDA4AF" />
                </View>
                <View style={styles.summaryTextCol}>
                  <Text style={styles.summaryLabel}>Gastos</Text>
                  <Text style={styles.summaryValue} numberOfLines={1}>
                    {isBalanceHidden ? 'S/ ••••' : formatPEN(monthlyTotals.expense)}
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>

          {/* Barra de Acciones Rápidas */}
          <View style={styles.quickGrid}>
            <TouchableOpacity
              style={styles.quickItem}
              onPress={() =>
                navigation.navigate('RegisterTransaction', { initialType: 'transfer' })
              }
              activeOpacity={0.8}
            >
              <View style={[styles.quickBox, { backgroundColor: colors.surfaceLow }]}>
                <MaterialIcons name="swap-horiz" size={26} color={colors.secondaryBlue} />
              </View>
              <Text style={styles.quickLabel}>Transferir</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickItem}
              onPress={() =>
                navigation.navigate('RegisterTransaction', { initialType: 'income' })
              }
              activeOpacity={0.8}
            >
              <View style={[styles.quickBox, { backgroundColor: colors.incomeSoft }]}>
                <MaterialIcons name="add-circle" size={26} color={colors.incomeDark} />
              </View>
              <Text style={styles.quickLabel}>Ingreso</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickItem}
              onPress={() =>
                navigation.navigate('RegisterTransaction', { initialType: 'expense' })
              }
              activeOpacity={0.8}
            >
              <View style={[styles.quickBox, { backgroundColor: colors.expenseSoft }]}>
                <MaterialIcons name="remove-circle" size={26} color={colors.error} />
              </View>
              <Text style={styles.quickLabel}>Gasto</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickItem}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Analisis' })}
              activeOpacity={0.8}
            >
              <View style={[styles.quickBox, { backgroundColor: colors.surfaceLow }]}>
                <MaterialIcons name="insights" size={26} color={colors.secondaryBlue} />
              </View>
              <Text style={styles.quickLabel}>Reporte</Text>
            </TouchableOpacity>
          </View>

          {/* Sección Cuentas y Tarjetas */}
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Cuentas y Tarjetas</Text>
              <TouchableOpacity
                style={styles.sectionAction}
                onPress={() => setAccountModalOpen(true)}
              >
                <Text style={styles.sectionActionText}>Gestionar</Text>
                <MaterialIcons name="chevron-right" size={18} color={colors.secondaryBlue} />
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.accountsCarousel}
            >
              {accounts.map((acc) => {
                const isDebt = acc.balance < 0;
                return (
                  <View key={acc.id} style={styles.accountCard}>
                    <View style={styles.accountCardTop}>
                      <View
                        style={[
                          styles.accountIconBox,
                          { backgroundColor: acc.accentBg },
                        ]}
                      >
                        <MaterialIcons
                          name={acc.icon as keyof typeof MaterialIcons.glyphMap}
                          size={20}
                          color={acc.accentColor}
                        />
                      </View>
                      <View
                        style={[
                          styles.accountBadge,
                          isDebt && { backgroundColor: colors.expenseSoft },
                        ]}
                      >
                        <Text
                          style={[
                            styles.accountBadgeText,
                            isDebt && { color: colors.error },
                          ]}
                        >
                          {acc.badgeLabel}
                        </Text>
                      </View>
                    </View>
                    <View>
                      <Text style={styles.accountName} numberOfLines={1}>
                        {acc.name}
                      </Text>
                      <Text
                        style={[
                          styles.accountBalance,
                          isDebt && { color: colors.expense },
                        ]}
                        numberOfLines={1}
                      >
                        {isBalanceHidden ? 'S/ ••••' : formatPEN(acc.balance)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>

          {/* Sección Movimientos Recientes */}
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Movimientos Recientes</Text>
              <TouchableOpacity
                style={styles.sectionAction}
                onPress={() => navigation.navigate('TransactionsHistory')}
              >
                <Text style={styles.sectionActionText}>Ver todos</Text>
                <MaterialIcons name="arrow-forward" size={16} color={colors.secondaryBlue} />
              </TouchableOpacity>
            </View>

            {firestoreError ? (
              <View style={styles.emptyTxCard}>
                <MaterialIcons name="cloud-off" size={32} color={colors.error} />
                <Text style={styles.emptyTxTitle}>Sin acceso a Firestore</Text>
                <Text style={styles.emptyTxSub}>{firestoreError}</Text>
              </View>
            ) : recentTransactions.length === 0 ? (
              <View style={styles.emptyTxCard}>
                <MaterialIcons name="receipt-long" size={32} color={colors.secondaryBlue} />
                <Text style={styles.emptyTxTitle}>Aún no tienes movimientos</Text>
                <Text style={styles.emptyTxSub}>
                  Registra tu primer ingreso o gasto para verlo sincronizado aquí.
                </Text>
                <TouchableOpacity
                  style={styles.emptyTxBtn}
                  onPress={() =>
                    navigation.navigate('RegisterTransaction', { initialType: 'expense' })
                  }
                >
                  <Text style={styles.emptyTxBtnText}>+ Registrar movimiento</Text>
                </TouchableOpacity>
              </View>
            ) : (
            <View style={styles.txList}>
              {recentTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <TouchableOpacity
                    key={tx.id}
                    style={styles.txRow}
                    onPress={() =>
                      navigation.navigate('TransactionConfirmation', {
                        transaction: tx,
                        isNew: false,
                      })
                    }
                    activeOpacity={0.8}
                  >
                    <View style={styles.txLeft}>
                      <View
                        style={[
                          styles.txIconCircle,
                          { backgroundColor: tx.categoryBgColor || colors.surfaceLow },
                        ]}
                      >
                        <MaterialIcons
                          name={tx.categoryIcon as keyof typeof MaterialIcons.glyphMap}
                          size={22}
                          color={tx.categoryColor || colors.secondaryBlue}
                        />
                      </View>
                      <View style={styles.txInfo}>
                        <Text style={styles.txConcept} numberOfLines={1}>
                          {tx.concept}
                        </Text>
                        <Text style={styles.txMeta} numberOfLines={1}>
                          {tx.categoryName} · {formatRelativeDateTime(tx.dateISO)}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.txRight}>
                      <Text
                        style={[
                          styles.txAmount,
                          isIncome && { color: colors.income },
                        ]}
                      >
                        {formatPEN(tx.amount, {
                          showSign: true,
                          isExpense: tx.type !== 'income',
                        })}
                      </Text>
                      <Text
                        style={[
                          styles.txAccountSub,
                          isIncome && { color: colors.incomeDark },
                        ]}
                        numberOfLines={1}
                      >
                        {isIncome ? 'Abonado' : tx.accountName}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
            )}
          </View>

          {/* Meta de Ahorro */}
          <View style={styles.goalCard}>
            <View style={styles.goalIconWrap}>
              <MaterialIcons
                name="savings"
                size={20}
                color={colors.onSecondaryContainer}
              />
            </View>
            <View style={styles.goalCenter}>
              <Text style={styles.goalTitle}>{savingsGoal.title}</Text>
              <View style={styles.goalTrack}>
                <View style={[styles.goalFill, { width: `${goalPercent}%` }]} />
              </View>
            </View>
            <Text style={styles.goalPct}>{goalPercent}%</Text>
          </View>

          <InstitutionalFooter />
        </View>
      </ScrollView>

      <ToastBanner visible={Boolean(toastMsg)} message={toastMsg ?? ''} />

      {/* Modal Agregar Cuenta */}
      <Modal
        visible={accountModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAccountModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Agregar Cuenta o Billetera</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ej. BBVA Ahorros, Yape..."
              placeholderTextColor={colors.outlineVariant}
              value={newAccName}
              onChangeText={setNewAccName}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Saldo inicial en S/ (ej. 1500.00)"
              placeholderTextColor={colors.outlineVariant}
              keyboardType="decimal-pad"
              value={newAccBalance}
              onChangeText={setNewAccBalance}
            />
            <View style={styles.typeChipsRow}>
              {(
                [
                  { id: 'bank', label: 'Banco' },
                  { id: 'digital_wallet', label: 'Digital' },
                  { id: 'cash', label: 'Efectivo' },
                  { id: 'credit_card', label: 'Crédito' },
                ] as { id: AccountType; label: string }[]
              ).map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.typeChip,
                    newAccType === item.id && styles.typeChipActive,
                  ]}
                  onPress={() => setNewAccType(item.id)}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      newAccType === item.id && styles.typeChipTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setAccountModalOpen(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSave} onPress={handleCreateAccount}>
                <Text style={styles.modalSaveText}>Guardar Cuenta</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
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
    gap: spacing.lg,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greetingTitle: {
    ...typography.headlineMd,
    color: colors.primaryInk,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  dateText: {
    ...typography.bodySm,
    color: colors.textSecondary,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    ...shadows.card,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.income,
  },
  statusText: {
    ...typography.labelSm,
    color: colors.secondaryBlue,
  },
  heroCard: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    overflow: 'hidden',
    gap: spacing.md,
    ...shadows.hero,
  },
  heroWave: {
    position: 'absolute',
    inset: 0,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroLabel: {
    ...typography.labelMd,
    color: colors.primaryFixed,
    letterSpacing: 0.6,
  },
  eyeCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroAmountBlock: {
    gap: 4,
  },
  heroAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  heroCurrency: {
    ...typography.headlineSm,
    color: colors.primaryFixed,
    fontWeight: '700',
  },
  heroAmount: {
    ...typography.displayCurrency,
    color: colors.textOnPrimary,
  },
  deltaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deltaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16,185,129,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  deltaPillText: {
    ...typography.labelSm,
    color: '#A7F3D0',
  },
  deltaSub: {
    ...typography.bodySm,
    color: colors.surfaceHighest,
  },
  heroSummaryBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.lg,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  summaryHalf: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  summaryIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTextCol: {
    flex: 1,
  },
  summaryLabel: {
    ...typography.labelSm,
    color: colors.surfaceHighest,
  },
  summaryValue: {
    ...typography.labelMd,
    color: colors.textOnPrimary,
  },
  quickGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  quickItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  quickBox: {
    width: 56,
    height: 56,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  quickLabel: {
    ...typography.labelSm,
    color: colors.textSecondary,
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...typography.headlineSm,
    color: colors.primaryInk,
  },
  sectionAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minHeight: 36,
  },
  sectionActionText: {
    ...typography.labelMd,
    color: colors.secondaryBlue,
  },
  accountsCarousel: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  accountCard: {
    width: 205,
    height: 126,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.md,
    justifyContent: 'space-between',
    ...shadows.card,
  },
  accountCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  accountIconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountBadge: {
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  accountBadgeText: {
    ...typography.labelSm,
    color: colors.secondaryBlue,
  },
  accountName: {
    ...typography.bodySm,
    color: colors.textSecondary,
  },
  accountBalance: {
    ...typography.headlineSm,
    color: colors.primaryInk,
    fontWeight: '700',
  },
  txList: {
    gap: 8,
  },
  emptyTxCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    gap: 6,
    ...shadows.card,
  },
  emptyTxTitle: {
    ...typography.labelMd,
    fontSize: 15,
    color: colors.primaryInk,
  },
  emptyTxSub: {
    ...typography.bodySm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  emptyTxBtn: {
    marginTop: 6,
    backgroundColor: colors.navyDeep,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.full,
  },
  emptyTxBtnText: {
    ...typography.labelSm,
    color: colors.textOnPrimary,
  },
  txRow: {
    minHeight: 68,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.card,
  },
  txLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 8,
  },
  txIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txInfo: {
    flex: 1,
  },
  txConcept: {
    ...typography.bodyLg,
    fontSize: 15,
    fontWeight: '600',
    color: colors.primaryInk,
  },
  txMeta: {
    ...typography.bodySm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  txRight: {
    alignItems: 'flex-end',
  },
  txAmount: {
    ...typography.labelMd,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  txAccountSub: {
    ...typography.footerInstitutional,
    fontSize: 10,
    textTransform: 'none',
    letterSpacing: 0,
    color: colors.outline,
    marginTop: 2,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surfaceLow,
    borderRadius: radius.xl,
    padding: 14,
  },
  goalIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalCenter: {
    flex: 1,
    gap: 6,
  },
  goalTitle: {
    ...typography.labelMd,
    color: colors.primaryInk,
  },
  goalTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceHigh,
    overflow: 'hidden',
  },
  goalFill: {
    height: '100%',
    backgroundColor: colors.secondaryBlue,
    borderRadius: 3,
  },
  goalPct: {
    ...typography.labelSm,
    color: colors.secondaryBlue,
    fontWeight: '700',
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
  typeChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceLow,
  },
  typeChipActive: {
    backgroundColor: colors.navyDeep,
  },
  typeChipText: {
    ...typography.labelSm,
    color: colors.textSecondary,
  },
  typeChipTextActive: {
    color: colors.textOnPrimary,
  },
  modalBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  modalCancel: {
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
  modalSave: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.navyDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSaveText: {
    ...typography.labelMd,
    color: colors.textOnPrimary,
  },
});
