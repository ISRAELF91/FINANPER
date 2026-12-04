import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import { AuthScreen } from '../screens/AuthScreen';
import { colors, spacing, typography } from '../theme';
import { RootStackNavigator } from './RootStackNavigator';

const AuthStack = createNativeStackNavigator();

const NavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surfaceCard,
    text: colors.textPrimary,
    primary: colors.navyDeep,
    border: colors.borderNeutral,
  },
};

export function AuthGate() {
  const { isAuthenticated, initializing } = useAuth();

  if (initializing) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={colors.navyDeep} />
        <Text style={styles.loadingText}>Verificando sesión...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer
      theme={NavTheme}
      documentTitle={{
        formatter: (options, route) =>
          options?.title
            ? `${options.title} · FINANPER`
            : route?.name
              ? `${route.name} · FINANPER`
              : 'FINANPER',
      }}
    >
      {isAuthenticated ? (
        <RootStackNavigator />
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen
            name="Auth"
            component={AuthScreen}
            options={{ title: 'Iniciar Sesión' }}
          />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  loadingText: {
    ...typography.bodyMd,
    color: colors.textSecondary,
  },
});
