import React, { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { radius, shadows } from '../../theme';

interface FinanperLogoProps {
  size?: number;
}

/**
 * Isotipo vectorial de FINANPER en Azul Presidencial (#0B2545, #133C7A, #1D4ED8).
 */
export function FinanperLogo({ size = 32 }: FinanperLogoProps) {
  const rawId = useId();
  const gradId = `finanperGrad_${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <View
      style={[
        styles.wrapper,
        { width: size, height: size, borderRadius: size >= 64 ? radius.xl : radius.md },
        size >= 64 && shadows.floating,
      ]}
    >
      <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <Defs>
          <LinearGradient
            id={gradId}
            x1="0"
            y1="0"
            x2="64"
            y2="64"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0%" stopColor="#0B2545" />
            <Stop offset="55%" stopColor="#133C7A" />
            <Stop offset="100%" stopColor="#1D4ED8" />
          </LinearGradient>
        </Defs>
        <Rect width="64" height="64" rx="16" fill={`url(#${gradId})`} />
        <Path d="M18 44V20H44V26H25V30H40V36H25V44H18Z" fill="#FFFFFF" />
        <Path d="M34 44L41 37L46 42L42 46L34 44Z" fill="#38BDF8" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#0B2545',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
