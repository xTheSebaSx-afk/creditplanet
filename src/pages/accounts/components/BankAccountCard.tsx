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

type BankAccountCardProps = {
  account: BankAccount;
  transactions: readonly Transaction[];
};

function BankAccountCard({ account, transactions }: BankAccountCardProps) {
  const balance = getAccountBalance(account, transactions);

  const accTransactions = getAccountTransactions(transactions, account.id);

  const lastTransaction = getRecentTransactions(accTransactions, 1)[0];

  return (
    <div className="rounded-xl border border-[#e5e9f2] bg-white">
      <div className="px-4 py-4 border-b border-[#e5e5e5]">
        <div className="flex justify-between gap-2">
          <div className="flex items-center gap-1 mb-2 flex-1 min-w-0">
            <Icon icon={Bank} color="#0759f0" className="size-5 shrink-0" />
            <p className="font-semibold wrap-anywhere">{account.name}</p>
          </div>
          <div className="shrink-0">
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
          </div>
        </div>
        <div className="@container flex gap-2 items-center flex-wrap">
          <p className="font-medium text-[clamp(1rem,8cqw,1.25rem)] wrap-anywhere">
            {formatCurrency(balance, account.currency)}
          </p>
          <span className="text-xs text-[#73788c]">{account.currency}</span>
        </div>
      </div>
      <div className="px-4 py-4">
        {lastTransaction ? (
          <div className="text-xs">
            <p>{dayjs(lastTransaction.date).format("DD/MM/YYYY")}</p>
            <p className="text-[#73788c] wrap-anywhere">{lastTransaction.description}</p>
          </div>
        ) : (
          <p className="text-xs text-[#73788c]">Sin movimientos</p>
        )}
      </div>
    </div>
  );
}

export default BankAccountCard;
