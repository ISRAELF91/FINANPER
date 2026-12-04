import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import { colors, shadows, spacing, typography } from '../../theme';
import { FinanperLogo } from './FinanperLogo';

interface AppTopHeaderProps {
  variant?: 'tab' | 'stack';
  title?: string;
  onBack?: () => void;
  onPressProfile?: () => void;
  onPressNotifications?: () => void;
}

export function AppTopHeader({
  variant = 'tab',
  title = 'FINANPER',
  onBack,
  onPressProfile,
  onPressNotifications,
}: AppTopHeaderProps) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const initial = (user?.displayName?.[0] ?? 'C').toUpperCase();

  return (
    <View
      style={[
        styles.header,
        { paddingTop: Math.max(insets.top, Platform.OS === 'web' ? 4 : 8) },
      ]}
    >
      <View style={styles.inner}>
        <View style={styles.left}>
          {variant === 'stack' && onBack && (
            <TouchableOpacity
              accessibilityLabel="Regresar"
              onPress={onBack}
              style={styles.iconBtn}
              activeOpacity={0.7}
            >
              <MaterialIcons name="arrow-back" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          )}
          <FinanperLogo size={32} />
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        </View>

        <View style={styles.right}>
          {variant === 'tab' && (
            <TouchableOpacity
              accessibilityLabel="Notificaciones"
              onPress={onPressNotifications}
              style={styles.iconBtn}
              activeOpacity={0.7}
            >
              <MaterialIcons name="notifications-none" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            accessibilityLabel="Perfil de usuario"
            onPress={onPressProfile}
            style={styles.avatarBtn}
            activeOpacity={0.8}
          >
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: 'rgba(248, 249, 255, 0.94)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(11, 37, 69, 0.05)',
    ...shadows.card,
    zIndex: 20,
  },
  inner: {
    height: 60,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  title: {
    ...typography.headlineSm,
    color: colors.primaryInk,
    letterSpacing: -0.3,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.navyDeep,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primaryFixed,
  },
  avatarText: {
    ...typography.labelMd,
    color: colors.textOnPrimary,
  },
});
