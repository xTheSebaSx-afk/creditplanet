
export type Currency = "PEN" | "USD";

export type AccountActionType =
  | "transfer"
  | "deposit"
  | "withdrawal";

export interface AccountAction {
  type: AccountActionType;
  description: string;
  amount: number;
  date: string;
}

export interface Account {
  id: number;
  name: string;
  balance: number;
  type: string;
  currency: Currency;
  actions: AccountAction[];
}
