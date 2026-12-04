import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, spacing, typography } from '../../theme';

interface InstitutionalFooterProps {
  style?: ViewStyle;
}

export function InstitutionalFooter({ style }: InstitutionalFooterProps) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.text}>FINANPER · Programación Móvil EPISeI - UTEA</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    ...typography.footerInstitutional,
    color: colors.outline,
    textAlign: 'center',
  },
});
