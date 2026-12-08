import type { BankAccount } from "@/types/bank-account.types";

export const mockBankAccounts: BankAccount[] = [
  {
    id: 1,
    name: "BCP Personal",
    initialBalance: 1000,
    type: "Ahorros",
    currency: "PEN",
  },
  {
    id: 2,
    name: "Interbank Ahorros",
    initialBalance: 500,
    type: "Ahorros",
    currency: "PEN",
  },
  {
    id: 3,
    name: "BBVA Cuenta Corriente",
    initialBalance: 2000,
    type: "Ahorros",
    currency: "PEN"
  }
];