import { Bank } from "@/assets/icons";
import { Icon } from "@/components/ui";
import type { BankAccount } from "@/types/bank-account.types";
import type { Transaction } from "@/types/transaction.types";
import { getAccountBalance } from "@/utils/bank-account";
import { formatCurrency } from "@/utils/currency";
import {
  getAccountTransactions,
  getRecentTransactions,
} from "@/utils/transaction";
import dayjs from "dayjs";

type BankAccountRowProps = {
  account: BankAccount;
  transactions: readonly Transaction[];
};

function BankAccountRow({ account, transactions }: BankAccountRowProps) {
  const balance = getAccountBalance(account, transactions);

  const accTransactions = getAccountTransactions(transactions, account.id);

  const lastTransaction = getRecentTransactions(accTransactions, 1)[0];

  return (
    <tr className="border-b border-[#e5e9f2] last:border-0 hover:bg-[#eeeeee] transition-colors duration-150">
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <Icon icon={Bank} color="#0759f0" className="size-5 shrink-0" />
          <div>
            <p className="font-medium wrap-anywhere">{account.name}</p>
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
      <td className="px-4 py-4 font-medium whitespace-nowrap">
        {formatCurrency(balance, account.currency)}
      </td>
      <td className="px-4 py-4">{account.currency}</td>
      <td className="px-4 py-4">
        {lastTransaction ? (
          <div className="text-xs">
            <p>{dayjs(lastTransaction.date).format("DD/MM/YYYY HH:mm")}</p>
            <p className="text-[#73788c] wrap-anywhere">{lastTransaction.description}</p>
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
}

export default BankAccountRow;
