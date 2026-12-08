
import { ArrowDown, Arrow, Wallet } from "@/assets/icons";
import { Icon } from "@/components/ui";

import type {
  Transaction,
  TransactionType,
} from "@/types/transaction.types";

import { formatCurrency } from "@/utils/currency";
import { isIncome } from "@/utils/transaction";

interface TransactionItemProps {
  transaction: Transaction;
}

const TRANSACTION_LABELS: Record<TransactionType, string> = {
  purchase: "Compra",
  expense: "Gasto",
  income: "Ingreso",
};

function TransactionItem({
  transaction,
}: TransactionItemProps) {
  const income = isIncome(transaction);

  const signedAmount = income
    ? transaction.amount
    : -transaction.amount;

  const TransactionIcon = income
    ? ArrowDown
    : transaction.type === "purchase"
      ? Wallet
      : Arrow;

  return (
    <div className="
      flex justify-between items-center
      gap-3 py-3
    ">
      <div className="flex items-center min-w-0">
        <Icon
          icon={TransactionIcon}
          className="size-5 md:size-6"
          color={income ? "#16a34a" : "#ef4444"}
          containerClassName={
            income ? "bg-green-50" : "bg-red-50"
          }
        />

        <div className="min-w-0">
          <p className="font-medium text-sm truncate">
            {transaction.description}
          </p>

          <span className="text-xs text-[#86888e]">
            {transaction.category}
          </span>
        </div>
      </div>

      <div className="text-right shrink-0">
        <p className={`
          font-semibold text-sm
          ${income ? "text-green-600" : "text-red-500"}
        `}>
          {income ? "+" : ""}
          {formatCurrency(signedAmount)}
        </p>

        <span className="text-xs text-[#86888e]">
          {TRANSACTION_LABELS[transaction.type]}
        </span>
      </div>
    </div>
  );
}

export default TransactionItem;
