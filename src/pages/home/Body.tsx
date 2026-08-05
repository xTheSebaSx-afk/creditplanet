import { Link } from "react-router-dom";
import Bank from "../../assets/bank";
import Bar from "../../assets/bar";
import File from "../../assets/file";
import Lock from "../../assets/lock";
import Mobile from "../../assets/mobile";
import People from "../../assets/people";
import PieChat from "../../assets/pieChart";
import Stat from "../../assets/stat";
import Verify from "../../assets/verify";
import User from "../../assets/user";
import Radio from "../../assets/radio";
import StatLine from "../../assets/statLine";
import Button from "../../components/UI/Button";
import type { JSX } from "react";

const StatCard = ({
  icon,
  title,
  subtitle,
}: {
  icon: JSX.Element;
  title: string;
  subtitle: string;
}) => {
  return (
    <div className=" flex items-center justify-center py-2 md:border-r md:last:border-r-0 border-slate-300">
      {icon}
      <div>
        <span className="font-bold text-xl md:text-2xl">{title}</span>
        <p className="text-sm">{subtitle}</p>
      </div>
    </div>
  );
};

const Stats = () => {
  const stats = [
    {
      icon: <People className="size-10 md:size-12 m-5" />,
      title: "10,000+",
      subtitle: "Usuarios felices",
    },
    {
      icon: <Stat className="size-10 md:size-12 m-5" />,
      title: "1M+",
      subtitle: "Movimientos registrados",
    },
    {
      icon: <Verify className="size-10 md:size-12 m-5" />,
      title: "99.9%",
      subtitle: "Seguridad garantizada",
    },
  ];

  return (
    <section className="grid grid-cols-2 md:grid-cols-3 shadow-lg rounded-4xl bg-[#edf4fc] w-[95%] m-auto relative -top-12.5">
      {stats.map((stat, index) => (
        <div
          className={index == 2 ? "col-span-2 md:col-span-1" : ""}
          key={index}
        >
          <StatCard
            icon={stat.icon}
            title={stat.title}
            subtitle={stat.subtitle}
          />
        </div>
      ))}
    </section>
  );
};

const DetailCard = ({
  icon,
  title,
  subtitle,
}: {
  icon: JSX.Element;
  title: string;
  subtitle: string;
}) => {
  return (
    <article className="flex flex-col items-center text-center md:flex-row md:text-left bg-white rounded-2xl py-3 px-4 gap-2">
      <div className="rounded-2xl bg-[#edefff] flex items-center p-2 md:p-5">
        {icon}
      </div>
      <div>
        <h3 className="text-[17px] font-semibold">{title}</h3>
        <p className="text-[#707480] text-[13px]">{subtitle}</p>
      </div>
    </article>
  );
};

const Details = () => {
  const details = [
    {
      icon: <Bank className="size-10 md:size-12 m-5" />,
      title: "Múltiples cuentas",
      subtitle:
        "Agrega todas tus cuentas bancarias y controla tu dinero fácilmente.",
    },
    {
      icon: <Bar className="size-10 md:size-12 m-5" />,
      title: "Dashboard completo",
      subtitle:
        "Visualiza de un vistaso tus ingresos, gastos y presupuestos en tiempo real",
    },
    {
      icon: <PieChat className="size-10 md:size-12 m-5" />,
      title: "Presupuestos",
      subtitle:
        "Define límites diarios o mensuales y mantén tus finanzas bajo control.",
    },
    {
      icon: <File className="size-10 md:size-12 m-5" />,
      title: "Reportes detallados",
      subtitle:
        "Gráficos y estadísticas que te ayudan a entender tus hábitos financieros,",
    },
    {
      icon: <Lock className="size-10 md:size-12 m-5" />,
      title: "Seguridad garantizada",
      subtitle: "Tus datos protegidos con tecnología de última generación",
    },
    {
      icon: <Mobile className="size-10 md:size-12 m-5" />,
      title: "Accesible en cualquier lugar",
      subtitle: "Disponible en computadoras, tablets y dispositivos móviles",
    },
  ];

  return (
    <section id="functions" className="scroll-m-8">
      <div className="w-[90%] m-auto">
        <h2 className="text-center font-bold text-[#000322]">
          Todo lo que necesitas para tus finanzas
        </h2>
        <p className="text-center text-[#788397] font-semibold">
          Herramientas simples, poderosas y diseñadas para ti
        </p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 md:grid-rows-2 gap-4 m-auto w-[90%] mt-8">
        {details.map((detail, index) => (
          <DetailCard
            key={index}
            icon={detail.icon}
            title={detail.title}
            subtitle={detail.subtitle}
          />
        ))}
      </div>
    </section>
  );
};

