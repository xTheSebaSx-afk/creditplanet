import type { Currency } from "@/types/bank-account.types";

const CURRENCY_FORMATTERS: Record<Currency, Intl.NumberFormat> = {
  PEN: new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }),

  USD: new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "USD",
  }),
};

export function formatCurrency(
  amount: number,
  currency: Currency = "PEN",
): string {
  return CURRENCY_FORMATTERS[currency].format(amount);
}