
import type {
  Account,
  AccountAction,
} from "../types/account.types";

const bcpActions: AccountAction[] = [
  {
    type: "deposit",
    description: "Transferencia de fondos",
    amount: 100,
    date: "2023-01-01",
  },
  {
    type: "deposit",
    description: "Depósito en efectivo",
    amount: 500,
    date: "2023-01-05",
  },
  {
    type: "withdrawal",
    description: "Retiro en cajero",
    amount: 400,
    date: "2023-01-10",
  },
];

const interbankActions: AccountAction[] = [
  {
    type: "deposit",
    description: "Transferencia bancaria",
    amount: 250,
    date: "2023-01-02",
  },
  {
    type: "transfer",
    description: "Pago de servicios",
    amount: 150,
    date: "2023-01-08",
  },
  {
    type: "withdrawal",
    description: "Retiro en ventanilla",
    amount: 200,
    date: "2023-01-12",
  },
];

export const mockAccounts: Account[] = [
  {
    id: 1,
    name: "BCP Ahorros",
    balance: bcpActions.reduce(
      (sum, action) => sum + action.amount,
      0,
    ),
    type: "Ahorros",
    currency: "PEN",
    actions: bcpActions,
  },
  {
    id: 2,
    name: "Interbank Sueldo",
    balance: interbankActions.reduce(
      (sum, action) => sum + action.amount,
      0,
    ),
    type: "Sueldo",
    currency: "USD",
    actions: interbankActions,
  },
];
