import React, { useMemo, useState } from 'react';
import {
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
import { RootStackParamList } from '../types/navigation';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { formatPEN } from '../utils/currency';
import { formatRelativeDateTime } from '../utils/date';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'TransactionsHistory'>;

export function TransactionsHistoryScreen() {
  const navigation = useNavigation<NavProp>();
  const { transactions, deleteTransaction } = useFinance();

  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [search, setSearch] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...transactions]
      .filter((tx) => {
        if (filterType !== 'all' && tx.type !== filterType) return false;
        if (q) {
          return (
            tx.concept.toLowerCase().includes(q) ||
            tx.categoryName.toLowerCase().includes(q) ||
            tx.accountName.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime());
  }, [transactions, filterType, search]);

  return (
    <View style={styles.root}>
      <AppTopHeader
        variant="stack"
        title="Todos los Movimientos"
        onBack={() => navigation.goBack()}
        onPressProfile={() => navigation.navigate('MainTabs', { screen: 'Perfil' })}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Buscador */}
          <View style={styles.searchBox}>
            <MaterialIcons name="search" size={20} color={colors.outline} />
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="Buscar por comercio, categoría o cuenta..."
              placeholderTextColor={colors.outlineVariant}
            />
          </View>

          {/* Chips de Filtro */}
          <View style={styles.chipsRow}>
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'expense', label: 'Gastos' },
                { id: 'income', label: 'Ingresos' },
              ] as const
            ).map((chip) => {
              const active = filterType === chip.id;
              return (
                <TouchableOpacity
                  key={chip.id}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setFilterType(chip.id)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {chip.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {filtered.length === 0 ? (
            <View style={styles.emptyCard}>
              <MaterialIcons name="receipt-long" size={36} color={colors.secondaryBlue} />
              <Text style={styles.emptyTitle}>Sin movimientos encontrados</Text>
              <Text style={styles.emptySub}>
                Prueba cambiando el filtro o registra un nuevo movimiento.
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {filtered.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <TouchableOpacity
                    key={tx.id}
                    style={styles.row}
                    onPress={() =>
                      navigation.navigate('TransactionConfirmation', {
                        transaction: tx,
                        isNew: false,
                      })
                    }
                    activeOpacity={0.85}
                  >
                    <View style={styles.left}>
                      <View
                        style={[
                          styles.iconCircle,
                          { backgroundColor: tx.categoryBgColor || colors.surfaceLow },
                        ]}
                      >
                        <MaterialIcons
                          name={tx.categoryIcon as keyof typeof MaterialIcons.glyphMap}
                          size={20}
                          color={tx.categoryColor || colors.secondaryBlue}
                        />
                      </View>
                      <View style={styles.info}>
                        <Text style={styles.concept} numberOfLines={1}>
                          {tx.concept}
                        </Text>
                        <Text style={styles.meta} numberOfLines={1}>
                          {tx.categoryName} · {formatRelativeDateTime(tx.dateISO)}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.right}>
                      <Text style={[styles.amount, isIncome && { color: colors.income }]}>
                        {formatPEN(tx.amount, {
                          showSign: true,
                          isExpense: tx.type !== 'income',
                        })}
                      </Text>
                      <TouchableOpacity
                        accessibilityLabel="Eliminar movimiento"
                        onPress={() => setPendingDeleteId(tx.id)}
                        style={styles.deleteBtn}
                      >
                        <MaterialIcons name="delete-outline" size={18} color={colors.outline} />
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <InstitutionalFooter />
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={Boolean(pendingDeleteId)}
        title="Eliminar movimiento"
        message="¿Seguro que deseas eliminar este movimiento? Esta acción revertirá el saldo en tu cuenta."
        confirmLabel="Eliminar"
        destructive
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={async () => {
          if (pendingDeleteId) {
            try {
              await deleteTransaction(pendingDeleteId);
            } catch {
              // Ignorar si ya fue eliminado
            }
          }
          setPendingDeleteId(null);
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
  container: { width: '100%', maxWidth: 480, gap: spacing.md },
  searchBox: {
    height: 48,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    ...shadows.card,
  },
  searchInput: { flex: 1, ...typography.bodyMd, color: colors.textPrimary },
  chipsRow: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceLow,
  },
  chipActive: { backgroundColor: colors.navyDeep },
  chipText: { ...typography.labelMd, color: colors.textSecondary },
  chipTextActive: { color: colors.textOnPrimary },
  list: { gap: 8 },
  row: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.card,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  concept: { ...typography.labelMd, fontSize: 15, color: colors.primaryInk },
  meta: { ...typography.bodySm, color: colors.textSecondary },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  amount: { ...typography.labelMd, fontWeight: '700', color: colors.textPrimary },
  deleteBtn: { padding: 6 },
  emptyCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: 8,
    ...shadows.card,
  },
  emptyTitle: { ...typography.headlineSm, color: colors.textPrimary },
  emptySub: { ...typography.bodySm, color: colors.textSecondary, textAlign: 'center' },
});
