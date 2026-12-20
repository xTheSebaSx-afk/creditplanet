import {
  Arrow,
  ArrowDown,
  Wallet,
  Changes,
  Bank,
} from "@icons";

import { Icon } from "@/components/ui";

import type {
  Transaction,
  TransactionType,
} from "@/types/transaction.types";

import type { BankAccount } from "@/types/bank-account.types";

import { formatCurrency } from "@/utils/currency";
import { TRANSACTION_LABELS } from "@/utils/transaction";

interface TransactionItemProps {
  transaction: Transaction;
  accounts: readonly BankAccount[];
}

const TRANSACTION_ICONS = {
  income: ArrowDown,
  expense: Wallet,
  transfer: Changes,
  deposit: Bank,
  withdrawal: Arrow,
};

const TRANSACTION_STYLES: Record<
  TransactionType,
  { color: string; text: string; background: string }
> = {
  income: {
    color: "var(--color-income)",
    text: "text-income",
    background: "bg-green-50",
  },
  expense: {
    color: "var(--color-expense)",
    text: "text-expense",
    background: "bg-red-50",
  },
  transfer: {
    color: "var(--color-transfer)",
    text: "text-transfer",
    background: "bg-blue-50",
  },
  deposit: {
    color: "var(--color-deposit)",
    text: "text-deposit",
    background: "bg-sky-50",
  },
  withdrawal: {
    color: "var(--color-withdrawal)",
    text: "text-withdrawal",
    background: "bg-slate-100",
  },
};

function TransactionItem({
  transaction,
  accounts,
}: TransactionItemProps) {
  const account = accounts.find(
    (item) => item.id === transaction.accountId,
  );

  const destination = accounts.find(
    (item) => item.id === transaction.destinationAccountId,
  );

  const styles = TRANSACTION_STYLES[transaction.type];

  const TransactionIcon = TRANSACTION_ICONS[transaction.type];

  const isPositive =
    transaction.type === "income" ||
    transaction.type === "deposit";

  const isNegative =
    transaction.type === "expense" ||
    transaction.type === "withdrawal";

  const sign = isPositive ? "+" : isNegative ? "−" : "";

  const accountName =
    transaction.type === "transfer"
      ? `${account?.name ?? "Desconocida"} → ${destination?.name ?? "Desconocida"}`
      : account?.name ?? "Cuenta desconocida";

  return (
    <div className="
      flex flex-wrap justify-between items-center
      gap-3 py-3
    ">
      <div className="flex items-center min-w-0 flex-1 basis-36">
        <Icon
          icon={TransactionIcon}
          className="size-5 md:size-6"
          color={styles.color}
          backgroundClassName={styles.background}
        />

        <div className="min-w-0">
          <p className="font-medium text-sm wrap-anywhere">
            {transaction.description}
          </p>

          <p className="text-xs text-muted wrap-anywhere">
            {accountName}
          </p>
        </div>
      </div>

      <div className="ml-auto text-right shrink-0">
        <p className={`font-semibold text-sm ${styles.text}`}>
          {sign}
          {account
            ? formatCurrency(transaction.amount, account.currency)
            : `${transaction.amount.toFixed(2)} (sin moneda)`}
        </p>

        <span className="text-xs text-muted">
          {TRANSACTION_LABELS[transaction.type]}
        </span>
      </div>
    </div>
  );
}

export default TransactionItem;
