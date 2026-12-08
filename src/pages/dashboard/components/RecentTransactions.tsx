import { Link } from "react-router-dom";

import type { Transaction } from "@/types/transaction.types";
import { PATHS } from "@/routes/paths";

import TransactionItem from "./TransactionItem";

interface RecentTransactionsProps {
  transactions: Transaction[];
}

function RecentTransactions({
  transactions,
}: RecentTransactionsProps) {
  const recentTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <section className="
      bg-white border border-[#E4ECF8]
      shadow-sm rounded-3xl p-6
      min-w-0
    ">
      <div className="flex justify-between items-center gap-4">
        <h3 className="font-semibold">
          Últimos movimientos
        </h3>

        <Link
          to={PATHS.dashboard.transactions}
          className="text-[#437ffc] text-sm hover:underline"
        >
          Ver todos
        </Link>
      </div>

      <div className="mt-3 divide-y divide-slate-100">
        {recentTransactions.map((transaction) => (
          <TransactionItem
            key={`${transaction.accountId}-${transaction.date}-${transaction.description}`}
            transaction={transaction}
          />
        ))}

        {recentTransactions.length === 0 && (
          <p className="text-sm text-slate-500 text-center py-6">
            No hay movimientos registrados.
          </p>
        )}
      </div>
    </section>
  );
}

export default RecentTransactions;
