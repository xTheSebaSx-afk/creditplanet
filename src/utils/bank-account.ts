import type {
  BankAccount,
  Currency,
} from "@/types/bank-account.types";

import type { Transaction } from "@/types/transaction.types";

import { getAccountTransactions } from "./transaction";
import { fromMinorUnits, toMinorUnits } from "./currency";

export function getTransactionImpact(
  transaction: Transaction,
  accountId: number,
): number {
  if (transaction.type === "transfer") {
    if (transaction.accountId === accountId) {
      return -transaction.amount;
    }

    if (transaction.destinationAccountId === accountId) {
      return transaction.amount;
    }

    return 0;
  }

  if (transaction.accountId !== accountId) {
    return 0;
  }

  switch (transaction.type) {
    case "income":
    case "deposit":
      return transaction.amount;

    case "expense":
    case "withdrawal":
      return -transaction.amount;
  }
}

export function getAccountBalance(
  account: BankAccount,
  transactions: readonly Transaction[],
): number {
  const accountTransactions = getAccountTransactions(
    transactions,
    account.id,
  );

  const balance = accountTransactions.reduce(
    (balance, transaction) =>
      balance + toMinorUnits(getTransactionImpact(transaction, account.id)),
    toMinorUnits(account.initialBalance),
  );
  return fromMinorUnits(balance);
}

export function getTotalBalanceByCurrency(
  accounts: readonly BankAccount[],
  transactions: readonly Transaction[],
  currency: Currency,
): number {
  const minorBalance = accounts
    .filter((account) => account.currency === currency)
    .reduce(
      (total, account) =>
        total + toMinorUnits(getAccountBalance(account, transactions)),
      0,
    );
  return fromMinorUnits(minorBalance);
}

export function getBalancesByCurrency(
  accounts: readonly BankAccount[],
  transactions: readonly Transaction[],
): Record<Currency, number> {
  return {
    PEN: getTotalBalanceByCurrency(accounts, transactions, "PEN"),
    USD: getTotalBalanceByCurrency(accounts, transactions, "USD"),
  };
}

export function getUserBankAccounts(
  accounts: readonly BankAccount[],
  userId: number,
): BankAccount[] {
  return accounts.filter((account) => account.userId === userId);
}