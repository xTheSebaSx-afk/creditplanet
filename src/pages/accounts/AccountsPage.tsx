import { Bank } from "@/assets/icons";
import { Button } from "@/components/ui";

import { mockCurrentUser } from "@/mocks/users.mock";
import { mockBankAccounts } from "@/mocks/bank-accounts.mock";
import { mockTransactions } from "@/mocks/transactions.mock";

import { getUserBankAccounts } from "@/utils/bank-account";

import { getUserTransactions } from "@/utils/transaction";

import BankAccountSummary from "./components/BankAccountSummary";
import BankAccountsTable from "./components/BankAccountsTable";
import BankAccountsEmptyState from "./components/BankAccountsEmptyState";

function AccountsPage() {
  const userAccounts = getUserBankAccounts(
    mockBankAccounts,
    mockCurrentUser.userId,
  );
  const userTransactions = getUserTransactions(mockTransactions, userAccounts);

  const handleAddAccount = () => {
    console.log("Agregar cuenta");
  };

  return (
    <>
      <div className="w-full flex justify-between mb-6">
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
          <BankAccountsTable
            accounts={userAccounts}
            transactions={userTransactions}
          />
        </>
      ) : (
        <BankAccountsEmptyState onAddAccount={handleAddAccount} />
      )}
    </>
  );
}

export default AccountsPage;
