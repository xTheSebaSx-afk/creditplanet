import { isExpense } from "@/utils/transaction";
import type { Budget } from "@/types/budget.types";
import type { Transaction } from "@/types/transaction.types";

export const mockBudgets: Budget[] = [
  { name: "Personal", max: 1000, current: 420 },
  { name: "Vivienda", max: 1800, current: 950 },
  { name: "Transporte", max: 500, current: 230 },
  { name: "Comida", max: 700, current: 480 },
  { name: "Entretenimiento", max: 300, current: 110 },
  { name: "Salud", max: 250, current: 75 },
  { name: "Educación", max: 450, current: 210 },
  { name: "Ahorro", max: 1200, current: 640 },
  { name: "Viajes", max: 900, current: 380 },
  { name: "Hogar", max: 650, current: 320 },
];

export const mockTransactions: Transaction[] = [
  {
    date: "2023-01-01",
    amount: 100,
    category: "Comida",
    type: "purchase",
    account: "Personal",
    description: "Salsa de chocolate",
    accountId: 1,
  },
  {
    date: "2023-01-02",
    amount: 150,
    category: "Transporte",
    type: "purchase",
    account: "Personal",
    description: "Pasaje taxi",
    accountId: 1,
  },
  {
    date: "2023-01-03",
    amount: 200,
    category: "Servicios",
    type: "purchase",
    account: "Personal",
    description: "Pago de agua",
    accountId: 1,
  },
  {
    date: "2023-01-04",
    amount: 75,
    category: "Comida",
    type: "purchase",
    account: "Personal",
    description: "Almuerzo restaurante",
    accountId: 1,
  },
  {
    date: "2023-01-05",
    amount: 300,
    category: "Otros",
    type: "purchase",
    account: "Personal",
    description: "Compra ropa",
    accountId: 1,
  },
  {
    date: "2023-01-06",
    amount: 80,
    category: "Servicios",
    type: "purchase",
    account: "Personal",
    description: "Internet mensual",
    accountId: 1,
  },
  {
    date: "2023-01-07",
    amount: 120,
    category: "Comida",
    type: "purchase",
    account: "Personal",
    description: "Supermercado",
    accountId: 1,
  },
  {
    date: "2023-01-08",
    amount: 45,
    category: "Transporte",
    type: "purchase",
    account: "Personal",
    description: "Gasolina",
    accountId: 1,
  },
  {
    date: "2023-01-09",
    amount: 250,
    category: "Otros",
    type: "purchase",
    account: "Personal",
    description: "Cinema tickets",
    accountId: 1,
  },
  {
    date: "2026-02-10",
    amount: 90,
    category: "Comida",
    type: "purchase",
    account: "Personal",
    description: "Desayuno café",
    accountId: 1,
  },
  {
    date: "2026-01-11",
    amount: 100,
    category: "Trabajo",
    type: "expense",
    account: "Personal",
    description: "Compra de materiales",
    accountId: 1
  },

  {
    date: "2023-01-01",
    amount: 2500,
    category: "Sueldo",
    type: "income",
    account: "Personal",
    description: "Sueldo mensual",
    accountId: 1,
  },
  {
    date: "2023-01-08",
    amount: 450,
    category: "Trabajo independiente",
    type: "income",
    account: "Personal",
    description: "Desarrollo de página web",
    accountId: 1,
  },
  {
    date: "2025-01-10",
    amount: 150,
    category: "Otros ingresos",
    type: "income",
    account: "Personal",
    description: "Venta de producto",
    accountId: 1,
  },

];


export const mockExpenses: ExpenseByCategory[] =
  Object.entries(
    mockTransactions
      .filter(isExpense)
      .reduce<Record<string, number>>(
        (accumulator, transaction) => {
          accumulator[transaction.category] =
            (accumulator[transaction.category] ?? 0) +
            transaction.amount;

          return accumulator;
        },
        {},
      ),
  ).map(([category, amount]) => ({
    category,
    amount,
  }));

import type { ExpenseByCategory } from "@/types/expense.types";