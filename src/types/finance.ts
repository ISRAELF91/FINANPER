export type AccountType = 'bank' | 'digital_wallet' | 'cash' | 'credit_card';

export interface Account {
  id: string;
  name: string;
  accountType: AccountType;
  badgeLabel: string;
  lastFour?: string | null;
  balance: number;
  icon: string;
  accentColor: string;
  accentBg: string;
  isArchived?: boolean;
}

export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Category {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  bgColor: string;
  isDefault: boolean;
  isArchived?: boolean;
}

export interface Transaction {
  id: string;
  referenceCode: string;
  type: TransactionType;
  amount: number;
  concept: string;
  note?: string;
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  categoryBgColor: string;
  accountId: string;
  accountName: string;
  destinationAccountId?: string | null;
  destinationAccountName?: string | null;
  balanceAfter: number;
  isRecurring: boolean;
  receiptName?: string | null;
  receiptUri?: string | null;
  dateISO: string;
  monthKey: string;
}

export interface Budget {
  id: string;
  monthKey: string;
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  limitAmount: number;
  alertThreshold: number;
}

export interface BudgetStatus {
  budget: Budget;
  spentAmount: number;
  remainingAmount: number;
  percentage: number;
  status: 'healthy' | 'warning' | 'exceeded';
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
}

export type AnalysisPeriod = 'week' | 'month' | 'year' | 'custom';
