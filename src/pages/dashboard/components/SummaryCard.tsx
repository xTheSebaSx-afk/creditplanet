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
  balance: "bg-[#eff3fc] border-[#dce6fc]",
  income: "bg-[#edf9f3] border-[#c7e4db]",
  expense: "bg-[#fde6e5] border-[#fbccc8]",
  savings: "bg-[#edf7ff] border-[#cce7fc]",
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
      ? "text-slate-500"
      : percentage > 0
        ? "text-green-600"
        : "text-red-500";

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
