import { Bank } from "@/assets/icons";
import { Button } from "@/components/ui";

import useAuth from "@/contexts/auth/useAuth";
import { mockBankAccounts } from "@/mocks/bank-accounts.mock";
import { mockTransactions } from "@/mocks/transactions.mock";

import BankAccountCard from "./components/BankAccountCard";
import { getUserBankAccounts } from "@/utils/bank-account";

import { getUserTransactions } from "@/utils/transaction";

import BankAccountSummary from "./components/BankAccountSummary";
import BankAccountsTable from "./components/BankAccountsTable";
import BankAccountsEmptyState from "./components/BankAccountsEmptyState";

function AccountsPage() {

  const { user } = useAuth(); 

  const userAccounts = getUserBankAccounts(
    mockBankAccounts,
    user.userId,
  );
  const userTransactions = getUserTransactions(mockTransactions, userAccounts);

  const handleAddAccount = () => {
    console.log("Agregar cuenta");
  };

  return (
    <>
      <div className="w-full flex justify-between items-center mb-4">
        <h2 className="text-xl">Cuentas</h2>
        {userAccounts.length > 0 && (
          <Button variant="primary" onClick={handleAddAccount}>
            <Bank className="size-5" />
            Agregar cuenta
          </Button>
        )}
      </div>
      {userAccounts.length > 0 ? (
        <>
          <BankAccountSummary
            accounts={userAccounts}
            transactions={userTransactions}
          />
          <div className="w-full overflow-x-auto rounded-xl border border-border my-5 hidden xl:block">
            <BankAccountsTable
              accounts={userAccounts}
              transactions={userTransactions}
            />
          </div>
          <div className="xl:hidden w-full grid sm:grid-cols-2 grid-cols-1 gap-3 my-5">
            {userAccounts.map((account, id) => {
              return (
                <BankAccountCard
                  account={account}
                  transactions={userTransactions}
                  key={id}
                />
              );
            })}
          </div>
        </>
      ) : (
        <BankAccountsEmptyState onAddAccount={handleAddAccount} />
      )}
    </>
  );
}

export default AccountsPage;
