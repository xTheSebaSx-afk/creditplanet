import { Link } from "react-router-dom";
import { useState } from "react";
import { Logo, Menu as MenuIcon } from "@icons";
import { Button } from "@/components/ui";
import { PATHS } from "@/routes/paths";

const Menu = () => {
  return (
    <>
      <ul className="flex flex-col gap-2 px-5 py-4 bg-surface rounded-lg shadow-lg absolute top-full right-3 max-h-[calc(100dvh-5rem)] overflow-y-auto lg:hidden">
        <li className="text-primary hover:underline decoration-primary underline-offset-4">
          <Link to={PATHS.home}>Inicio</Link>
        </li>
        <li className="hover:underline underline-offset-4 decoration-[#c2c6cc]">
          <a href="#functions">Funciones</a>
        </li>
        <li className="hover:underline underline-offset-4 decoration-[#c2c6cc]">
          <a href="">Precios</a>
        </li>
        <li className="hover:underline underline-offset-4 decoration-[#c2c6cc]">
          <a href="">Acerca de</a>
        </li>
        <li className="hover:underline underline-offset-4 decoration-[#c2c6cc]">
          <a href="">Contacto</a>
        </li>
      </ul>
    </>
  );
};

function LandingNav() {
  const [open, setOpen] = useState(false);

  const manageClick = () => {
    setOpen(!open);
  };

  return (
    <nav className="w-full bg-linear-90 from-[#fafbfd] to-[#e5eefc] relative z-10 min-h-20 text-[#1f2945]">
      <ul className="flex justify-between items-center w-full px-3 sm:px-5 flex-wrap">
        <li>
          <Logo className="w-28 min-[400px]:w-40 h-20" />
        </li>
        <li className="grow mx-auto max-w-130">
          <ul className="lg:flex justify-around font-semibold hidden">
            <li className="text-primary hover:underline decoration-primary underline-offset-4">
              <Link to={PATHS.home}>Inicio</Link>
            </li>
            <li className="hover:underline underline-offset-4 decoration-[#c2c6cc]">
              <a href="#functions">Funciones</a>
            </li>
            <li className="hover:underline underline-offset-4 decoration-[#c2c6cc]">
              <a href="">Precios</a>
            </li>
            <li className="hover:underline underline-offset-4 decoration-[#c2c6cc]">
              <a href="">Acerca de</a>
            </li>
            <li className="hover:underline underline-offset-4 decoration-[#c2c6cc]">
              <a href="">Contacto</a>
            </li>
          </ul>
        </li>
        <li className="md:block hidden">
          <ul className="flex gap-2">
            <li>
              <Button variant="secondary" to={PATHS.login}>
                Iniciar sesión
              </Button>
            </li>
            <li>
              <Button variant="primary" to={PATHS.register}>
                Crear cuenta
              </Button>
            </li>
          </ul>
        </li>
        <Button
          className="md:hidden block"
          variant="secondary"
          to={PATHS.login}
        >
          Iniciar sesión
        </Button>
        <button className="cursor-pointer ml-1 lg:hidden rounded-lg focus-visible:outline-2 focus-visible:outline-primary" aria-label="Menú de navegación" aria-expanded={open} onClick={() => manageClick()}>
          <MenuIcon className="lg:hidden size-10 block" />
        </button>
        {open && <Menu />}
      </ul>
    </nav>
  );
}

export default LandingNav;