const Promo = () => {
  return (
    <section className="w-[90%] bg-linear-60 from-[#d3e3fb] to-[#507eda] m-auto shadow mt-10 rounded-2xl items-center justify-center flex flex-col lg:flex-row px-10 p-10">
      <div className="w-full lg:w-1/2">
        <h2>Conoce tu panorama financiero</h2>
        <p className="w-full lg:w-[90%] my-2 mb-5 text-[#484e6a]">
          Un dashboard intuitivo que te brinda la información clave para tomar
          mejores decisiones cada dia.
        </p>
        <span className="text-[#004cff]">
          <Link to="/">Explorar todas las funciones</Link>
        </span>
      </div>
      <img
        src="./details.png"
        alt="details.png"
        className="w-full max-w-md lg:h-70 lg:w-140 h-55 rounded-3xl rounded-tl-none mt-8 lg:mt-0 lg:ml-8"
      />
    </section>
  );
};

const StepCard = ({
  icon,
  title,
  subtitle,
}: {
  icon: JSX.Element;
  title: string;
  subtitle: string;
}) => {
  return (
    <li className="flex items-center gap-2 bg-[#edefff] md:bg-transparent">
      <div className="rounded-full bg-[#edefff] flex items-center p-4">
        {icon}
      </div>
      <div>
        <span className="text-[13px] font-semibold">{title}</span>
        <p className="text-[12px]">{subtitle}</p>
      </div>
    </li>
  );
};

const Steps = () => {
  const steps = [
    {
      icon: <User className="size-9 md:size-13" />,
      title: "1. Crea tu cuenta",
      subtitle: "Registrate en segundos y empieza hoy mismo.",
    },
    {
      icon: <Bank className="size-9 md:size-13" />,
      title: "2. Agrega tus cuentas",
      subtitle: "Añade todas tus cuentas bancarias como referencia",
    },
    {
      icon: <Radio className="size-9 md:size-13" />,
      title: "3. Registra tus movimientos",
      subtitle: "Lleva un registro de tus ingresos y gastos diarios",
    },
    {
      icon: <StatLine className="size-9 md:size-13" />,
      title: "4. Obtén estadísticas",
      subtitle: "Analiza tus finanzas y toma mejores decisiones",
    },
  ];

  return (
    <div className="mt-10">
      <h2 className="text-2xl font-semibold text-center mb-4">Así de fácil</h2>
      <ul className="grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 w-[90%] m-auto items-center">
        {steps.map((step, index) => (
          <StepCard
            key={index}
            icon={step.icon}
            title={step.title}
            subtitle={step.subtitle}
          />
        ))}
      </ul>
    </div>
  );
};

const Start = () => {
  return (
    <section className="w-[90%] flex flex-col items-center text-center lg:flex-row lg:justify-start lg:text-left bg-[url('/fondo.png')] m-auto py-7 bg-cover bg-right rounded-2xl mt-17 mb-7 gap-10">
      <div className="w-[65%] md:w-[50%] md:flex flex-col items-center lg:items-start lg:ml-15">
        <h2 className="text-[#d2e0f4]">
          Empieza hoy a tomar el control <br />
          de tu dinero
        </h2>
        <p className="text-xs text-[#cae8fc]">
          Miles de personas ya confían en{" "}
          <span className="font-bold">CreditPlanet</span> para gestionar sus
          finanzas
        </p>
      </div>
      <Button type="white" text="Crear cuenta gratis" link="/registro" />
    </section>
  );
};

function Body() {
  return (
    <main className="bg-linear-to-b from-[#d9e7fc] to-[#f9fafc] relative w-full">
      <Stats />
      <Details />
      <Promo />
      <Steps />
      <Start />
    </main>
  );
}

export default Body;
