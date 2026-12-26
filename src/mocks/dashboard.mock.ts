import type { Budget } from "@/types/budget.types";

export const mockBudgets: Budget[] = [
  { userId: "mock-user-1", name: "Personal", max: 1000, current: 0 },
  { userId: "mock-user-1", name: "Vivienda", max: 1800, current: 0 },
  { userId: "mock-user-1", name: "Transporte", max: 500, current: 0 },
  { userId: "mock-user-1", name: "Comida", max: 700, current: 0 },
  { userId: "mock-user-1", name: "Entretenimiento", max: 300, current: 0 },
  { userId: "mock-user-1", name: "Salud", max: 250, current: 0 },
  { userId: "mock-user-1", name: "Educación", max: 450, current: 0 },
  { userId: "mock-user-1", name: "Servicios", max: 650, current: 0 },
  { userId: "mock-user-2", name: "Comida", max: 500, current: 0 },
  { userId: "mock-user-2", name: "Vivienda", max: 1200, current: 0 },
  { userId: "mock-user-2", name: "Entretenimiento", max: 200, current: 0 },
];
