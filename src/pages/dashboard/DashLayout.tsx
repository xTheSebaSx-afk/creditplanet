import { type ComponentType } from "react";
import ArrowDown from "../../assets/arrowDown";
import Bell from "../../assets/bell";
import Logo from "../../assets/logo";
import { Link, NavLink, Outlet } from "react-router-dom";
import Home from "../../assets/home";
import Card from "../../assets/card";
import Changes from "../../assets/changes";
import Planet from "../../assets/planet";
import Waller from "../../assets/wallet";
import Category from "../../assets/category";
import Config from "../../assets/config";
import File from "../../assets/file";

const UserIcon = () => {
  return (
    <div className="flex items-center gap-2 md:grow-0 grow md:w-auto w-1/5">
      <Bell className="md:size-7 size-5" color="#2057bb" />
      <div className="rounded-full">
        <img src="/user.png" alt="user" className="md:size-13 size-10" />
      </div>
      <div className="md:block hidden">
        <span className="">Nombre de usuario</span>
        <p className="text-[#8f949f]">Miembro</p>
      </div>
      <div className="rounded-full">
        <ArrowDown className="size-4" />
      </div>
    </div>
  );
};

const Header = () => {
  return (
    <header className="flex justify-between items-center h-20 w-full border-b-[#dee6f6] border-b-2 bg-[#eff2fb] px-4 ">
      <Link to="/">
        <Logo
          className="md:w-50 md:block hidden"
          color1="#05060d"
          color2="#05060d"
        />
      </Link>
      <Link to="/" className="w-1/8 md:hidden block grow">
        <Planet className="" />
      </Link>
      <NavBar className="flex flex-row items-center md:hidden" className2="grow" />
      <UserIcon />
    </header>
  );
};

const NavItem = ({
  name,
  icon: Icon,
  path,
}: {
  name: string;
  icon: ComponentType<{
    className?: string;
    color?: string;
  }>;
  path: string;
}) => {
  return (
    <NavLink
      end={path === "/dashboard"}
      to={path}
      className={({ isActive }) =>
        `flex items-center gap-2 p-3 rounded-2xl transition
        ${
          isActive
            ? "bg-[#0759f0] text-white"
            : "text-[#5c626b] hover:bg-[#BAD6FF]"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon className="size-5" color={isActive ? "#ffffff" : "#5c626b"} />
          <span>{name}</span>
        </>
      )}
    </NavLink>
  );
};

const NavBar = (props: { className?: string, className2?: string }) => {
  const items = [
    {
      name: "Inicio",
      icon: Home,
      path: "/dashboard",
    },
    {
      name: "Cuentas",
      icon: Card,
      path: "/dashboard/cuentas",
    },
    {
      name: "Movimientos",
      icon: Changes,
      path: "/dashboard/movimientos",
    },
    {
      name: "Presupuestos",
      icon: Waller,
      path: "/dashboard/presupuestos",
    },
    {
      name: "Reportes",
      icon: File,
      path: "/dashboard/reportes",
    },
    {
      name: "Categorías",
      icon: Category,
      path: "/dashboard/categorias",
    },
    {
      name: "Ajustes",
      icon: Config,
      path: "/dashboard/ajustes",
    },
  ];

  return (
    <nav className={"bg-[#eff2fb] md:w-1/5 md:max-w-80 md:border-r border-[#e6edfa] overflow-y-auto overflow-x-auto" + props.className2}>
      <ul className={"p-2 " + props.className}>
        {items.map((item) => (
          <li
            key={item.name}
            className="mt-2 rounded-2xl hover:bg-[#BAD6FF] transition duration-300 text-[#5c626b]"
          >
            <NavItem {...item} />
          </li>
        ))}
      </ul>
    </nav>
  );
};

const Main = () => {
  return (
    <main className="flex flex-1 overflow-hidden  bg-[#f0f5fd]">
      <NavBar className="md:flex md:flex-col hidden h-full" />
      <section className="flex-1 overflow-y-auto bg-[#f5f8fd] p-6">
        <Outlet />
      </section>
    </main>
  );
};

function DashLayout() {
  return (
    <>
      <div className="h-screen flex flex-col">
        <Header />
        <Main />
      </div>
    </>
  );
}

export default DashLayout;
