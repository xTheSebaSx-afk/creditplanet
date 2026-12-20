import type {
  Transaction,
  TransactionType,
} from "@/types/transaction.types";

import type { ExpenseByCategory } from "@/types/expense.types";
import type { BankAccount } from "@/types/bank-account.types";
import dayjs from "@/config/dayjs";
import { getFinancialDate } from "./date";
import { fromMinorUnits, toMinorUnits } from "./currency";

export const TRANSACTION_LABELS: Record<TransactionType, string> = {
  income: "Ingreso",
  expense: "Gasto",
  transfer: "Transferencia",
  deposit: "Depósito",
  withdrawal: "Retiro",
};

export function isIncome(transaction: Transaction): boolean {
  return transaction.type === "income";
}

export function isExpense(transaction: Transaction): boolean {
  return transaction.type === "expense";
}

export function getTotalIncome(
  transactions: readonly Transaction[],
): number {
  const minorBalance = transactions
    .filter(isIncome)
    .reduce((total, transaction) => total + toMinorUnits(transaction.amount), 0);

  return fromMinorUnits(minorBalance);
}

export function getTotalExpenses(
  transactions: readonly Transaction[],
): number {
  const minorBalance = transactions
    .filter(isExpense)
    .reduce((total, transaction) => total + toMinorUnits(transaction.amount), 0);

  return fromMinorUnits(minorBalance);
}

export function getNetBalance(
  transactions: readonly Transaction[],
): number {

  const totalIncome = toMinorUnits(getTotalIncome(transactions))
  const totalExpense = toMinorUnits(getTotalExpenses(transactions))

  const res = fromMinorUnits(totalIncome - totalExpense);

  return res;
}

export function getAccountTransactions(
  transactions: readonly Transaction[],
  accountId: number,
): Transaction[] {
  return transactions.filter(
    (transaction) =>
      transaction.accountId === accountId ||
      (
        transaction.type === "transfer" &&
        transaction.destinationAccountId === accountId
      ),
  );
}

export function getMonthlyTransactions(
  transactions: readonly Transaction[],
  year: number,
  month: number,
): Transaction[] {
  return transactions.filter(
    (transaction) => {
      const financialTime = getFinancialDate(transaction.date);

      return financialTime.year() === year && financialTime.month() + 1 === month;
    },
  );
}

export function getRecentTransactions(
  transactions: readonly Transaction[],
  limit = 5,
): Transaction[] {
  return [...transactions]
    .sort(
      (a, b) =>
        dayjs(b.date).valueOf() - dayjs(a.date).valueOf() || b.id - a.id,
    )
    .slice(0, limit);
}

export function getExpensesByCategory(
  transactions: readonly Transaction[],
): ExpenseByCategory[] {
  const expenses = new Map<string, number>();

  for (const transaction of transactions) {
    if (!isExpense(transaction)) continue;

    const category = transaction.category ?? "Sin categoría";

    expenses.set(
      category,
      (expenses.get(category) ?? 0) + toMinorUnits(transaction.amount),
    );
  }

  return Array.from(
    expenses,
    ([category, amount]) => ({
      category,
      amount: fromMinorUnits(amount),
    }),
  );
}

export function getUserTransactions(
  transactions: readonly Transaction[], //lista de todas las transacciones
  accounts: readonly BankAccount[], //cuentas del usuario
): Transaction[] {
  const filtered = new Set<number>(accounts.map((account) => account.id)); //6
  return transactions.filter(
    (transaction) =>
      filtered.has(transaction.accountId)
  );
}