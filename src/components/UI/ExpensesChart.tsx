import { useEffect, useState } from "react";
import { PieChart, Pie, ResponsiveContainer, Tooltip } from "recharts";

type Expense = {
  category: string;
  amount: number;
};

type Props = {
  data: Expense[];
};

const COLORS = [
  "#2563EB",
  "#3B82F6",
  "#60A5FA",
  "#93C5FD",
  "#38BDF8",
  "#0EA5E9",
  "#0284C7",
];

export default function ExpensesChart({ data }: Props) {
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

  return (
    <article className="bg-white rounded-3xl shadow-md border border-[#E4ECF8] p-6 h-full">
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
                innerRadius={50}
                outerRadius={80}
                paddingAngle={4}
                stroke="#fff"
                strokeWidth={3}
                isAnimationActive
              />

              <Tooltip
                formatter={(value) => [
                  `S/ ${Number(value).toFixed(2)}`,
                  "Monto",
                ]}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xs text-slate-500">Total</span>

            <span className="text-sm font-bold text-slate-800">
              S/ {total.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Leyenda */}
        <div className="flex-1 w-full space-y-5">
          {chartData.map((item, index) => {
            const percentage = (item.amount / total) * 100;

            return (
              <div key={item.category}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span
                      className="size-3 rounded-full"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span className="font-medium text-slate-700">
                      {item.category}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">S/ {item.amount.toFixed(2)}</p>
                    <span className="text-sm text-slate-500">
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
