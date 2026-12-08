import { Wallet } from "@/assets/icons";
import { Icon } from "@/components/ui";

import type { Budget } from "@/types/budget.types";
import { formatCurrency } from "@/utils/currency";

interface BudgetItemProps {
  budget: Budget;
}

function BudgetItem({ budget }: BudgetItemProps) {
  const percentage =
    budget.max > 0
      ? (budget.current / budget.max) * 100
      : 0;

  const progress = Math.min(
    Math.max(percentage, 0),
    100,
  );

  const progressColor =
    percentage > 100
      ? "bg-red-500"
      : percentage >= 70
        ? "bg-amber-500"
        : "bg-[#01b56b]";

  return (
    <div className="
      flex items-center gap-2
      border border-[#eceff6]
      rounded-xl p-3
    ">
      <Icon
        icon={Wallet}
        className="size-5 md:size-6"
        color="#0caa69"
      />

      <div className="flex-1 min-w-0">
        <div className="
          flex items-center justify-between
          flex-wrap gap-1
        ">
          <p className="text-sm font-medium">
            {budget.name}
          </p>

          <span className="text-sm text-slate-500">
            {budget.max > 0
              ? `${percentage.toFixed(1)}%`
              : "Sin límite válido"}
          </span>
        </div>

        <p className="text-xs text-[#86888e] mt-1">
          {formatCurrency(budget.current)}
          {" / "}
          {formatCurrency(budget.max)}
        </p>

        <div
          role="progressbar"
          aria-label={`Presupuesto de ${budget.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="
            mt-2 h-2 rounded-full
            bg-slate-200 overflow-hidden
          "
        >
          <div
            className={`
              h-full rounded-full
              transition-all duration-500
              ${progressColor}
            `}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default BudgetItem;
