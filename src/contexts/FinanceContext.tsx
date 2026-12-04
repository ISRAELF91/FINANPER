import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { DEFAULT_SAVINGS_GOAL } from '../constants/defaultSeed';
import { db } from '../services/firebase';
import {
  Account,
  Budget,
  Category,
  SavingsGoal,
  Transaction,
  TransactionType,
} from '../types/finance';
import { getMonthKey } from '../utils/date';
import { mapFirebaseErrorToSpanish } from '../utils/firebaseErrors';
import { generateReferenceCode } from '../utils/referenceCode';
import { useAuth } from './AuthContext';

export interface CreateTransactionInput {
  type: TransactionType;
  amount: number;
  concept: string;
  note?: string;
  categoryId: string;
  accountId: string;
  destinationAccountId?: string | null;
  dateISO: string;
  isRecurring: boolean;
  receiptName?: string | null;
  receiptUri?: string | null;
}

interface FinanceContextValue {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoal: SavingsGoal;
  loadingData: boolean;
  firestoreError: string | null;
  addTransaction: (input: CreateTransactionInput) => Promise<Transaction>;
  deleteTransaction: (transactionId: string) => Promise<void>;
  upsertBudget: (categoryId: string, monthKey: string, limitAmount: number) => Promise<void>;
  deleteBudget: (budgetId: string) => Promise<void>;
  addAccount: (account: Omit<Account, 'id'>) => Promise<void>;
  addCategory: (category: Omit<Category, 'id' | 'isDefault'>) => Promise<void>;
}

