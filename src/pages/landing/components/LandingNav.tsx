import { Link } from "react-router-dom";
import { useState } from "react";
import { Logo, Menu as MenuIcon } from "@/assets/icons";
import { Button } from "@/components/ui";
import { PATHS } from "@/routes/paths";

const Menu = () => {
  return (
    <>
      <ul className="flex flex-col gap-2 px-5 py-4 bg-white rounded-lg shadow-lg absolute top-15 right-5 md:hidden">
        <li className="text-[#1236c4] hover:underline decoration-[#6d88f3] underline-offset-4">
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
    <nav className="w-full bg-linear-90 from-[#fafbfd] to-[#e5eefc] h-20 text-[#1f2945]">
      <ul className="flex justify-between items-center w-full px-5 flex-wrap">
        <li>
          <Logo className="w-40 h-20" />
        </li>
        <li className="grow mx-auto max-w-130">
          <ul className="md:flex justify-around font-semibold hidden">
            <li className="text-[#1236c4] hover:underline decoration-[#6d88f3] underline-offset-4">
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
        <button className="cursor-pointer ml-2" onClick={() => manageClick()}>
          <MenuIcon className="md:hidden size-10 block" />
        </button>
        {open && <Menu />}
      </ul>
    </nav>
  );
}

export default LandingNav;
