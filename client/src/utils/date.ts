import dayjs, { FINANCIAL_TIMEZONE } from "@/config/dayjs";
import type { Dayjs } from "dayjs";

export function getFinancialDate(date?: string): Dayjs{
  return dayjs(date).tz(FINANCIAL_TIMEZONE);
}

export function formatDate(date: string, format = "DD/MM/YYYY HH:mm"): string{
  return getFinancialDate(date).format(format);
}