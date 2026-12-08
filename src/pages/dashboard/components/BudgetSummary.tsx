
import { Link } from "react-router-dom";

import type { Budget } from "@/types/budget.types";
import { PATHS } from "@/routes/paths";

import BudgetItem from "./BudgetItem";

interface BudgetSummaryProps {
  budgets: Budget[];
}

function BudgetSummary({ budgets }: BudgetSummaryProps) {
  const budgetsToShow = budgets.slice(0, 4);

  return (
    <section className="
      bg-white border border-[#E4ECF8]
      shadow-sm rounded-3xl p-6
      min-w-0
    ">
      <div className="flex justify-between items-center gap-4">
        <h3 className="font-semibold">
          Presupuestos
        </h3>

        <Link
          to={PATHS.dashboard.budgets}
          className="text-[#437ffc] text-sm hover:underline"
        >
          Ver todos
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {budgetsToShow.map((budget) => (
          <BudgetItem
            key={budget.name}
            budget={budget}
          />
        ))}

        {budgetsToShow.length === 0 && (
          <p className="text-sm text-slate-500 text-center py-6">
            No hay presupuestos registrados.
          </p>
        )}
      </div>
    </section>
  );
}

export default BudgetSummary;