const FinanceContext = createContext<FinanceContextValue | undefined>(undefined);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const uid = user?.uid ?? null;

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [savingsGoal, setSavingsGoal] = useState<SavingsGoal>(DEFAULT_SAVINGS_GOAL);
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);

  useEffect(() => {
    if (!uid) {
      setAccounts([]);
      setCategories([]);
      setTransactions([]);
      setBudgets([]);
      setSavingsGoal(DEFAULT_SAVINGS_GOAL);
      setLoadingData(false);
      setFirestoreError(null);
      return;
    }

    setLoadingData(true);
    setFirestoreError(null);

    const handleSnapshotError = (err: unknown) => {
      console.warn('Error de escucha en Cloud Firestore:', err);
      setFirestoreError(mapFirebaseErrorToSpanish(err));
      setLoadingData(false);
    };

    const unsubAccounts = onSnapshot(
      collection(db, 'users', uid, 'accounts'),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ ...(d.data() as Omit<Account, 'id'>), id: d.id }))
          .filter((a) => !a.isArchived);
        setAccounts(list);
        setLoadingData(false);
      },
      handleSnapshotError
    );

    const unsubCategories = onSnapshot(
      collection(db, 'users', uid, 'categories'),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ ...(d.data() as Omit<Category, 'id'>), id: d.id }))
          .filter((c) => !c.isArchived);
        setCategories(list);
      },
      handleSnapshotError
    );

    const unsubTransactions = onSnapshot(
      query(
        collection(db, 'users', uid, 'transactions'),
        orderBy('dateISO', 'desc')
      ),
      (snap) => {
        const list = snap.docs.map((d) => ({
          ...(d.data() as Omit<Transaction, 'id'>),
          id: d.id,
        }));
        setTransactions(list);
      },
      handleSnapshotError
    );

    const unsubBudgets = onSnapshot(
      collection(db, 'users', uid, 'budgets'),
      (snap) => {
        const list = snap.docs.map((d) => ({
          ...(d.data() as Omit<Budget, 'id'>),
          id: d.id,
        }));
        setBudgets(list);
      },
      handleSnapshotError
    );

    const unsubGoals = onSnapshot(
      collection(db, 'users', uid, 'savingsGoals'),
      (snap) => {
        const first = snap.docs[0];
        if (first) {
          setSavingsGoal({ ...(first.data() as Omit<SavingsGoal, 'id'>), id: first.id });
        }
      },
      handleSnapshotError
    );

    return () => {
      unsubAccounts();
      unsubCategories();
      unsubTransactions();
      unsubBudgets();
      unsubGoals();
    };
  }, [uid]);

  const addTransaction = async (input: CreateTransactionInput): Promise<Transaction> => {
    if (!uid) {
      throw new Error('Debes iniciar sesión para registrar un movimiento.');
    }

    const category = categories.find((c) => c.id === input.categoryId);
    const dateObj = new Date(input.dateISO);
    const txRef = doc(collection(db, 'users', uid, 'transactions'));
    const accountRef = doc(db, 'users', uid, 'accounts', input.accountId);
    const destRef =
      input.type === 'transfer' && input.destinationAccountId
        ? doc(db, 'users', uid, 'accounts', input.destinationAccountId)
        : null;

    try {
      const created = await runTransaction(db, async (tx) => {
        const accountSnap = await tx.get(accountRef);
        if (!accountSnap.exists()) {
          throw new Error('La cuenta seleccionada ya no existe.');
        }

        const destSnap = destRef ? await tx.get(destRef) : null;

        const sourceData = accountSnap.data() as Omit<Account, 'id'>;
        const delta = input.type === 'income' ? input.amount : -input.amount;
        const newBalance = Math.round((Number(sourceData.balance) + delta) * 100) / 100;

        tx.update(accountRef, {
          balance: newBalance,
          updatedAt: serverTimestamp(),
        });

        let destName: string | null = null;
        if (input.type === 'transfer' && destRef && destSnap?.exists()) {
          const destData = destSnap.data() as Omit<Account, 'id'>;
          destName = destData.name;
          const nextDestBalance =
            Math.round((Number(destData.balance) + input.amount) * 100) / 100;
          tx.update(destRef, {
            balance: nextDestBalance,
            updatedAt: serverTimestamp(),
          });
        }

        const payload: Transaction = {
          id: txRef.id,
          referenceCode: generateReferenceCode(dateObj),
          type: input.type,
          amount: Math.round(input.amount * 100) / 100,
          concept: input.concept.trim() || category?.name || 'Movimiento',
          note: input.note?.trim() || '',
          categoryId:
            input.type === 'transfer'
              ? 'transfer'
              : (category?.id ?? 'cat_alimentacion'),
          categoryName:
            input.type === 'transfer'
              ? 'Transferencia entre cuentas'
              : (category?.name ?? 'Otros'),
          categoryIcon:
            input.type === 'transfer'
              ? 'swap-horiz'
              : (category?.icon ?? 'receipt-long'),
          categoryColor:
            input.type === 'transfer' ? '#133C7A' : (category?.color ?? '#1D4ED8'),
          categoryBgColor:
            input.type === 'transfer'
              ? '#EFF4FF'
              : (category?.bgColor ?? '#EFF4FF'),
          accountId: accountSnap.id,
          accountName: sourceData.lastFour
            ? `${sourceData.name} (*${sourceData.lastFour})`
            : sourceData.name,
          destinationAccountId: destSnap?.id ?? null,
          destinationAccountName: destName,
          balanceAfter: newBalance,
          isRecurring: input.isRecurring,
          receiptName: input.receiptName ?? null,
          receiptUri: input.receiptUri ?? null,
          dateISO: input.dateISO,
          monthKey: getMonthKey(dateObj),
        };

        tx.set(txRef, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        return payload;
      });

      return created;
    } catch (error) {
      throw new Error(mapFirebaseErrorToSpanish(error));
    }
  };

  const deleteTransaction = async (transactionId: string): Promise<void> => {
    if (!uid) return;
    const txRef = doc(db, 'users', uid, 'transactions', transactionId);

    try {
      await runTransaction(db, async (tx) => {
        const txSnap = await tx.get(txRef);
        if (!txSnap.exists()) return;

        const txData = txSnap.data() as Omit<Transaction, 'id'>;
        const accountRef = doc(db, 'users', uid, 'accounts', txData.accountId);
        const accountSnap = await tx.get(accountRef);

        const destRef =
          txData.type === 'transfer' && txData.destinationAccountId
            ? doc(db, 'users', uid, 'accounts', txData.destinationAccountId)
            : null;
        const destSnap = destRef ? await tx.get(destRef) : null;

        if (accountSnap.exists()) {
          const accBalance = Number(accountSnap.data().balance);
          const reverseDelta =
            txData.type === 'income' ? -txData.amount : txData.amount;
          tx.update(accountRef, {
            balance: Math.round((accBalance + reverseDelta) * 100) / 100,
            updatedAt: serverTimestamp(),
          });
        }

        if (destRef && destSnap?.exists()) {
          const destBalance = Number(destSnap.data().balance);
          tx.update(destRef, {
            balance: Math.round((destBalance - txData.amount) * 100) / 100,
            updatedAt: serverTimestamp(),
          });
        }

        tx.delete(txRef);
      });
    } catch (error) {
      throw new Error(mapFirebaseErrorToSpanish(error));
    }
  };

  const upsertBudget = async (
    categoryId: string,
    monthKey: string,
    limitAmount: number
  ): Promise<void> => {
    if (!uid) return;
    const cat = categories.find((c) => c.id === categoryId);
    if (!cat) return;

    const budgetId = `${monthKey}_${categoryId}`;
    const budgetRef = doc(db, 'users', uid, 'budgets', budgetId);

    try {
      await setDoc(
        budgetRef,
        {
          id: budgetId,
          monthKey,
          categoryId: cat.id,
          categoryName: cat.name,
          categoryIcon: cat.icon,
          categoryColor: cat.color,
          limitAmount: Math.round(limitAmount * 100) / 100,
          alertThreshold: 0.8,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      throw new Error(mapFirebaseErrorToSpanish(error));
    }
  };

  const deleteBudget = async (budgetId: string): Promise<void> => {
    if (!uid) return;
    try {
      await deleteDoc(doc(db, 'users', uid, 'budgets', budgetId));
    } catch (error) {
      throw new Error(mapFirebaseErrorToSpanish(error));
    }
  };

  const addAccount = async (account: Omit<Account, 'id'>): Promise<void> => {
    if (!uid) return;
    try {
      await addDoc(collection(db, 'users', uid, 'accounts'), {
        ...account,
        isArchived: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      throw new Error(mapFirebaseErrorToSpanish(error));
    }
  };

  const addCategory = async (
    category: Omit<Category, 'id' | 'isDefault'>
  ): Promise<void> => {
    if (!uid) return;
    try {
      await addDoc(collection(db, 'users', uid, 'categories'), {
        ...category,
        isDefault: false,
        isArchived: false,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      throw new Error(mapFirebaseErrorToSpanish(error));
    }
  };

  return (
    <FinanceContext.Provider
      value={{
        accounts,
        categories,
        transactions,
        budgets,
        savingsGoal,
        loadingData,
        firestoreError,
        addTransaction,
        deleteTransaction,
        upsertBudget,
        deleteBudget,
        addAccount,
        addCategory,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance debe utilizarse dentro de FinanceProvider');
  }
  return ctx;
}
