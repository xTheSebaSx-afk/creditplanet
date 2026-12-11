import { Arrow, Bank, Card, Changes, Wallet } from "@/assets/icons/index";
import { Icon } from "@/components/ui";
import { PATHS } from "@/routes/paths";
import type { BankAccount } from "@/types/bank-account.types";
import type { Transaction } from "@/types/transaction.types";
import { getAccountBalance, getBalancesByCurrency } from "@/utils/bank-account";
import { formatCurrency } from "@/utils/currency";
import { getMonthlyTransactions } from "@/utils/transaction";
import dayjs from "dayjs";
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

  const monthlyTransactions = getMonthlyTransactions(
    transactions,
    dayjs().year(),
    dayjs().month() + 1,
  );

  return (
    <div className="w-full">
      <div className="w-full p-6 flex justify-around gap-2 bg-white rounded-2xl shadow-md divide-x divide-[#eff2fb]">
        <div className="flex gap-2 items-center">
          <Icon icon={Wallet} className="size-8" color="#0caa69" />

          <div>
            <h3 className="text-md text-[#73788c]">Saldo total en cuentas</h3>

            <p className="text-2xl font-medium">
              {formatCurrency(balances.PEN, "PEN")}
            </p>

            <p className="text-sm text-[#838a9b]">
              {formatCurrency(balances.USD, "USD")}
            </p>
          </div>
        </div>

        <div className="flex gap-2 items-center">
          <Icon icon={Bank} className="size-8" color="#0caa69" />

          <div>
            <h3 className="text-md text-[#73788c]">Total de cuentas</h3>

            <p className="text-2xl font-medium">{accounts.length}</p>

            <p className="text-[#838a9b] text-sm">Cuentas registradas</p>
          </div>
        </div>

        <div className="flex gap-2 items-center">
          <Icon icon={Card} className="size-8" color="#0caa69" />

          <div>
            <h3 className="text-md text-[#73788c]">Mayor saldo en PEN</h3>

            <p className="text-xl font-medium">
              {highestBalanceAccount?.name ?? "Sin cuentas"}
            </p>

            <p className="text-sm text-[#838a9b]">
              {highestBalanceAccount
                ? formatCurrency(highestBalanceAccount.balance)
                : "—"}
            </p>
          </div>
        </div>

        <div className="flex gap-2 items-center">
          <Icon icon={Changes} className="size-8" color="#0caa69" />

          <div>
            <h3 className="text-md text-[#73788c]">
              Movimientos de {dayjs(Date.now()).format("MMMM YY").toLowerCase()}
            </h3>

            <p className="text-2xl font-medium">{monthlyTransactions.length}</p>

            <Link
              to={PATHS.dashboard.transactions}
              className="block text-sm font-medium text-[#0d47fe]"
            >
              Ver movimientos
              <Arrow className="inline size-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BankAccountSummary;
