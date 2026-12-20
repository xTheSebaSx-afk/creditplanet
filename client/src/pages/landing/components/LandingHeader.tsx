import { Check } from "@icons";
import { Button } from "@/components/ui";
import { PATHS } from "@/routes/paths";

function LandingHeader() {
  return (
    <header className="flex items-start lg:justify-center px-5 sm:px-14 py-4 pb-20 w-full h-max lg:gap-10 bg-[linear-gradient(120deg,#dae8fc_0%,#dae8fc_50%,#a1c3f9_60%,#6196fc_100%)]">
      <div className="lg:w-[40%] sm:w-[70%] w-full">
        <h1 className="text-wrap text-4xl sm:text-5xl md:text-6xl font-bold text-[#0c1b31] my-4 md:leading-16">
          Organiza tus finanzas de forma inteligente
        </h1>
        <p className="text-wrap mb-5 text-slate-700 lg:w-[75%]">
          Controla tus gastos, presupuestos y cuentas bancarias desde un solo
          lugar. Toma mejores decisiones y alcanza tus metas financieras.
        </p>
        <div className="flex items-center justify-start w-full gap-3 flex-wrap">
          <Button
            to={PATHS.register}
            className="px-7 py-3 text-white"
            variant="primary"
          >
            Comenzar Gratis
          </Button>
          <span className="text-[#474e58] flex gap-2 items-center">
            <Check color="#409379" className="size-6 shrink-0" /> No necesitas tarjeta de crédito
          </span>
        </div>
      </div>
      <div className="w-max rounded-2xl bg-[#80acfb] overflow-hidden shadow-2xl shadow-[#0b0c0c]">
        <img
          src="./dashboard.png"
          alt="Vista del resumen financiero de CreditPlanet"
          className="lg:w-163 lg:h-100 w-0 rounded-3xl"
        />
      </div>
    </header>
  );
}

export default LandingHeader;
