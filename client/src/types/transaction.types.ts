export type TransactionType =
  | "income"
  | "expense"
  | "transfer"
  | "deposit"
  | "withdrawal";

export interface Transaction {
  id: number;
  accountId: number;
  destinationAccountId?: number;
  type: TransactionType;
  amount: number;
  date: string;
  category?: string;
  description: string;
}
