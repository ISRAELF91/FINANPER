import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadows, spacing, typography } from '../../theme';

interface CustomBottomTabBarProps extends BottomTabBarProps {
  onPressAdd: () => void;
}

const TAB_CONFIG: Record<
  string,
  { label: string; icon: keyof typeof MaterialIcons.glyphMap }
> = {
  Inicio: { label: 'Inicio', icon: 'dashboard' },
  Analisis: { label: 'Análisis', icon: 'insights' },
  Presupuesto: { label: 'Presupuesto', icon: 'account-balance-wallet' },
  Perfil: { label: 'Perfil', icon: 'person' },
};

export function CustomBottomTabBar({
  state,
  navigation,
  onPressAdd,
}: CustomBottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const routes = state.routes;

  const renderTab = (route: (typeof routes)[number], index: number) => {
    const isFocused = state.index === index;
    const config = TAB_CONFIG[route.name] ?? { label: route.name, icon: 'circle' };

    const onPress = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    return (
      <TouchableOpacity
        key={route.key}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        onPress={onPress}
        style={styles.tabItem}
        activeOpacity={0.75}
      >
        <MaterialIcons
          name={config.icon}
          size={22}
          color={isFocused ? colors.secondaryBlue : colors.textSecondary}
        />
        <Text
          style={[
            styles.tabLabel,
            isFocused ? styles.tabLabelActive : styles.tabLabelInactive,
          ]}
          numberOfLines={1}
        >
          {config.label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, Platform.OS === 'web' ? 6 : 8) },
      ]}
    >
      <View style={styles.bar}>
        {routes.slice(0, 2).map((route, i) => renderTab(route, i))}

        <View style={styles.fabSlot}>
          <TouchableOpacity
            accessibilityLabel="Registrar movimiento"
            onPress={onPressAdd}
            style={styles.fab}
            activeOpacity={0.9}
          >
            <MaterialIcons name="add" size={28} color={colors.textOnPrimary} />
          </TouchableOpacity>
        </View>

        {routes.slice(2, 4).map((route, i) => renderTab(route, i + 2))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: 'rgba(248, 249, 255, 0.96)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(11, 37, 69, 0.06)',
    ...shadows.floating,
  },
  bar: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.gutterMobile,
  },
  tabItem: {
    flex: 1,
    minWidth: 56,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: {
    ...typography.labelSm,
  },
  tabLabelActive: {
    color: colors.secondaryBlue,
  },
  tabLabelInactive: {
    color: colors.textSecondary,
    fontWeight: '500',
  },
  fabSlot: {
    width: 68,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -24,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.navyDeep,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.hero,
  },
});
