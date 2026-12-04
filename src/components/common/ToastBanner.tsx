import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../../theme';

interface ToastBannerProps {
  visible: boolean;
  message: string;
}

export function ToastBanner({ visible, message }: ToastBannerProps) {
  if (!visible) return null;
  return (
    <View pointerEvents="none" style={styles.wrapper}>
      <View style={styles.pill}>
        <MaterialIcons name="check-circle" size={18} color={colors.secondaryContainer} />
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 92,
    left: spacing.md,
    right: spacing.md,
    alignItems: 'center',
    zIndex: 60,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.navyDeep,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.full,
    ...shadows.hero,
  },
  text: {
    ...typography.labelMd,
    color: colors.textOnPrimary,
  },
});
