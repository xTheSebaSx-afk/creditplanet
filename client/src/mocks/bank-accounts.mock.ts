
import type { BankAccount } from "@/types/bank-account.types";

export const mockBankAccounts: BankAccount[] = [
  {
    id: 1,
    userId: "mock-user-1",
    name: "BCP Personal",
    initialBalance: 1000,
    type: "Ahorros",
    currency: "PEN",
  },
  {
    id: 2,
    userId: "mock-user-1",
    name: "Interbank Ahorros",
    initialBalance: 500,
    type: "Ahorros",
    currency: "PEN",
  },
  {
    id: 3,
    userId: "mock-user-1",
    name: "BCP Dólares",
    initialBalance: 300,
    type: "Ahorros",
    currency: "USD",
  },
  {
    id: 4,
    userId: "mock-user-1",
    name: "BBVA Sueldo",
    initialBalance: 800,
    type: "Sueldo",
    currency: "PEN",
  },
  {
    id: 5,
    userId: "mock-user-2",
    name: "BCP Personal",
    initialBalance: 1500,
    type: "Ahorros",
    currency: "PEN",
  },
  {
    id: 6,
    userId: "mock-user-2",
    name: "Interbank Dólares",
    initialBalance: 450,
    type: "Ahorros",
    currency: "USD",
  },
];
