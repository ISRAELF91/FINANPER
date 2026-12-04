import React, { useMemo, useState } from 'react';
import {
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFinance } from '../contexts/FinanceContext';
import { AppTopHeader } from '../components/common/AppTopHeader';
import { InstitutionalFooter } from '../components/common/InstitutionalFooter';
import { ToastBanner } from '../components/common/ToastBanner';
import { AnalysisPeriod } from '../types/finance';
import { RootStackParamList } from '../types/navigation';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { formatAmountNumber, formatPEN } from '../utils/currency';
import { getDaysInMonth, getMonthKey, getMonthNameOnly } from '../utils/date';
import {
  buildExpenseBreakdown,
  filterTransactionsByPeriod,
} from '../utils/financeCalculations';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const DONUT_RADIUS = 74;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export function ExpenseAnalysisScreen() {
  const navigation = useNavigation<NavProp>();
  const { transactions } = useFinance();

  const currentMonthKey = getMonthKey();
  const monthName = getMonthNameOnly(currentMonthKey);
  const currentYear = currentMonthKey.slice(0, 4);

  const [period, setPeriod] = useState<AnalysisPeriod>('month');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const periodTransactions = useMemo(
    () => filterTransactionsByPeriod(transactions, period, currentMonthKey),
    [transactions, period, currentMonthKey]
  );

  const { totalExpense, items } = useMemo(
    () => buildExpenseBreakdown(periodTransactions),
    [periodTransactions]
  );

  const selectedItem = useMemo(
    () => items.find((i) => i.categoryId === selectedCategoryId) ?? null,
    [items, selectedCategoryId]
  );

  const donutSegments = useMemo(() => {
    let accumulated = 0;
    return items.map((item) => {
      const fraction = totalExpense > 0 ? item.amount / totalExpense : 0;
      const strokeLength = fraction * DONUT_CIRCUMFERENCE;
      const offset = -accumulated;
      accumulated += strokeLength;
      return {
        ...item,
        strokeLength,
        offset,
      };
    });
  }, [items, totalExpense]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2400);
  };

  const handleExport = async (kind: 'pdf' | 'excel') => {
    const summaryLines = items
      .map((i) => `${i.categoryName}: ${formatPEN(i.amount)} (${i.percentage}%)`)
      .join('\n');

    if (kind === 'excel' && Platform.OS === 'web' && typeof document !== 'undefined') {
      const csvRows = [
        'Categoria,Monto_PEN,Porcentaje,Transacciones',
        ...items.map(
          (i) =>
            `"${i.categoryName}",${i.amount.toFixed(2)},${i.percentage}%,${i.transactionCount}`
        ),
      ].join('\n');
      const blob = new Blob([csvRows], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `FINANPER_Analisis_${currentMonthKey}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      showToast('Archivo Excel (.csv) descargado');
      return;
    }

    try {
      await Share.share({
        title: `Reporte FINANPER (${monthName})`,
        message: `Análisis de Gastos FINANPER\nTotal: ${formatPEN(totalExpense)}\n\n${summaryLines}`,
      });
    } catch {
      // Ignorar cancelación de compartir
    }
    showToast(
      kind === 'pdf'
        ? `Exportando PDF de ${monthName}...`
        : 'Generando libro Excel (.csv)...'
    );
  };

  const periodLabel =
    period === 'week'
      ? 'los últimos 7 días'
      : period === 'month'
        ? monthName
        : period === 'year'
          ? `el año ${currentYear}`
          : 'el período completo';

  const daysLabel =
    period === 'week'
      ? '7 días'
      : period === 'month'
        ? `${getDaysInMonth(currentMonthKey)} días`
        : period === 'year'
          ? '365 días'
          : 'Todo';

  return (
    <View style={styles.root}>
      <AppTopHeader
        variant="tab"
        title="FINANPER"
        onPressNotifications={() => showToast('Análisis actualizado al instante')}
        onPressProfile={() => navigation.navigate('MainTabs', { screen: 'Perfil' })}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Encabezado */}
          <View style={styles.sectionTop}>
            <View>
              <Text style={styles.overline}>REPORTE FINANCIERO</Text>
              <Text style={styles.pageTitle}>Análisis de Gastos</Text>
            </View>
            <TouchableOpacity
              accessibilityLabel="Exportar reporte"
              style={styles.exportIconBtn}
              onPress={() => handleExport('pdf')}
            >
              <MaterialIcons name="ios-share" size={20} color={colors.secondaryBlue} />
            </TouchableOpacity>
          </View>

          {/* Selector de Período */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pillsRow}
          >
            {(
              [
                { id: 'week', label: 'Semana' },
                { id: 'month', label: `Mes Actual (${monthName})` },
                { id: 'year', label: `Año ${currentYear}` },
                { id: 'custom', label: 'Personalizado' },
              ] as { id: AnalysisPeriod; label: string }[]
            ).map((p) => {
              const active = period === p.id;
              return (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.periodPill, active && styles.periodPillActive]}
                  onPress={() => {
                    setPeriod(p.id);
                    setSelectedCategoryId(null);
                  }}
                >
                  {p.id === 'custom' && (
                    <MaterialIcons
                      name="tune"
                      size={15}
                      color={active ? colors.textOnPrimary : colors.textSecondary}
                    />
                  )}
                  <Text
                    style={[
                      styles.periodPillText,
                      active && styles.periodPillTextActive,
                    ]}
                  >
                    {p.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Tarjeta Total Gastado */}
          <LinearGradient
            colors={[colors.navyDeep, colors.secondaryBlue, colors.navyDeep]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.totalCard}
          >
            <View style={styles.totalHeader}>
              <View style={styles.totalLabelRow}>
                <View style={styles.totalDot} />
                <Text style={styles.totalLabel}>
                  TOTAL GASTADO EN {periodLabel.toUpperCase()}
                </Text>
              </View>
              <View style={styles.daysBadge}>
                <Text style={styles.daysBadgeText}>{daysLabel}</Text>
              </View>
            </View>

            <View style={styles.totalAmountRow}>
              <Text style={styles.totalCurrency}>S/</Text>
              <Text style={styles.totalAmount}>{formatAmountNumber(totalExpense)}</Text>
            </View>

            <View style={styles.compareRow}>
              <View style={styles.comparePill}>
                <MaterialIcons
                  name="trending-down"
                  size={15}
                  color={colors.secondaryFixedDim}
                />
                <Text style={styles.comparePillText}>14% menos</Text>
              </View>
              <Text style={styles.compareSub} numberOfLines={1}>
                Ahorro estimado de S/ 580.00 vs período previo
              </Text>
            </View>
          </LinearGradient>

          {/* Gráfico de Dona Interactivo */}
          <View style={styles.donutCard}>
            <View style={styles.donutHeader}>
              <View>
                <Text style={styles.cardTitle}>Distribución Porcentual</Text>
                <Text style={styles.cardSub}>
                  Toca una categoría para inspeccionar su detalle
                </Text>
              </View>
              <View style={styles.pieBadge}>
                <MaterialIcons name="pie-chart" size={18} color={colors.secondaryBlue} />
              </View>
            </View>

            {items.length === 0 ? (
              <View style={styles.emptyDonut}>
                <MaterialIcons name="donut-large" size={48} color={colors.outlineVariant} />
                <Text style={styles.emptyDonutText}>
                  No existen gastos registrados en este período.
                </Text>
              </View>
            ) : (
              <>
                <View style={styles.donutContainer}>
                  <Svg
                    width={216}
                    height={216}
                    viewBox="0 0 180 180"
                    style={{ transform: [{ rotate: '-90deg' }] }}
                  >
                    <Circle
                      cx={90}
                      cy={90}
                      r={DONUT_RADIUS}
                      fill="transparent"
                      stroke={colors.surfaceLow}
                      strokeWidth={18}
                    />
                    {donutSegments.map((seg) => {
                      const isSelected = selectedCategoryId === seg.categoryId;
                      const dimmed = selectedCategoryId !== null && !isSelected;
                      const nativePressProps =
                        Platform.OS === 'web'
                          ? {}
                          : {
                              onPress: () =>
                                setSelectedCategoryId((prev) =>
                                  prev === seg.categoryId ? null : seg.categoryId
                                ),
                            };
                      return (
                        <Circle
                          key={seg.categoryId}
                          cx={90}
                          cy={90}
                          r={DONUT_RADIUS}
                          fill="transparent"
                          stroke={seg.color}
                          strokeWidth={isSelected ? 22 : 18}
                          strokeDasharray={`${seg.strokeLength} ${DONUT_CIRCUMFERENCE}`}
                          strokeDashoffset={seg.offset}
                          strokeLinecap="butt"
                          opacity={dimmed ? 0.35 : 1}
                          {...nativePressProps}
                        />
                      );
                    })}
                  </Svg>

                  <View pointerEvents="none" style={styles.donutCenter}>
                    <Text style={styles.donutCenterLabel}>
                      {selectedItem ? `${selectedItem.percentage}% DEL TOTAL` : 'GASTOS TOTALES'}
                    </Text>
                    <Text style={styles.donutCenterAmount}>
                      {formatPEN(selectedItem ? selectedItem.amount : totalExpense)}
                    </Text>
                    <Text style={styles.donutCenterSub} numberOfLines={1}>
                      {selectedItem ? selectedItem.categoryName : `${monthName} ${currentYear}`}
                    </Text>
                  </View>
                </View>

                <View style={styles.legendWrap}>
                  {items.map((item) => {
                    const active = selectedCategoryId === item.categoryId;
                    return (
                      <TouchableOpacity
                        key={item.categoryId}
                        style={[styles.legendPill, active && styles.legendPillActive]}
                        onPress={() =>
                          setSelectedCategoryId((prev) =>
                            prev === item.categoryId ? null : item.categoryId
                          )
                        }
                      >
                        <View
                          style={[styles.legendDot, { backgroundColor: item.color }]}
                        />
                        <Text style={styles.legendText}>
                          {item.categoryName.split(' ')[0]} {item.percentage}%
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}
          </View>

          {/* Desglose Detallado */}
          <View style={styles.breakdownSection}>
            <View style={styles.breakdownHeader}>
              <Text style={styles.cardTitle}>Desglose Detallado</Text>
              <Text style={styles.breakdownCount}>{items.length} Categorías</Text>
            </View>

            <View style={styles.breakdownList}>
              {items.map((item) => {
                const active = selectedCategoryId === item.categoryId;
                return (
                  <TouchableOpacity
                    key={item.categoryId}
                    style={[styles.catCard, active && styles.catCardActive]}
                    onPress={() => {
                      setSelectedCategoryId(item.categoryId);
                      showToast(`Categoría: ${item.categoryName}`);
                    }}
                    activeOpacity={0.85}
                  >
                    <View style={styles.catCardTop}>
                      <View style={styles.catCardLeft}>
                        <View
                          style={[
                            styles.catIconBox,
                            { backgroundColor: item.bgColor },
                          ]}
                        >
                          <MaterialIcons
                            name={item.categoryIcon as keyof typeof MaterialIcons.glyphMap}
                            size={20}
                            color={item.color}
                          />
                        </View>
                        <View style={styles.catTextCol}>
                          <Text style={styles.catName} numberOfLines={1}>
                            {item.categoryName}
                          </Text>
                          <Text style={styles.catCount}>
                            {item.transactionCount}{' '}
                            {item.transactionCount === 1 ? 'movimiento' : 'movimientos'}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.catCardRight}>
                        <Text style={styles.catAmount}>- {formatPEN(item.amount)}</Text>
                        <Text style={[styles.catPct, { color: item.color }]}>
                          {item.percentage}%
                        </Text>
                      </View>
                    </View>

                    <View style={styles.catTrack}>
                      <View
                        style={[
                          styles.catFill,
                          { width: `${item.percentage}%`, backgroundColor: item.color },
                        ]}
                      />
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Reporte Consolidado */}
          <View style={styles.exportBlock}>
            <View style={styles.exportHeader}>
              <View style={styles.exportDocIcon}>
                <MaterialIcons name="description" size={22} color={colors.secondaryBlue} />
              </View>
              <View style={styles.exportTextCol}>
                <Text style={styles.cardTitle}>Reporte Consolidado</Text>
                <Text style={styles.cardSub}>
                  Descarga el estado contable certificado para sustentos personales o académicos.
                </Text>
              </View>
            </View>

            <View style={styles.exportBtnsRow}>
              <TouchableOpacity
                style={styles.pdfBtn}
                onPress={() => handleExport('pdf')}
                activeOpacity={0.85}
              >
                <MaterialIcons name="picture-as-pdf" size={18} color={colors.textOnPrimary} />
                <Text style={styles.pdfBtnText}>Exportar PDF</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.excelBtn}
                onPress={() => handleExport('excel')}
                activeOpacity={0.85}
              >
                <MaterialIcons name="table-view" size={18} color={colors.income} />
                <Text style={styles.excelBtnText}>Exportar Excel</Text>
              </TouchableOpacity>
            </View>
          </View>

          <InstitutionalFooter />
        </View>
      </ScrollView>

      <ToastBanner visible={Boolean(toastMsg)} message={toastMsg ?? ''} />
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
  sectionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overline: {
    ...typography.labelSm,
    color: colors.secondaryBlue,
    letterSpacing: 0.8,
  },
  pageTitle: { ...typography.headlineMd, color: colors.textPrimary },
  exportIconBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillsRow: { gap: spacing.xs, paddingVertical: 2 },
  periodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceLow,
  },
  periodPillActive: { backgroundColor: colors.navyDeep, ...shadows.card },
  periodPillText: { ...typography.labelMd, color: colors.textSecondary },
  periodPillTextActive: { color: colors.textOnPrimary },
  totalCard: {
    borderRadius: radius.xl,
    padding: spacing.margin,
    gap: spacing.sm,
    ...shadows.hero,
  },
  totalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  totalLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  totalDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.secondaryContainer,
  },
  totalLabel: {
    ...typography.labelSm,
    color: colors.secondaryFixedDim,
    letterSpacing: 0.5,
  },
  daysBadge: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  daysBadgeText: { ...typography.labelSm, color: colors.textOnPrimary },
  totalAmountRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  totalCurrency: {
    ...typography.headlineSm,
    color: colors.secondaryFixedDim,
    fontWeight: '700',
  },
  totalAmount: { ...typography.displayCurrency, color: colors.textOnPrimary },
  compareRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  comparePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  comparePillText: { ...typography.labelSm, color: colors.textOnPrimary },
  compareSub: { ...typography.bodySm, color: colors.secondaryFixedDim, flex: 1 },
  donutCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.margin,
    alignItems: 'center',
    ...shadows.floating,
  },
  donutHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  cardTitle: { ...typography.headlineSm, color: colors.textPrimary },
  cardSub: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  pieBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutContainer: {
    width: 216,
    height: 216,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.xs,
  },
  donutCenter: {
    position: 'absolute',
    width: 126,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutCenterLabel: {
    ...typography.labelSm,
    fontSize: 10,
    color: colors.outline,
    textAlign: 'center',
  },
  donutCenterAmount: {
    ...typography.headlineSm,
    color: colors.primaryInk,
    fontWeight: '700',
    marginTop: 2,
  },
  donutCenterSub: {
    ...typography.bodySm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  emptyDonut: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyDonutText: { ...typography.bodySm, color: colors.textSecondary },
  legendWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  legendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  legendPillActive: {
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.secondaryBlue,
  },
  legendDot: { width: 9, height: 9, borderRadius: 5 },
  legendText: { ...typography.bodySm, color: colors.textPrimary },
  breakdownSection: { gap: spacing.sm },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  breakdownCount: { ...typography.labelSm, color: colors.secondaryBlue },
  breakdownList: { gap: 8 },
  catCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 10,
    ...shadows.card,
  },
  catCardActive: {
    borderWidth: 1.5,
    borderColor: colors.royalBlue,
  },
  catCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  catCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  catIconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTextCol: { flex: 1 },
  catName: { ...typography.labelMd, fontSize: 14, color: colors.textPrimary },
  catCount: { ...typography.bodySm, color: colors.outline },
  catCardRight: { alignItems: 'flex-end' },
  catAmount: { ...typography.headlineSm, fontSize: 16, color: colors.primaryInk, fontWeight: '700' },
  catPct: { ...typography.labelSm, fontWeight: '700' },
  catTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceLow,
    overflow: 'hidden',
  },
  catFill: { height: '100%', borderRadius: 4 },
  exportBlock: {
    backgroundColor: colors.surfaceLow,
    borderRadius: radius.xl,
    padding: spacing.margin,
    gap: spacing.sm,
  },
  exportHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  exportDocIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportTextCol: { flex: 1 },
  exportBtnsRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  pdfBtn: {
    flex: 1,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryInk,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...shadows.card,
  },
  pdfBtnText: { ...typography.labelMd, color: colors.textOnPrimary },
  excelBtn: {
    flex: 1,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceCard,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...shadows.card,
  },
  excelBtnText: { ...typography.labelMd, color: colors.textPrimary },
});
