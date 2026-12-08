import {
  getTotalIncome,
  getTotalExpenses,
  getNetBalance,
} from "@/utils/transaction";
import {
  mockBudgets,
  mockTransactions,
  mockExpenses,
} from "@/mocks/dashboard.mock";

import SummaryCard from "./components/SummaryCard";
import ExpensesChart from "./components/ExpensesChart";
import BudgetSummary from "./components/BudgetSummary";
import RecentTransactions from "./components/RecentTransactions";

function DashboardPage() {
  const totalIncome = getTotalIncome(mockTransactions);

  const totalExpenses = getTotalExpenses(mockTransactions);

  const netBalance = getNetBalance(mockTransactions);

  return (
    <section className="space-y-4">
      <div
        className="
        flex justify-between items-center
        flex-wrap gap-3
      "
      >
        <h2 className="text-xl font-semibold">Resumen</h2>

        <span className="text-sm text-slate-500">
          Enero 2023 · Datos simulados
        </span>
      </div>

      <ul
        className="
  grid grid-cols-1 sm:grid-cols-2
  xl:grid-cols-4 gap-4
"
      >
        <SummaryCard title="Saldo total" amount={null} variant="balance" />

        <SummaryCard title="Gastos" amount={totalExpenses} variant="expense" />

        <SummaryCard title="Ingresos" amount={totalIncome} variant="income" />

        <SummaryCard
          title="Balance del mes"
          amount={netBalance}
          variant="savings"
        />
      </ul>

      <ExpensesChart data={mockExpenses} />

      <div
        className="
        grid grid-cols-1
        xl:grid-cols-2 gap-4
        items-start
      "
      >
        <BudgetSummary budgets={mockBudgets} />

        <RecentTransactions transactions={mockTransactions} />
      </div>
    </section>
  );
}

export default DashboardPage;
