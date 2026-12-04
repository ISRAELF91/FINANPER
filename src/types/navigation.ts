import { NavigatorScreenParams } from '@react-navigation/native';
import { Transaction, TransactionType } from './finance';

export type MainTabParamList = {
  Inicio: undefined;
  Analisis: undefined;
  Presupuesto: undefined;
  Perfil: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  RegisterTransaction: {
    initialType?: TransactionType;
    editTransaction?: Transaction;
  } | undefined;
  TransactionConfirmation: {
    transaction: Transaction;
    isNew?: boolean;
  };
  TransactionsHistory: {
    initialFilter?: 'all' | 'income' | 'expense';
  } | undefined;
};
