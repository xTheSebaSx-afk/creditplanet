import {
  Bank,
  Bar,
  File,
  Lock,
  Mobile,
  People,
  PieChart,
  Radio,
  Stat,
  StatLine,
  User,
  Verify,
} from "@icons";
import { Button } from "@/components/ui";
import type { JSX } from "react";
import { PATHS } from "@/routes/paths";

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
    <div className="flex flex-col sm:flex-row items-center text-center sm:text-left justify-center py-2 md:border-r md:last:border-r-0 border-slate-300">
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
      icon: (
        <People
          className="size-10 md:size-12 shrink-0 m-2 xl:m-5"
          color="var(--color-primary)"
        />
      ),
      title: "10,000+",
      subtitle: "Usuarios felices",
    },
    {
      icon: (
        <Stat className="size-10 md:size-12 shrink-0 m-2 xl:m-5" color="var(--color-primary)" />
      ),
      title: "1M+",
      subtitle: "Movimientos registrados",
    },
    {
      icon: (
        <Verify
          className="size-10 md:size-12 shrink-0 m-2 xl:m-5"
          color="var(--color-primary)"
        />
      ),
      title: "99.9%",
      subtitle: "Seguridad garantizada",
    },
  ];

  return (
    <section className="grid grid-cols-2 md:grid-cols-3 shadow-lg rounded-4xl bg-primary-soft w-[95%] m-auto relative -top-12.5">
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
    <article className="flex flex-col items-center text-center md:flex-row md:text-left bg-surface rounded-2xl py-3 px-4 gap-2">
      <div className="rounded-2xl bg-icon-background flex items-center p-2 md:p-5">
        {icon}
      </div>
      <div>
        <h3 className="text-[17px] font-semibold">{title}</h3>
        <p className="text-muted text-[13px]">{subtitle}</p>
      </div>
    </article>
  );
};

const Details = () => {
  const details = [
    {
      icon: <Bank className="size-10 md:size-12 shrink-0 m-2 xl:m-5" color="#1cc089" />,
      title: "Múltiples cuentas",
      subtitle:
        "Agrega todas tus cuentas bancarias y controla tu dinero fácilmente.",
    },
    {
      icon: <Bar className="size-10 md:size-12 shrink-0 m-2 xl:m-5" color="#2288fb" />,
      title: "Dashboard completo",
      subtitle:
        "Visualiza de un vistaso tus ingresos, gastos y presupuestos en tiempo real",
    },
    {
      icon: <PieChart className="size-10 md:size-12 shrink-0 m-2 xl:m-5" color="#8160e6" />,
      title: "Presupuestos",
      subtitle:
        "Define límites diarios o mensuales y mantén tus finanzas bajo control.",
    },
    {
      icon: <File className="size-10 md:size-12 shrink-0 m-2 xl:m-5" color="#fc8e22" />,
      title: "Reportes detallados",
      subtitle:
        "Gráficos y estadísticas que te ayudan a entender tus hábitos financieros,",
    },
    {
      icon: <Lock className="size-10 md:size-12 shrink-0 m-2 xl:m-5" color="#24bd9a" />,
      title: "Seguridad garantizada",
      subtitle: "Tus datos protegidos con tecnología de última generación",
    },
    {
      icon: <Mobile className="size-10 md:size-12 shrink-0 m-2 xl:m-5" color="#7351e2" />,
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
        <p className="text-center text-muted font-semibold">
          Herramientas simples, poderosas y diseñadas para ti
        </p>
      </div>
      <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-3 md:grid-rows-2 gap-4 m-auto w-[90%] mt-8">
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
        <span className="text-primary">
          <a href="#functions">Explorar todas las funciones</a>
        </span>
      </div>
      <img
        src="./details.png"
        alt="Indicadores y distribución de gastos del panel financiero"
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
    <li className="flex items-center gap-2 bg-icon-background md:bg-transparent">
      <div className="rounded-full bg-icon-background flex items-center p-4">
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
      icon: <User className="size-9 md:size-13" color="#2171f2" />,
      title: "1. Crea tu cuenta",
      subtitle: "Registrate en segundos y empieza hoy mismo.",
    },
    {
      icon: <Bank className="size-9 md:size-13" color="#1cc089" />,
      title: "2. Agrega tus cuentas",
      subtitle: "Añade todas tus cuentas bancarias como referencia",
    },
    {
      icon: <Radio className="size-9 md:size-13" color="#7857f4" />,
      title: "3. Registra tus movimientos",
      subtitle: "Lleva un registro de tus ingresos y gastos diarios",
    },
    {
      icon: <StatLine className="size-9 md:size-13" color="#2dcb94" />,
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
      <Button variant="white" to={PATHS.register}>
        Crear cuenta gratis
      </Button>
    </section>
  );
};

function LandingBody() {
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

export default LandingBody;
