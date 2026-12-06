import { useEffect, useState } from "react";
import { ArrowDown, Wallet } from "@/assets/icons";
import ExpensesChart from "@/components/ui/ExpensesChart";
import { PATHS } from "@/routes/paths";
import { Link } from "react-router-dom";

const Card = ({
  amount,
  title,
  percentage,
}: {
  amount: number;
  title: string;
  percentage: number;
}) => {
  const formatted = new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(amount);

  return (
    <li
      className={`grow rounded-2xl shadow-lg pl-5 pr-15 py-8 ${amount < 0 ? "bg-[#fde6e5] border-[#fbccc8] border" : "bg-[#eff3fc] border-[#c7e4db] border"}`}
    >
      <article>
        <p>{title}</p>
        <div>
          <span className="font-medium text-xl">{formatted}</span>
          <p className={percentage > 0 ? "text-green-500" : "text-red-500"}>
            {percentage > 0 ? "+" : "-"} {Math.abs(percentage).toFixed(2)}%
          </p>
        </div>
      </article>
    </li>
  );
};

type Presupuesto = {
  name: string;
  max: number;
  current: number;
};

const presupuestos: Presupuesto[] = [
  {
    name: "Personal",
    max: 1000,
    current: 420,
  },
  {
    name: "Vivienda",
    max: 1800,
    current: 950,
  },
  {
    name: "Transporte",
    max: 500,
    current: 230,
  },
  {
    name: "Comida",
    max: 700,
    current: 480,
  },
  {
    name: "Entretenimiento",
    max: 300,
    current: 110,
  },
  {
    name: "Salud",
    max: 250,
    current: 75,
  },
  {
    name: "Educación",
    max: 450,
    current: 210,
  },
  {
    name: "Ahorro",
    max: 1200,
    current: 640,
  },
  {
    name: "Viajes",
    max: 900,
    current: 380,
  },
  {
    name: "Hogar",
    max: 650,
    current: 320,
  },
];

const PresupuestoItem = ({ data }: { data: Presupuesto }) => {
  const percentage = (data.current / data.max) * 100;
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimated(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex justify-between items-center border border-[#eceff6] rounded-xl p-3 my-3">
      <div className="mr-2">
        <div className="rounded-full bg-[#edefff] flex items-center p-2">
          <Wallet className="size-5 md:size-6" color="#0caa69" />
        </div>
      </div>
      <div className="flex w-full flex-col">
        <div className="flex justify-between">
          <p className="text-sm">{data.name}</p>
          <div className="flex items-center gap-5">
            <span className="text-sm text-[#86888e] grow">
              S/. {data.current.toFixed(2)} / S/. {data.max.toFixed(2)}
            </span>
            <p className="text-[#2bb77e] text-sm md:block hidden">
              {percentage.toFixed(1)}%
            </p>
          </div>
        </div>
        <div className="mt-2 h-2 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{
              width: animated ? `${percentage}%` : "0%",
              backgroundColor: "#01b56b",
            }}
          />
        </div>
      </div>
    </div>
  );
};

const Presupuesto = ({ data }: { data: Presupuesto[] }) => {
  const [presupuestoToShow, setPresupuestoToShow] = useState(data);

  useEffect(() => {
    const presupuestoToShow = data.slice(0, 4);
    setPresupuestoToShow(presupuestoToShow);
  }, [data]);

  return (
    <div className="w-full p-6 grow">
      <div className="w-full flex justify-between gap-4">
        <h3>Presupuestos</h3>
        <Link to={PATHS.dashboard.budgets} className="text-[#437ffc]">
          Ver todos
        </Link>
      </div>
      <div className="mt-2">
        {presupuestoToShow.map((p) => {
          return <PresupuestoItem data={p} />;
        })}
      </div>
    </div>
  );
};

type Transaction = {
  date: string;
  amount: number;
  category: string;
  type: "purchase" | "expense";
  account: string;
  description: string;
  accountId: number;
};

const transactions: Transaction[] = [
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
    date: "2023-01-10",
    amount: 90,
    category: "Comida",
    type: "purchase",
    account: "Personal",
    description: "Desayuno café",
    accountId: 1,
  },
];

const TransactionItem = ({ data }: { data: Transaction }) => {
  return (
    <div className="flex justify-between items-center my-3">
      <div className="flex items-center gap-2">
        <div className="rounded-full bg-[#edefff] flex items-center p-2">
          <Wallet className="size-5 md:size-6" color="#0caa69" />
        </div>
        <div>
          <p className="font-semibold">{data.description}</p>
          <span className="text-sm text-[#86888e]">{data.category}</span>
        </div>
      </div>
      <div className="text-right">
        <p className="font-semibold">
          {data.amount > 0 ? "+" : ""} S/.{data.amount.toFixed(2)}
        </p>
        <span className="text-sm text-[#86888e]">
          {data.type === "purchase" ? "Compra" : "Gasto"}
        </span>
      </div>
    </div>
  );
};

const LastsTransactions = ({
  transactions,
}: {
  transactions: Transaction[];
}) => {
  const [transactionsToShow, setTransactionsToShow] = useState(transactions);

  useEffect(() => {
    const transactionsToShow = transactions.slice(0, 5);
    setTransactionsToShow(transactionsToShow);
  }, [transactions]);

  return (
    <div className="w-full p-6 grow">
      <div className="w-full flex justify-between gap-4">
        <h3>Últimos movimientos</h3>
        <Link to={PATHS.dashboard.transactions} className="text-[#437ffc]">
          Ver todos
        </Link>
      </div>
      <div className="mt-2">
        {transactionsToShow.map((t) => {
          return <TransactionItem data={t} />;
        })}
      </div>
    </div>
  );
};

function DashboardPage() {
  const data = [
    {
      category: "Comida",
      amount: 520,
    },
    {
      category: "Servicios",
      amount: 300,
    },
    {
      category: "Transporte",
      amount: 180,
    },
    {
      category: "Otros",
      amount: 40,
    },
  ];

  const [total, setTotal] = useState(0);

  useEffect(() => {
    const total = data.reduce((sum, item) => sum + item.amount, 0);
    setTotal(total);
  }, [data]);

  return (
    <>
      <div className="flex justify-between items-center">
        <h2 className="text-xl">Resumen</h2>
        <button className="bg-[#fcfcfd] px-4 py-1 rounded-xl border-[#dee6f6] border-2 shadow-2xl flex items-center gap-2">
          <p>Este mes</p>
          <ArrowDown color="#606778" />
        </button>
      </div>
      <div className="my-4">
        <ul className="flex w-full justify-between gap-4 flex-wrap">
          <Card amount={total} title="Saldo total" percentage={10} />
          <Card amount={-10} title="Gastos" percentage={-10} />
          <Card amount={10} title="Ingresos" percentage={24} />
          <Card amount={10} title="Ahorros" percentage={50} />
        </ul>
      </div>
      <div className="sm:grid flex flex-wrap sm:grid-cols-2 sm:grid-rows-2 gap-4">
        <div className="sm:col-span-2 grow">
          <ExpensesChart data={data} />
        </div>
        <div className="sm:col-start-1 sm:row-start-2 bg-white border border-[#E4ECF8] shadow-md rounded-3xl grow">
          <Presupuesto data={presupuestos} />
        </div>
        <div className="sm:col-start-2 sm:row-start-2 bg-white border-[#E4ECF8] shadow-md rounded-3xl grow">
          <LastsTransactions transactions={transactions} />
        </div>
      </div>
    </>
  );
}

export default DashboardPage;
