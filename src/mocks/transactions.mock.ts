
import type { Transaction } from "@/types/transaction.types";

export const mockTransactions: Transaction[] = [
  // ==========================================
  // USER 1 - SEBASTIAN
  // ==========================================

  // BCP Personal - PEN

  {
    id: 1,
    accountId: 1,
    type: "income",
    amount: 2800,
    date: "2026-12-01",
    category: "Sueldo",
    description: "Sueldo mensual de diciembre",
  },
  {
    id: 2,
    accountId: 1,
    type: "expense",
    amount: 25.50,
    date: "2026-12-01",
    category: "Comida",
    description: "Compra de almuerzo",
  },
  {
    id: 3,
    accountId: 1,
    type: "expense",
    amount: 150,
    date: "2026-12-02",
    category: "Personal",
    description: "Compra de ropa",
  },
  {
    id: 4,
    accountId: 1,
    destinationAccountId: 2,
    type: "transfer",
    amount: 500,
    date: "2026-12-02",
    description: "Transferencia a mis ahorros Interbank",
  },
  {
    id: 5,
    accountId: 1,
    type: "withdrawal",
    amount: 200,
    date: "2026-12-03",
    description: "Retiro de efectivo en cajero BCP",
  },
  {
    id: 6,
    accountId: 1,
    type: "expense",
    amount: 45,
    date: "2026-12-03",
    category: "Comida",
    description: "Transferencia externa por pedido de comida",
  },
  {
    id: 7,
    accountId: 1,
    type: "income",
    amount: 350,
    date: "2026-12-04",
    category: "Trabajo independiente",
    description: "Transferencia recibida de cliente",
  },
  {
    id: 8,
    accountId: 1,
    type: "expense",
    amount: 120,
    date: "2026-12-04",
    category: "Servicios",
    description: "Pago de electricidad",
  },
  {
    id: 9,
    accountId: 1,
    type: "deposit",
    amount: 100,
    date: "2026-12-05",
    description: "Deposito de efectivo propio",
  },
  {
    id: 10,
    accountId: 1,
    type: "expense",
    amount: 18.50,
    date: "2026-12-05",
    category: "Transporte",
    description: "Pago de taxi mediante transferencia externa",
  },
  {
    id: 11,
    accountId: 1,
    type: "expense",
    amount: 85.90,
    date: "2026-12-06",
    category: "Entretenimiento",
    description: "Compra de entradas al cine",
  },
  {
    id: 12,
    accountId: 1,
    type: "expense",
    amount: 180,
    date: "2026-12-07",
    category: "Educación",
    description: "Transferencia externa por curso virtual",
  },

  // Interbank Ahorros - PEN

  {
    id: 13,
    accountId: 2,
    type: "deposit",
    amount: 250,
    date: "2026-12-03",
    description: "Deposito de ahorros en efectivo",
  },
  {
    id: 14,
    accountId: 2,
    type: "withdrawal",
    amount: 150,
    date: "2026-12-04",
    description: "Retiro en cajero Interbank",
  },
  {
    id: 15,
    accountId: 2,
    type: "expense",
    amount: 89.90,
    date: "2026-12-05",
    category: "Servicios",
    description: "Pago de internet mensual",
  },
  {
    id: 16,
    accountId: 2,
    destinationAccountId: 1,
    type: "transfer",
    amount: 120,
    date: "2026-12-06",
    description: "Transferencia de Interbank a mi cuenta BCP",
  },
  {
    id: 17,
    accountId: 2,
    type: "income",
    amount: 180,
    date: "2026-12-07",
    category: "Ventas",
    description: "Transferencia externa por venta de audifonos",
  },
  {
    id: 18,
    accountId: 2,
    type: "expense",
    amount: 65.40,
    date: "2026-12-08",
    category: "Comida",
    description: "Compra en supermercado",
  },

  // BCP Dolares - USD

  {
    id: 19,
    accountId: 3,
    type: "income",
    amount: 450,
    date: "2026-12-01",
    category: "Trabajo independiente",
    description: "Pago internacional por desarrollo web",
  },
  {
    id: 20,
    accountId: 3,
    type: "expense",
    amount: 20,
    date: "2026-12-02",
    category: "Servicios",
    description: "Suscripcion mensual de software",
  },
  {
    id: 21,
    accountId: 3,
    type: "deposit",
    amount: 100,
    date: "2026-12-03",
    description: "Deposito de efectivo en dolares",
  },
  {
    id: 22,
    accountId: 3,
    type: "withdrawal",
    amount: 50,
    date: "2026-12-04",
    description: "Retiro de dolares en efectivo",
  },
  {
    id: 23,
    accountId: 3,
    type: "expense",
    amount: 59.99,
    date: "2026-12-05",
    category: "Entretenimiento",
    description: "Compra de videojuego internacional",
  },
  {
    id: 24,
    accountId: 3,
    type: "expense",
    amount: 15,
    date: "2026-12-07",
    category: "Educación",
    description: "Pago a proveedor externo por libro digital",
  },

  // BBVA Sueldo - PEN
  // Intentionally has no transactions.
  // Used to test accounts without movements.

  // ==========================================
  // USER 2 - ANDREA
  // ==========================================

  // BCP Personal - PEN

  {
    id: 25,
    accountId: 5,
    type: "income",
    amount: 3200,
    date: "2026-12-01",
    category: "Sueldo",
    description: "Sueldo mensual de diciembre",
  },
  {
    id: 26,
    accountId: 5,
    type: "expense",
    amount: 950,
    date: "2026-12-02",
    category: "Vivienda",
    description: "Transferencia externa por alquiler",
  },
  {
    id: 27,
    accountId: 5,
    type: "expense",
    amount: 180.50,
    date: "2026-12-03",
    category: "Comida",
    description: "Compra en supermercado",
  },
  {
    id: 28,
    accountId: 5,
    type: "withdrawal",
    amount: 300,
    date: "2026-12-04",
    description: "Retiro de efectivo",
  },
  {
    id: 29,
    accountId: 5,
    type: "deposit",
    amount: 150,
    date: "2026-12-05",
    description: "Deposito de efectivo propio",
  },
  {
    id: 30,
    accountId: 5,
    type: "income",
    amount: 250,
    date: "2026-12-06",
    category: "Trabajo independiente",
    description: "Transferencia recibida por asesoria",
  },
  {
    id: 31,
    accountId: 5,
    type: "expense",
    amount: 75,
    date: "2026-12-08",
    category: "Transporte",
    description: "Pago de transporte",
  },

  // Interbank Dolares - USD

  {
    id: 32,
    accountId: 6,
    type: "income",
    amount: 200,
    date: "2026-12-01",
    category: "Trabajo independiente",
    description: "Ingreso por servicio internacional",
  },
  {
    id: 33,
    accountId: 6,
    type: "deposit",
    amount: 100,
    date: "2026-12-02",
    description: "Deposito de efectivo en dolares",
  },
  {
    id: 34,
    accountId: 6,
    type: "expense",
    amount: 49.99,
    date: "2026-12-03",
    category: "Entretenimiento",
    description: "Compra de videojuego",
  },
  {
    id: 35,
    accountId: 6,
    type: "withdrawal",
    amount: 80,
    date: "2026-12-05",
    description: "Retiro de efectivo en dolares",
  },
  {
    id: 36,
    accountId: 6,
    type: "expense",
    amount: 30,
    date: "2026-12-07",
    category: "Servicios",
    description: "Pago de suscripcion internacional",
  },

  // ==========================================
  // USER 3 - DANIEL
  // No bank accounts or transactions.
  // ==========================================
];
