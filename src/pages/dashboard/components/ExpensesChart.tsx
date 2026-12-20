import type { Currency } from "@/types/bank-account.types";
import { useEffect, useState } from "react";
import { PieChart, Pie, ResponsiveContainer, Tooltip } from "recharts";

import type { ExpenseByCategory } from "@/types/expense.types";
import { formatCurrency } from "@/utils/currency";

interface ExpensesChartProps {
  data: ExpenseByCategory[];
  currency?: Currency;
}

const COLORS = [
  "#2563EB",
  "#3B82F6",
  "#60A5FA",
  "#93C5FD",
  "#38BDF8",
  "#0EA5E9",
  "#0284C7",
];

export default function ExpensesChart({ data, currency="PEN" }: ExpensesChartProps) {
  const total = data.reduce((sum, item) => sum + item.amount, 0);

  const chartData = data.map((item, index) => ({
    ...item,
    fill: COLORS[index % COLORS.length],
  }));

  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimated(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  if (total <= 0) {
    return (
      <article
        className="
      bg-surface rounded-3xl shadow-sm
      border border-border p-6
    "
      >
        <h3 className="font-semibold text-slate-800">Gastos por categoría</h3>

        <div
          className="
        flex flex-col items-center
        justify-center min-h-56
      "
        >
          <p className="text-muted text-sm">No hay gastos registrados.</p>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-surface rounded-3xl shadow-md border border-border p-6 h-full">
      <h3 className="text-lg font-semibold text-slate-800 mb-6">
        Gastos por categoría
      </h3>

      <div className="flex lg:flex-row items-center gap-8 flex-wrap justify-center">
        <div className="relative w-56 h-56 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="amount"
                nameKey="category"
                innerRadius={68}
                outerRadius={98}
                paddingAngle={4}
                stroke="#fff"
                strokeWidth={3}
                isAnimationActive
              />

              <Tooltip
                formatter={(value) => [
                  formatCurrency(Number(value ?? 0), currency),
                  "Monto",
                ]}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xs text-muted">Total</span>

            <span className="max-w-32 text-center text-xs leading-tight tabular-nums font-bold text-slate-800 wrap-anywhere">
              {formatCurrency(total, currency)}
            </span>
          </div>
        </div>
        <div className="flex-1 basis-72 min-w-0 w-full space-y-5">
          {chartData.map((item, index) => {
            const percentage = total > 0 ? (item.amount / total) * 100 : 0;
            return (
              <div key={item.category}>
                <div className="flex flex-wrap gap-x-3 justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span
                      className="size-3 rounded-full"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span className="font-medium text-slate-700">
                      {item.category}
                    </span>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="font-semibold">
                      {formatCurrency(item.amount, currency)}
                    </p>
                    <span className="text-sm text-muted">
                      {percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all ease-out"
                    style={{
                      width: animated ? `${percentage}%` : "0%",
                      backgroundColor: item.fill,
                      transitionDuration: "900ms",
                      transitionDelay: `${index * 150}ms`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}
