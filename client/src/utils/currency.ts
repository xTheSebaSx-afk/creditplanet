import type { Currency } from "@/types/bank-account.types";

const MINOR_UNIT_FACTOR = 100;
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

export function toMinorUnits(amount: number): number {
  const res = Math.round(amount * MINOR_UNIT_FACTOR);
  return res;
}

export function fromMinorUnits(amount: number): number {
  return amount / MINOR_UNIT_FACTOR
}