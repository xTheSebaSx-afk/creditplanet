import { Link } from "react-router-dom";
import { Arrow, Bank, Card, Changes, Wallet } from "@/assets/icons";
import { Button, Icon } from "@/components/ui";
import type { Account } from "@/types/account.types";
import { mockAccounts } from "@/mocks/accounts.mock";

const DetailsItem = ({ data }: { data: Account[] }) => {
  return (
    <>
      <div className="flex gap-2 items-center">
        <Icon icon={Wallet} className="size-8" color="#0caa69" />
        <div className="flex flex-col gap-2">
          <h3 className="text-md text-[#73788c]">Saldo total en cuentas</h3>
          <div>
            <span className="text-2xl font-medium">
              S/.{" "}
              {data.reduce((sum, item) => sum + item.balance, 0).toFixed(2) ??
                0}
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
              {data.sort((a, b) => b.balance - a.balance)[0]?.name ??
                "No hay cuenta"}
            </span>
            <p className="text-sm font-medium text-[#838a9b]">
              S/.{" "}
              {data
                .sort((a, b) => b.balance - a.balance)[0]
                ?.balance.toFixed(2) ?? 0}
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
              {data.reduce((sum, item) => sum + item.actions.length, 0) ?? 0}
            </span>
            <Link
              to="/dashboard/movimientos"
              className="block text-sm font-medium text-[#0d47fe]"
            >
              Ver en movimientos <Arrow className="inline size-5" />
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
      <DetailsItem data={mockAccounts} />
    </div>
  );
};

const handleAddAccount = () => {
  console.log("Agregar cuenta");
};

const AccountCard = ({ account }: { account: Account }) => {
  return (
    <tr key={account.name} className="border-b border-[#e5e9f2] last:border-0">
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded-full bg-blue-600" />
          <Link to={`/dashboard/cuentas/${account.id}`}>
            <p className="font-medium">{account.name}</p>
            <p className="text-xs text-[#73788c]">{account.type}</p>
          </Link>
        </div>
      </td>
      <td className="px-4 py-4">
        <span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-600">
          {account.type}
        </span>
      </td>
      <td className="px-4 py-4">
        <div>
          <p>
            {new Intl.NumberFormat("es-PE", {
              style: "currency",
              currency: account.currency,
            }).format(account.balance)}
          </p>
          <p className="text-xs text-green-500">↑ 8.3%</p>
        </div>
      </td>
      <td className="px-4 py-4">{account.currency}</td>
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
          {mockAccounts.map((account) => (
            <AccountCard account={account} key={account.id} />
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

function AccountsPage() {
  return (
    <>
      <div className="w-full flex justify-between mb-6">
        <h2 className="text-xl">Cuentas</h2>
        <Button
          variant="primary"
          onClick={handleAddAccount}
        >
          <Bank className="size-5" />
          Agregar cuenta
        </Button>
      </div>
      <Details />
      {mockAccounts.length > 0 ? <Content /> : <NoContent />}
    </>
  );
}

export default AccountsPage;
