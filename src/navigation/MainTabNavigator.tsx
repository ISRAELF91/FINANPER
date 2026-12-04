import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CustomBottomTabBar } from '../components/common/CustomBottomTabBar';
import { BudgetLimitsScreen } from '../screens/BudgetLimitsScreen';
import { ExpenseAnalysisScreen } from '../screens/ExpenseAnalysisScreen';
import { NetWorthScreen } from '../screens/NetWorthScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { MainTabParamList, RootStackParamList } from '../types/navigation';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  const rootNavigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <CustomBottomTabBar
          {...props}
          onPressAdd={() =>
            rootNavigation.navigate('RegisterTransaction', { initialType: 'expense' })
          }
        />
      )}
    >
      <Tab.Screen
        name="Inicio"
        component={NetWorthScreen}
        options={{ title: 'Patrimonio Neto' }}
      />
      <Tab.Screen
        name="Analisis"
        component={ExpenseAnalysisScreen}
        options={{ title: 'Análisis de Gastos' }}
      />
      <Tab.Screen
        name="Presupuesto"
        component={BudgetLimitsScreen}
        options={{ title: 'Límites de Presupuesto' }}
      />
      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
        options={{ title: 'Perfil' }}
      />
    </Tab.Navigator>
  );
}
