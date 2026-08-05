import Check from "../../assets/check.tsx";
import Button from "../../components/UI/Button.tsx";

function Header() {
  return (
    <header className="flex items-start lg:justify-center px-14 py-4 pb-20 w-full h-max gap-10 bg-[linear-gradient(120deg,#dae8fc_0%,#dae8fc_50%,#a1c3f9_60%,#6196fc_100%)]">
      <div className="lg:w-[40%] sm:w-[70%] w-full">
        <h1 className="text-wrap text-5xl md:text-6xl font-bold text-[#0c1b31] my-4 md:leading-16">
          Organiza tus finanzas de forma inteligente
        </h1>
        <p className="text-wrap mb-5 text-[#2c3342 lg:w-[75%]">
          Controla tus gastos, presupuestos y cuentas bancarias desde un solo
          lugar. Toma mejores decisiones y alcanza tus metas financieras.
        </p>
        <div className="flex items-center justify-start w-full gap-3 flex-wrap">
          <Button
            text="Comenzar Gratis"
            link="/registro"
            className="px-7 py-3 text-[#ffffff]"
            type="primary"
          />
          <span className="text-[#474e58] flex gap-2">
            <Check /> No necesitas tarjeta de crédito
          </span>
        </div>
      </div>
      <div className="w-max rounded-2xl bg-[#80acfb] overflow-hidden shadow-2xl shadow-[#0b0c0c]">
        <img
          src="./dashboard.png"
          alt="dashboard.png"
          className="lg:w-163 lg:h-100 w-0 rounded-3xl"
        />
      </div>
    </header>
  );
}

export default Header;
