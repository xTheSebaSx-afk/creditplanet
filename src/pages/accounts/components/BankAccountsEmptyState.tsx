import { Wallet } from "@/assets/icons";
import { Button, Icon } from "@/components/ui";

type BankAccountsEmptyStateProps = {
  onAddAccount: () => void;
};

function BankAccountsEmptyState({ onAddAccount }: BankAccountsEmptyStateProps) {
  return (
    <div className="border-2 border-[#eef1fb] w-full py-10 lg:px-0 px-2 rounded-2xl bg-white flex justify-center items-center flex-col text-center">
      <Icon icon={Wallet} color="#71acfd" className="size-30 p-3" />
      <span className="font-semibold lg:text-3xl md:text-2xl text-xl my-2">
        Todavía no tienes cuentas bancarias
      </span>
      <p className="text-[#4a5676] lg:w-[70%] lg:max-w-max max-w-120">
        Agrega tu primera cuenta bancaria para comenzar a
        registrar tus movimientos y administrar tus finanzas personales.
      </p>
      <Button
        variant="primary"
        className="mt-6 md:text-xl text-sm px-8 py-3 md:w-max w-[90%]"
        onClick={onAddAccount}
      >
        + Agregar cuenta bancaria
      </Button>
    </div>
  );
}

export default BankAccountsEmptyState;
