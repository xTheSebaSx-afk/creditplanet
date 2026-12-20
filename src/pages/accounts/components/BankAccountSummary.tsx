import { Arrow, Bank, Card, Changes, Wallet } from "@/assets/icons/index";
import { Icon } from "@/components/ui";
import { PATHS } from "@/routes/paths";
import type { BankAccount } from "@/types/bank-account.types";
import type { Transaction } from "@/types/transaction.types";
import { getAccountBalance, getBalancesByCurrency } from "@/utils/bank-account";
import { formatCurrency } from "@/utils/currency";
import { getMonthlyTransactions } from "@/utils/transaction";
import { getFinancialDate } from "@/utils/date"
import { Link } from "react-router-dom";

type BankAccountSummaryProps = {
  accounts: readonly BankAccount[];
  transactions: readonly Transaction[];
};

function BankAccountSummary({
  accounts,
  transactions,
}: BankAccountSummaryProps) {
  const balances = getBalancesByCurrency(accounts, transactions);

  const highestBalanceAccount = accounts
    .filter((account) => account.currency === "PEN")
    .map((account) => ({
      ...account,
      balance: getAccountBalance(account, transactions),
    }))
    .reduce<(BankAccount & { balance: number }) | undefined>(
      (highest, account) => {
        if (!highest || account.balance > highest.balance) {
          return account;
        }

        return highest;
      },
      undefined,
    );

    const actualTime = getFinancialDate()

  const monthlyTransactions = getMonthlyTransactions(
    transactions,
    actualTime.year(),
    actualTime.month() + 1,
  );

  return (
    <div className="w-full">
      <div className="w-full px-6 py-4 grid xl:grid-cols-4 sm:grid-cols-2 grid-cols-1 gap-4 bg-surface rounded-2xl shadow-md sm:divide-x divide-border">
        <div className="@container flex gap-2 justify-center relative flex-col">
          <div className="w-full flex items-center justify-between">
            <h3 className="text-md text-muted">Saldo total en cuentas</h3>
            <Icon icon={Wallet} className="size-4 shrink-0" color="var(--color-positive-accent)" />
          </div>
          <p className="font-medium text-[clamp(1rem,9cqw,1.25rem)] wrap-anywhere">
            {formatCurrency(balances.PEN, "PEN")}
          </p>
          <p className="text-sm text-muted wrap-anywhere">
            {formatCurrency(balances.USD, "USD")}
          </p>
        </div>
        <div className="flex justify-center flex-col items-start">
          <div className="w-full flex items-center justify-between">
            <h3 className="text-md text-muted">Total de cuentas</h3>
            <Icon icon={Card} className="size-4 shrink-0" color="var(--color-primary)" />
          </div>
          <p className="text-xl font-medium">{accounts.length}</p>
          <p className="text-muted text-sm">Cuentas registradas</p>
        </div>
        <div className="flex gap-2 items-start min-w-0 flex-col justify-center">
          <div className="w-full flex items-center justify-between">
            <h3 className="text-md text-muted">Mayor saldo en PEN</h3>
            <Icon icon={Bank} className="size-4 shrink-0" color="var(--color-primary)" />
          </div>
          <p className="max-w-full text-xl font-medium wrap-anywhere">
            {highestBalanceAccount?.name ?? "Sin cuentas"}
          </p>
          <p className="text-sm text-muted wrap-anywhere">
            {highestBalanceAccount
              ? formatCurrency(highestBalanceAccount.balance)
              : "—"}
          </p>
        </div>
        <div className="flex gap-2 items-start min-w-0 flex-col justify-center">
          <div className="w-full flex items-center justify-between">
            <h3 className="text-md text-muted">
              Movimientos de {actualTime.format("MMMM YY").toLowerCase()}
            </h3>
            <Icon icon={Changes} className="size-4 shrink-0" color="var(--color-primary)" />
          </div>
          <p className="text-xl font-medium">{monthlyTransactions.length}</p>
          <Link
            to={PATHS.dashboard.transactions}
            className="block text-sm font-medium text-primary"
          >
            Ver movimientos
            <Arrow className="inline size-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default BankAccountSummary;
