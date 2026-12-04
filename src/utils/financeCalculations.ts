import { Account, AnalysisPeriod, Budget, BudgetStatus, Transaction } from '../types/finance';
import { getDaysRemainingInMonth, getMonthKey } from './date';

export function calculateNetWorth(accounts: Account[]): number {
  return accounts
    .filter((acc) => !acc.isArchived)
    .reduce((sum, acc) => sum + acc.balance, 0);
}

export function calculateMonthlyTotals(transactions: Transaction[], monthKey: string) {
  let income = 0;
  let expense = 0;

  for (const tx of transactions) {
    if (tx.monthKey !== monthKey) continue;
    if (tx.type === 'income') income += tx.amount;
    if (tx.type === 'expense') expense += tx.amount;
  }

  return {
    income: Math.round(income * 100) / 100,
    expense: Math.round(expense * 100) / 100,
    netDelta: Math.round((income - expense) * 100) / 100,
  };
}

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: AnalysisPeriod,
  referenceMonthKey: string
): Transaction[] {
  const now = new Date();
  if (period === 'month') {
    return transactions.filter((t) => t.monthKey === referenceMonthKey);
  }
  if (period === 'week') {
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);
    return transactions.filter((t) => new Date(t.dateISO) >= sevenDaysAgo);
  }
  if (period === 'year') {
    const yearPrefix = referenceMonthKey.slice(0, 4);
    return transactions.filter((t) => t.monthKey.startsWith(yearPrefix));
  }
  return transactions;
}

export interface CategoryBreakdownItem {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  color: string;
  bgColor: string;
  amount: number;
  percentage: number;
  transactionCount: number;
}

export function buildExpenseBreakdown(transactions: Transaction[]): {
  totalExpense: number;
  items: CategoryBreakdownItem[];
} {
  const expenses = transactions.filter((t) => t.type === 'expense');
  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

  const map = new Map<string, CategoryBreakdownItem>();

  for (const tx of expenses) {
    const existing = map.get(tx.categoryId);
    if (existing) {
      existing.amount += tx.amount;
      existing.transactionCount += 1;
    } else {
      map.set(tx.categoryId, {
        categoryId: tx.categoryId,
        categoryName: tx.categoryName,
        categoryIcon: tx.categoryIcon,
        color: tx.categoryColor || '#1D4ED8',
        bgColor: tx.categoryBgColor || '#EFF4FF',
        amount: tx.amount,
        percentage: 0,
        transactionCount: 1,
      });
    }
  }

  const items = Array.from(map.values())
    .map((item) => ({
      ...item,
      amount: Math.round(item.amount * 100) / 100,
      percentage: totalExpense > 0 ? Math.round((item.amount / totalExpense) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalExpense: Math.round(totalExpense * 100) / 100,
    items,
  };
}

export function calculateBudgetStatuses(
  budgets: Budget[],
  transactions: Transaction[],
  monthKey: string = getMonthKey()
): {
  items: BudgetStatus[];
  totalLimit: number;
  totalSpent: number;
  totalRemaining: number;
  globalPercentage: number;
  dailyPaceAllowed: number;
} {
  const monthExpenses = transactions.filter(
    (t) => t.monthKey === monthKey && t.type === 'expense'
  );

  const spentByCategory = new Map<string, number>();
  for (const tx of monthExpenses) {
    spentByCategory.set(
      tx.categoryId,
      (spentByCategory.get(tx.categoryId) ?? 0) + tx.amount
    );
  }

  const items: BudgetStatus[] = budgets
    .filter((b) => b.monthKey === monthKey)
    .map((budget) => {
      const spentAmount = Math.round((spentByCategory.get(budget.categoryId) ?? 0) * 100) / 100;
      const remainingAmount = Math.round((budget.limitAmount - spentAmount) * 100) / 100;
      const percentage =
        budget.limitAmount > 0
          ? Math.round((spentAmount / budget.limitAmount) * 1000) / 10
          : 0;

      let status: BudgetStatus['status'] = 'healthy';
      if (percentage >= 100) status = 'exceeded';
      else if (percentage >= budget.alertThreshold * 100) status = 'warning';

      return {
        budget,
        spentAmount,
        remainingAmount,
        percentage,
        status,
      };
    })
    .sort((a, b) => b.percentage - a.percentage);

  const totalLimit = items.reduce((sum, i) => sum + i.budget.limitAmount, 0);
  const totalSpent = items.reduce((sum, i) => sum + i.spentAmount, 0);
  const totalRemaining = Math.max(0, Math.round((totalLimit - totalSpent) * 100) / 100);
  const globalPercentage =
    totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 1000) / 10 : 0;
  const daysLeft = getDaysRemainingInMonth(monthKey);
  const dailyPaceAllowed =
    daysLeft > 0 ? Math.round((totalRemaining / daysLeft) * 100) / 100 : 0;

  return {
    items,
    totalLimit: Math.round(totalLimit * 100) / 100,
    totalSpent: Math.round(totalSpent * 100) / 100,
    totalRemaining,
    globalPercentage,
    dailyPaceAllowed,
  };
}
