import dayjs from "dayjs"

import { Arrow, Bank, Card, Changes, Wallet } from "@/assets/icons";
import { Button, Icon } from "@/components/ui";
import { Link } from "react-router-dom";

import type { BankAccount } from "@/types/bank-account.types";

import { mockCurrentUser } from "@/mocks/users.mock";
import { mockBankAccounts } from "@/mocks/bank-accounts.mock";
import { mockTransactions } from "@/mocks/transactions.mock";

import { getAccountBalance, getBalancesByCurrency, getUserBankAccounts } from "@/utils/bank-account";

import {
  getAccountTransactions,
  getRecentTransactions,
  getMonthlyTransactions,
  getUserTransactions,
} from "@/utils/transaction";

import { formatCurrency } from "@/utils/currency";
import { PATHS } from "@/routes/paths";

const userAccounts = getUserBankAccounts(mockBankAccounts, mockCurrentUser.userId);
const userTransactions = getUserTransactions(mockTransactions, userAccounts);

const DetailsItem = ({ data }: { data: BankAccount[] }) => {
  const balances = getBalancesByCurrency(data, userTransactions);

  const highestBalanceAccount = data
    .filter((account) => account.currency === "PEN")
    .map((account) => ({
      ...account,
      balance: getAccountBalance(account, userTransactions),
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

  const accountIds = new Set(data.map((account) => account.id));

  const monthlyTransactions = getMonthlyTransactions(
    userTransactions,
    new Date().getFullYear(),
    new Date().getMonth() + 1,
  ).filter(
    (transaction) =>
      accountIds.has(transaction.accountId) ||
      (transaction.type === "transfer" &&
        transaction.destinationAccountId !== undefined &&
        accountIds.has(transaction.destinationAccountId)),
  );

  return (
    <>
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

          <p className="text-2xl font-medium">{data.length}</p>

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
          <h3 className="text-md text-[#73788c]">Movimientos de {dayjs(Date.now()).format("MMMM YY").toLowerCase()}</h3>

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
    </>
  );
};

const Details = () => {
  return (
    <div className="w-full p-6 flex justify-around gap-2 bg-white rounded-2xl shadow-md divide-x divide-[#eff2fb]">
      <DetailsItem data={userAccounts} />
    </div>
  );
};

const handleAddAccount = () => {
  console.log("Agregar cuenta");
};

const AccountCard = ({ account }: { account: BankAccount }) => {
  const balance = getAccountBalance(account, userTransactions);

  const transactions = getAccountTransactions(userTransactions, account.id);

  const lastTransaction = getRecentTransactions(transactions, 1)[0];

  return (
    <tr className="border-b border-[#e5e9f2] last:border-0">
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded-full bg-blue-600" />

          <div>
            <p className="font-medium">{account.name}</p>

            <p className="text-xs text-[#73788c]">{account.type}</p>
          </div>
        </div>
      </td>

      <td className="px-4 py-4">
        <span
          className="
          rounded-full bg-green-100
          px-3 py-1 text-xs text-green-600
        "
        >
          {account.type}
        </span>
      </td>

      <td className="px-4 py-4 font-medium">
        {formatCurrency(balance, account.currency)}
      </td>

      <td className="px-4 py-4">{account.currency}</td>

      <td className="px-4 py-4">
        {lastTransaction ? (
          <div className="text-xs">
            <p>{lastTransaction.date}</p>

            <p className="text-[#73788c]">{lastTransaction.description}</p>
          </div>
        ) : (
          <p className="text-xs text-[#73788c]">Sin movimientos</p>
        )}
      </td>

      <td className="px-4 py-4">
        <button
          type="button"
          disabled
          aria-label={`Acciones de ${account.name}`}
          className="
            flex size-10 items-center justify-center
            rounded-lg border border-[#e5e9f2]
            disabled:opacity-50
          "
        >
          ⋮
        </button>
      </td>
    </tr>
  );
};

const Content = () => {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#e5e9f2] my-5">
      <table className="w-full text-sm">
        <thead className="bg-[#fbfcfe]">
          <tr className="border-b border-[#e5e9f2] text-[#73788c]">
            <th className="px-4 py-4 text-left font-medium">Cuenta</th>
            <th className="px-4 py-4 text-left font-medium">Tipo</th>
            <th className="px-4 py-4 text-left font-medium">Saldo actual</th>
            <th className="px-4 py-4 text-left font-medium">Moneda</th>
            <th className="px-4 py-4 text-left font-medium">
              Último movimiento
            </th>
            <th className="px-4 py-4 text-left font-medium">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {userAccounts.map((account) => (
            <AccountCard account={account} key={account.id} />
          ))}
        </tbody>
      </table>
    </div>
  );
};

const NoContent = () => {
  return (
    <div>
      <h3 className="text-xl">No tienes cuentas</h3>
    </div>
  );
};

function AccountsPage() {
  return (
    <>
      <div className="w-full flex justify-between mb-6">
        <h2 className="text-xl">Cuentas</h2>
        <Button variant="primary" onClick={handleAddAccount}>
          <Bank className="size-5" />
          Agregar cuenta
        </Button>
      </div>
      <Details />
      {userAccounts.length > 0 ? <Content /> : <NoContent />}
    </>
  );
}

export default AccountsPage;
