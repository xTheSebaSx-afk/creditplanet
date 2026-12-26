export type Currency = "PEN" | "USD";

export interface BankAccount {
  id: number;
  name: string;
  initialBalance: number;
  type: string;
  currency: Currency;
  userId: string;
}