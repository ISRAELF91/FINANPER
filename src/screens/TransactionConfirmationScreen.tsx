import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFinance } from '../contexts/FinanceContext';
import { AppTopHeader } from '../components/common/AppTopHeader';
import { InstitutionalFooter } from '../components/common/InstitutionalFooter';
import { ToastBanner } from '../components/common/ToastBanner';
import { RootStackParamList } from '../types/navigation';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { formatAmountNumber, formatPEN } from '../utils/currency';
import { formatFullDateTimeES } from '../utils/date';
import { calculateBudgetStatuses } from '../utils/financeCalculations';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'TransactionConfirmation'>;
type RouteProps = RouteProp<RootStackParamList, 'TransactionConfirmation'>;

export function TransactionConfirmationScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteProps>();
  const { transaction, isNew = true } = route.params;
  const { budgets, transactions } = useFinance();

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const budgetImpact = useMemo(() => {
    if (transaction.type !== 'expense') return null;
    const { items } = calculateBudgetStatuses(budgets, transactions, transaction.monthKey);
    return items.find((item) => item.budget.categoryId === transaction.categoryId) ?? null;
  }, [budgets, transactions, transaction]);

  const isIncome = transaction.type === 'income';

  const handleShare = async () => {
    const sign = isIncome ? '+' : '-';
    const text = `Comprobante FINANPER (${transaction.referenceCode}): ${transaction.concept} por ${sign} ${formatPEN(transaction.amount)} en ${transaction.accountName}.`;
    try {
      await Share.share({
        title: 'Comprobante FINANPER',
        message: text,
      });
    } catch {
      setToastMsg('Comprobante listo para compartir');
      setTimeout(() => setToastMsg(null), 2200);
    }
  };

  return (
    <View style={styles.root}>
      <AppTopHeader
        variant="stack"
        title="Detalle de Transacción"
        onBack={() => navigation.goBack()}
        onPressProfile={() => navigation.navigate('MainTabs', { screen: 'Perfil' })}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Banner de Celebración */}
          <View style={styles.banner}>
            <View style={styles.checkOuter}>
              <View style={styles.checkInner}>
                <MaterialIcons name="check" size={32} color={colors.textOnPrimary} />
              </View>
            </View>
            <View style={styles.successPill}>
              <View style={styles.successDot} />
              <Text style={styles.successPillText}>
                {isNew ? 'Registro Exitoso' : 'Movimiento Verificado'}
              </Text>
            </View>
            <Text style={styles.bannerTitle}>
              {isNew ? '¡Movimiento Registrado!' : 'Comprobante Digital'}
            </Text>
            <Text style={styles.bannerSubtitle}>
              {isNew
                ? 'La transacción se aplicó a tu saldo de inmediato.'
                : 'Detalle completo de la operación sincronizada.'}
            </Text>
          </View>

          {/* Tarjeta Ticket Digital */}
          <View style={styles.ticketCard}>
            <View style={styles.ticketTop}>
              <View
                style={[
                  styles.categoryBadge,
                  isIncome && { backgroundColor: colors.incomeSoft },
                ]}
              >
                <MaterialIcons
                  name={transaction.categoryIcon as keyof typeof MaterialIcons.glyphMap}
                  size={15}
                  color={isIncome ? colors.incomeDark : colors.onErrorContainer}
                />
                <Text
                  style={[
                    styles.categoryBadgeText,
                    isIncome && { color: colors.incomeDark },
                  ]}
                >
                  {transaction.categoryName}
                </Text>
              </View>

              <View style={styles.ticketAmountRow}>
                <Text
                  style={[
                    styles.ticketSign,
                    isIncome && { color: colors.income },
                  ]}
                >
                  {isIncome ? '+ S/' : '- S/'}
                </Text>
                <Text style={styles.ticketAmount}>
                  {formatAmountNumber(transaction.amount)}
                </Text>
              </View>
              <Text style={styles.ticketConcept}>{transaction.concept}</Text>
            </View>

            {/* Perforación lateral del Ticket */}
            <View style={styles.perforationRow}>
              <View style={styles.notchLeft} />
              <View style={styles.perforationLine} />
              <View style={styles.notchRight} />
            </View>

            {/* Grilla de Detalles */}
            <View style={styles.detailsGrid}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>ID Transacción</Text>
                <Text style={styles.detailValue}>{transaction.referenceCode}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  {isIncome ? 'Cuenta abonada' : 'Cuenta debitada'}
                </Text>
                <View style={styles.accountValueRow}>
                  <MaterialIcons name="credit-card" size={16} color={colors.secondaryBlue} />
                  <Text style={styles.detailValue}>{transaction.accountName}</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Nuevo saldo disponible</Text>
                <Text style={[styles.detailValue, { color: colors.primaryInk, fontWeight: '700' }]}>
                  {formatPEN(transaction.balanceAfter)}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Categoría</Text>
                <View style={styles.accountValueRow}>
                  <View
                    style={[
                      styles.catDot,
                      { backgroundColor: transaction.categoryColor || colors.warning },
                    ]}
                  />
                  <Text style={styles.detailValue}>{transaction.categoryName}</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Fecha y Hora</Text>
                <Text style={styles.detailValue}>
                  {formatFullDateTimeES(transaction.dateISO)}
                </Text>
              </View>

              {transaction.receiptName && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Comprobante</Text>
                  <Text style={styles.detailValueMono}>{transaction.receiptName}</Text>
                </View>
              )}
            </View>

            {/* Banda inferior FINANPER PAY */}
            <View style={styles.ticketFooter}>
              <View style={styles.accountValueRow}>
                <MaterialIcons name="verified-user" size={16} color={colors.income} />
                <Text style={styles.ticketFooterSecurity}>CIFRADO BANCARIO SEGURO</Text>
              </View>
              <Text style={styles.ticketFooterBrand}>FINANPER PAY</Text>
            </View>
          </View>

          {/* Widget Impacto en Presupuesto */}
          {budgetImpact && (
            <View
              style={[
                styles.impactCard,
                budgetImpact.status === 'exceeded' && { backgroundColor: colors.errorContainer },
              ]}
            >
              <View style={styles.impactHeader}>
                <View style={styles.accountValueRow}>
                  <MaterialIcons
                    name="warning"
                    size={18}
                    color={
                      budgetImpact.status === 'exceeded'
                        ? colors.error
                        : colors.warningDark
                    }
                  />
                  <Text
                    style={[
                      styles.impactTitle,
                      budgetImpact.status === 'exceeded' && { color: colors.onErrorContainer },
                    ]}
                  >
                    Impacto en Presupuesto
                  </Text>
                </View>
                <View style={styles.impactBadge}>
                  <Text style={styles.impactBadgeText}>
                    {budgetImpact.percentage.toFixed(1)}%
                  </Text>
                </View>
              </View>

              <Text style={styles.impactDesc}>
                Has utilizado {formatPEN(budgetImpact.spentAmount)} de tu cupo de{' '}
                {formatPEN(budgetImpact.budget.limitAmount)} en{' '}
                {budgetImpact.budget.categoryName}.
              </Text>

              <View style={styles.impactTrack}>
                <View
                  style={[
                    styles.impactFill,
                    {
                      width: `${Math.min(100, budgetImpact.percentage)}%`,
                      backgroundColor:
                        budgetImpact.status === 'exceeded'
                          ? colors.error
                          : colors.warningDark,
                    },
                  ]}
                />
              </View>

              <View style={styles.impactBottom}>
                <Text style={styles.impactHint}>
                  {budgetImpact.status === 'exceeded'
                    ? 'Límite mensual superado'
                    : budgetImpact.status === 'warning'
                      ? 'Casi al límite mensual'
                      : 'Dentro de tu límite mensual'}
                </Text>
                <Text style={styles.impactRemaining}>
                  {budgetImpact.remainingAmount >= 0
                    ? `Saldo restante: ${formatPEN(budgetImpact.remainingAmount)}`
                    : `Excedido por: ${formatPEN(Math.abs(budgetImpact.remainingAmount))}`}
                </Text>
              </View>
            </View>
          )}

          {/* Botones CTA */}
          <View style={styles.ctaGroup}>
            <TouchableOpacity
              style={styles.primaryCta}
              onPress={() =>
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'MainTabs', params: { screen: 'Inicio' } }],
                })
              }
              activeOpacity={0.9}
            >
              <MaterialIcons name="space-dashboard" size={20} color={colors.textOnPrimary} />
              <Text style={styles.primaryCtaText}>Ver en Inicio / Dashboard</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryCta}
              onPress={() =>
                navigation.replace('RegisterTransaction', { initialType: 'expense' })
              }
              activeOpacity={0.85}
            >
              <MaterialIcons name="add-circle-outline" size={20} color={colors.secondaryBlue} />
              <Text style={styles.secondaryCtaText}>Registrar otro movimiento</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tertiaryCta}
              onPress={handleShare}
              activeOpacity={0.75}
            >
              <MaterialIcons name="share" size={18} color={colors.secondaryBlue} />
              <Text style={styles.tertiaryCtaText}>Compartir comprobante</Text>
            </TouchableOpacity>
          </View>

          <InstitutionalFooter />
        </View>
      </ScrollView>

      <ToastBanner visible={Boolean(toastMsg)} message={toastMsg ?? ''} />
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
  },
  banner: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  checkOuter: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.incomeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  checkInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.income,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.floating,
  },
  successPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.incomeSoft,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.full,
    marginBottom: 6,
  },
  successDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.income,
  },
  successPillText: {
    ...typography.labelSm,
    color: colors.incomeDark,
  },
  bannerTitle: {
    ...typography.headlineMd,
    color: colors.primaryInk,
  },
  bannerSubtitle: {
    ...typography.bodySm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  ticketCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...shadows.floating,
  },
  ticketTop: {
    backgroundColor: colors.surfaceLow,
    padding: spacing.lg,
    alignItems: 'center',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.errorContainer,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.full,
    marginBottom: spacing.xs,
  },
  categoryBadgeText: {
    ...typography.labelSm,
    color: colors.onErrorContainer,
  },
  ticketAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 4,
  },
  ticketSign: {
    ...typography.headlineSm,
    color: colors.error,
    fontWeight: '700',
  },
  ticketAmount: {
    ...typography.displayCurrency,
    color: colors.textPrimary,
  },
  ticketConcept: {
    ...typography.bodySm,
    color: colors.textSecondary,
    marginTop: 4,
  },
  perforationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceCard,
  },
  notchLeft: {
    width: 14,
    height: 28,
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
    backgroundColor: colors.background,
  },
  perforationLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderNeutral,
    marginHorizontal: 8,
  },
  notchRight: {
    width: 14,
    height: 28,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    backgroundColor: colors.background,
  },
  detailsGrid: {
    padding: spacing.lg,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  detailLabel: {
    ...typography.bodySm,
    color: colors.outline,
  },
  detailValue: {
    ...typography.labelMd,
    color: colors.textPrimary,
    textAlign: 'right',
  },
  detailValueMono: {
    ...typography.labelMd,
    color: colors.textPrimary,
    fontFamily: 'monospace',
  },
  accountValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  catDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  ticketFooter: {
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ticketFooterSecurity: {
    ...typography.footerInstitutional,
    color: colors.textSecondary,
  },
  ticketFooterBrand: {
    ...typography.footerInstitutional,
    color: colors.outline,
  },
  impactCard: {
    marginTop: spacing.md,
    backgroundColor: colors.warningSoft,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: 8,
    ...shadows.card,
  },
  impactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  impactTitle: {
    ...typography.labelMd,
    color: '#78350F',
  },
  impactBadge: {
    backgroundColor: colors.warningBorder,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  impactBadgeText: {
    ...typography.labelSm,
    color: '#78350F',
    fontWeight: '700',
  },
  impactDesc: {
    ...typography.bodySm,
    color: '#78350F',
  },
  impactTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.warningBorder,
    overflow: 'hidden',
  },
  impactFill: {
    height: '100%',
    borderRadius: 5,
  },
  impactBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  impactHint: {
    ...typography.footerInstitutional,
    fontSize: 10,
    textTransform: 'none',
    letterSpacing: 0,
    color: colors.warningDark,
  },
  impactRemaining: {
    ...typography.labelSm,
    color: '#78350F',
    fontWeight: '700',
  },
  ctaGroup: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  primaryCta: {
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.navyDeep,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...shadows.floating,
  },
  primaryCtaText: {
    ...typography.labelMd,
    fontSize: 15,
    color: colors.textOnPrimary,
  },
  secondaryCta: {
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceCard,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...shadows.card,
  },
  secondaryCtaText: {
    ...typography.labelMd,
    fontSize: 15,
    color: colors.secondaryBlue,
  },
  tertiaryCta: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tertiaryCtaText: {
    ...typography.labelMd,
    color: colors.secondaryBlue,
  },
});
