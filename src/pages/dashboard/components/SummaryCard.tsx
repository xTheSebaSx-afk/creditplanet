import type { Currency } from "@/types/bank-account.types";
import { formatCurrency } from "@/utils/currency";

type SummaryCardVariant =
  | "balance"
  | "income"
  | "expense"
  | "savings";

interface SummaryCardProps {
  title: string;
  amount: number | null;
  currency?: Currency;
  percentage?: number;
  variant?: SummaryCardVariant;
}

const VARIANTS: Record<SummaryCardVariant, string> = {
  balance: "bg-balance-soft border-balance-border",
  income: "bg-income-soft border-income-border",
  expense: "bg-expense-soft border-expense-border",
  savings: "bg-net-soft border-net-border",
};

function SummaryCard({
  title,
  amount,
  currency = "PEN",
  percentage,
  variant = "balance",
}: SummaryCardProps) {
  const percentageColor =
    percentage === undefined || percentage === 0
      ? "text-muted"
      : percentage > 0
        ? "text-income"
        : "text-expense";

  return (
    <li
      className={`
        min-w-0 rounded-2xl border
        shadow-sm p-5
        ${VARIANTS[variant]}
      `}
    >
      <article className="space-y-2">
        <p className="text-sm text-slate-600">
          {title}
        </p>

        <p className="font-semibold text-xl wrap-break-word">
          {amount === null
            ? "Sin datos"
            : formatCurrency(amount, currency)}
        </p>

        {percentage !== undefined && (
          <p className={`text-sm ${percentageColor}`}>
            {percentage > 0 ? "+" : ""}
            {percentage.toFixed(2)}%
          </p>
        )}
      </article>
    </li>
  );
}

export default SummaryCard;
