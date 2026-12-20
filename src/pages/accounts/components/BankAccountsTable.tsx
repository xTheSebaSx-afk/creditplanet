import type { BankAccount } from "@/types/bank-account.types";
import type { Transaction } from "@/types/transaction.types";
import BankAccountRow from "./BankAccountRow";

type BankAccountsTableProps = {
  accounts: readonly BankAccount[];
  transactions: readonly Transaction[];
};

function BankAccountsTable({ accounts, transactions }: BankAccountsTableProps) {
  return (
    <table className="w-full text-sm">
      <thead className="bg-surface-soft">
        <tr className="border-b border-border text-muted">
          <th className="px-4 py-4 text-left font-medium">Cuenta</th>
          <th className="px-4 py-4 text-left font-medium">Tipo</th>
          <th className="px-4 py-4 text-left font-medium">Saldo actual</th>
          <th className="px-4 py-4 text-left font-medium">Moneda</th>
          <th className="px-4 py-4 text-left font-medium">Último movimiento</th>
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
  );
}

export default BankAccountsTable;
