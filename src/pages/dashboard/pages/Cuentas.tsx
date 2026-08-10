import { Link } from "react-router-dom";
import Bank from "../../../assets/bank";
import Card from "../../../assets/card";
import Changes from "../../../assets/changes";
import Waller from "../../../assets/wallet";
import Button from "../../../components/UI/Button";
import Icon from "../../../components/UI/Icon";
import Arrow from "../../../assets/arrow";

type Action = {
  type: "Transferencia" | "Depósito" | "Retiro";
  description: string;
  amount: number;
  date: string;
};

type Data = {
  name: string;
  id: number;
  total: number;
  tipo: string;
  moneda: "PEN" | "USD";
  acciones: Action[];
};

const actionsBCP: Action[] = [
  {
    type: "Depósito",
    description: "Transferencia de fondos",
    amount: 100,
    date: "2023-01-01",
  },
  {
    type: "Depósito",
    description: "Depósito en efectivo",
    amount: 500,
    date: "2023-01-05",
  },
  {
    type: "Retiro",
    description: "Retiro en cajero",
    amount: 400,
    date: "2023-01-10",
  },
];

const actionsInterbank: Action[] = [
  {
    type: "Depósito",
    description: "Transferencia bancaria",
    amount: 250,
    date: "2023-01-02",
  },
  {
    type: "Transferencia",
    description: "Pago de servicios",
    amount: 150,
    date: "2023-01-08",
  },
  {
    type: "Retiro",
    description: "Retiro en ventanilla",
    amount: 200,
    date: "2023-01-12",
  },
];

const data: Data[] = [
  {
    name: "BCP Ahorros",
    id: 1,
    total: actionsBCP.reduce((sum, item) => sum + item.amount, 0),
    tipo: "Ahorros",
    moneda: "PEN",
    acciones: actionsBCP,
  },
  {
    name: "Interbank Sueldo",
    id: 2,
    total: actionsInterbank.reduce((sum, item) => sum + item.amount, 0),
    tipo: "Sueldo",
    moneda: "PEN",
    acciones: actionsInterbank,
  },
];

const DetailsItem = ({ data }: { data: Data[] }) => {
  return (
    <>
      <div className="flex gap-2 items-center">
        <Icon icon={Waller} className="size-8" color="#0caa69" />
        <div className="flex flex-col gap-2">
          <h3 className="text-md text-[#73788c]">Saldo total en cuentas</h3>
          <div>
            <span className="text-2xl font-medium">
              S/.{" "}
              {data.reduce((sum, item) => sum + item.total, 0).toFixed(2) ?? 0}
            </span>
            <p className="text-sm font-medium text-green-500">↑ 8.3%</p>
          </div>
        </div>
      </div>
      <div className="flex gap-2 items-center">
        <Icon icon={Bank} className="size-8" color="#0caa69" />
        <div>
          <h3 className="text-md text-[#73788c]">Total de cuentas</h3>
          <div>
            <span className="text-2xl font-medium">{data.length ?? 0}</span>
            <p className="text-[#838a9b] font-medium text-sm">
              Cuentas activas
            </p>
          </div>
        </div>
      </div>
      <div className="flex gap-2 items-center">
        <Icon icon={Card} className="size-8" color="#0caa69" />
        <div>
          <h3 className="text-md text-[#73788c]">Cuenta con mayor saldo</h3>
          <div>
            <span className="text-xl font-medium">
              {data.sort((a, b) => b.total - a.total)[0]?.name ??
                "No hay cuenta"}
            </span>
            <p className="text-sm font-medium text-[#838a9b]">
              S/.{" "}
              {data.sort((a, b) => b.total - a.total)[0]?.total.toFixed(2) ?? 0}
            </p>
          </div>
        </div>
      </div>
      <div className="flex gap-2 items-center">
        <Icon icon={Changes} className="size-8" color="#0caa69" />
        <div>
          <h3 className="text-md text-[#73788c]">Movimientos este mes</h3>
          <div>
            <span className="text-2xl font-medium">
              {data.reduce((sum, item) => sum + item.acciones.length, 0) ?? 0}
            </span>
            <Link
              to="/dashboard/movimientos"
              className="block text-sm font-medium text-[#0d47fe]"
            >
              Ver en movimientos {" "}
              <Arrow className="inline size-5" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

const Details = () => {
  return (
    <div className="w-full p-6 flex justify-around gap-2 bg-white rounded-2xl shadow-md divide-x divide-[#eff2fb]">
      <DetailsItem data={data} />
    </div>
  );
};

const handleAddAccount = () => {
  console.log("Agregar cuenta");
};

const AccountCard = ({ account }: { account: Data }) => {
  return (
    <tr key={account.name} className="border-b border-[#e5e9f2] last:border-0">
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded-full bg-blue-600" />
          <Link to={`/dashboard/cuentas/${account.id}`}>
            <p className="font-medium">{account.name}</p>
            <p className="text-xs text-[#73788c]">{account.tipo}</p>
          </Link>
        </div>
      </td>
      <td className="px-4 py-4">
        <span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-600">
          {account.tipo}
        </span>
      </td>
      <td className="px-4 py-4">
        <div>
          <p className="font-medium">S/ {account.total.toFixed(2)}</p>
          <p className="text-xs text-green-500">↑ 8.3%</p>
        </div>
      </td>
      <td className="px-4 py-4">{account.moneda}</td>
      <td className="px-4 py-4">
        <div className="text-xs">
          <p>Hoy, 10:30 AM</p>
          <p className="text-[#73788c]">Supermercado Wong</p>
        </div>
      </td>
      <td className="px-4 py-4">
        <button className="flex size-10 items-center justify-center rounded-lg border border-[#e5e9f2]">
          ⋮
        </button>
      </td>
    </tr>
  );
};

const Content = () => {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#e5e9f2] my-5">
      <table className="w-full text-sm">
        <thead className="bg-[#fbfcfe]">
          <tr className="border-b border-[#e5e9f2] text-[#73788c]">
            <th className="px-4 py-4 text-left font-medium">Cuenta</th>
            <th className="px-4 py-4 text-left font-medium">Tipo</th>
            <th className="px-4 py-4 text-left font-medium">Saldo actual</th>
            <th className="px-4 py-4 text-left font-medium">Moneda</th>
            <th className="px-4 py-4 text-left font-medium">
              Último movimiento
            </th>
            <th className="px-4 py-4 text-left font-medium">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {data.map((account) => (
            <AccountCard account={account} />
          ))}
        </tbody>
      </table>
    </div>
  );
};

const NoContent = () => {
  return (
    <div>
      <h3 className="text-xl">No tienes cuentas</h3>
    </div>
  );
};

function Cuentas() {
  return (
    <>
      <div className="w-full flex justify-between mb-6">
        <h2 className="text-xl">Cuentas</h2>
        <Button
          type="primary"
          text="+ Agregar cuenta"
          onClick={handleAddAccount}
        />
      </div>
      <Details />
      {data.length > 0 ? <Content /> : <NoContent />}
    </>
  );
}

export default Cuentas;
