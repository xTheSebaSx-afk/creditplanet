import type { Currency } from "@/types/bank-account.types";

import { mockBankAccounts } from "@/mocks/bank-accounts.mock";
import { mockTransactions } from "@/mocks/transactions.mock";
import { mockBudgets } from "@/mocks/dashboard.mock";

import {
  getTotalIncome,
  getTotalExpenses,
  getNetBalance,
  getMonthlyTransactions,
  getExpensesByCategory,
} from "@/utils/transaction";

import { getTotalBalanceByCurrency } from "@/utils/bank-account";

import SummaryCard from "./components/SummaryCard";
import ExpensesChart from "./components/ExpensesChart";
import BudgetSummary from "./components/BudgetSummary";
import RecentTransactions from "./components/RecentTransactions";

const DASHBOARD_YEAR = new Date().getFullYear();
const DASHBOARD_MONTH = new Date().getMonth() + 1; // Months are zero-based in JavaScript
const DASHBOARD_CURRENCY: Currency = "PEN";

function DashboardPage() {
  const accounts = mockBankAccounts.filter(
    (account) => account.currency === DASHBOARD_CURRENCY,
  );

  const accountIds = new Set(
    accounts.map((account) => account.id),
  );

  const transactions = mockTransactions.filter(
    (transaction) => accountIds.has(transaction.accountId),
  );

  const monthlyTransactions = getMonthlyTransactions(
    transactions,
    DASHBOARD_YEAR,
    DASHBOARD_MONTH,
  );

  const totalBalance = getTotalBalanceByCurrency(
    mockBankAccounts,
    mockTransactions,
    DASHBOARD_CURRENCY,
  );

  const totalIncome = getTotalIncome(monthlyTransactions);

  const totalExpenses = getTotalExpenses(monthlyTransactions);

  const netBalance = getNetBalance(monthlyTransactions);

  const expensesByCategory =
    getExpensesByCategory(monthlyTransactions);

  const budgets = mockBudgets.map((budget) => ({
    ...budget,
    current:
      expensesByCategory.find(
        (expense) => expense.category === budget.name,
      )?.amount ?? 0,
  }));

  return (
    <section className="space-y-4">
      <div className="
        flex justify-between items-center
        flex-wrap gap-3
      ">
        <h2 className="text-xl font-semibold">
          Resumen
        </h2>

        <span className="text-sm text-slate-500">
          {new Date().getMonth() + 1}/{new Date().getFullYear()}
        </span>
      </div>

      <ul className="
        grid grid-cols-1 sm:grid-cols-2
        xl:grid-cols-4 gap-4
      ">
        <SummaryCard
          title="Saldo actual en cuentas"
          amount={totalBalance}
          currency={DASHBOARD_CURRENCY}
          variant="balance"
        />

        <SummaryCard
          title="Gastos del mes"
          amount={totalExpenses}
          currency={DASHBOARD_CURRENCY}
          variant="expense"
        />

        <SummaryCard
          title="Ingresos del mes"
          amount={totalIncome}
          currency={DASHBOARD_CURRENCY}
          variant="income"
        />

        <SummaryCard
          title="Balance del mes"
          amount={netBalance}
          currency={DASHBOARD_CURRENCY}
          variant="savings"
        />
      </ul>

      <ExpensesChart
        data={expensesByCategory}
        currency={DASHBOARD_CURRENCY}
      />

      <div className="
        grid grid-cols-1
        xl:grid-cols-2 gap-4
        items-start
      ">
        <BudgetSummary budgets={budgets} />

        <RecentTransactions
          transactions={monthlyTransactions}
          accounts={mockBankAccounts}
        />
      </div>
    </section>
  );
}

export default DashboardPage;
