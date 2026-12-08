import type { Transaction } from "@/types/transaction.types";

export function isIncome(transaction: Transaction): boolean {
  return transaction.type === "income";
}

export function isExpense(transaction: Transaction): boolean {
  return (
    transaction.type === "purchase" ||
    transaction.type === "expense"
  );
}

export function getTotalIncome(
  transactions: Transaction[],
): number {
  return transactions
    .filter(isIncome)
    .reduce((total, transaction) => {
      return total + transaction.amount;
    }, 0);
}

export function getTotalExpenses(
  transactions: Transaction[],
): number {
  return transactions
    .filter(isExpense)
    .reduce((total, transaction) => {
      return total + transaction.amount;
    }, 0);
}

export function getNetBalance(
  transactions: Transaction[],
): number {
  return (
    getTotalIncome(transactions) -
    getTotalExpenses(transactions)
  );
}
