export type TransactionType = "purchase" | "expense" | "income";

export interface Transaction {
  date: string;
  amount: number;
  category: string;
  type: TransactionType;
  account: string;
  description: string;
  accountId: number;
}
