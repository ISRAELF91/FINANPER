import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RegisterTransactionScreen } from '../screens/RegisterTransactionScreen';
import { TransactionConfirmationScreen } from '../screens/TransactionConfirmationScreen';
import { TransactionsHistoryScreen } from '../screens/TransactionsHistoryScreen';
import { RootStackParamList } from '../types/navigation';
import { MainTabNavigator } from './MainTabNavigator';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen
        name="RegisterTransaction"
        component={RegisterTransactionScreen}
        options={{ title: 'Registrar Movimiento' }}
      />
      <Stack.Screen
        name="TransactionConfirmation"
        component={TransactionConfirmationScreen}
        options={{ title: 'Confirmación de Registro' }}
      />
      <Stack.Screen
        name="TransactionsHistory"
        component={TransactionsHistoryScreen}
        options={{ title: 'Movimientos' }}
      />
    </Stack.Navigator>
  );
}
