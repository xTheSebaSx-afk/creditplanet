import type { BankAccount } from "@/types/bank-account.types";
import type { Transaction } from "@/types/transaction.types";
import BankAccountRow from "./BankAccountRow";

type BankAccountsTableProps = {
  accounts: readonly BankAccount[];
  transactions: readonly Transaction[];
};

function BankAccountsTable({
  accounts,
  transactions
}: BankAccountsTableProps) {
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
          {accounts.map((account) => (
            <BankAccountRow
              account={account}
              key={account.id}
              transactions={transactions}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default BankAccountsTable