import { Wallet } from "@/assets/icons";
import { Button, Icon } from "@/components/ui";
import dayjs from "dayjs";

type BankAccountsEmptyStateProps = {
  onAddAccount: () => void;
};

function BankAccountsEmptyState({
  onAddAccount
}: BankAccountsEmptyStateProps) {

  console.log(dayjs().month(), dayjs().year());

  return (
    <div className="border-2 border-[#eef1fb] size-full rounded-2xl bg-white flex justify-center items-center flex-col text-center">
      <Icon icon={Wallet} color="#71acfd" className="size-50 p-3" />
      <span className="font-semibold text-3xl my-2">Todavía no tienes cuentas bancarias</span>
      <p className="text-[#4a5676]">Agrega tu primera cuenta bancaria para comenzar a <br />registrar tus movimientos y administrar tus finanzas personales.</p>
      <Button variant="primary" className="mt-6 text-xl px-8 py-3" onClick={onAddAccount}>
        + Crea tu cuenta bancaria
        </Button>
    </div>
  );
}

export default BankAccountsEmptyState;
