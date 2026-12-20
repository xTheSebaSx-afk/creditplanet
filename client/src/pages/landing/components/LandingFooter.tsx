import { Logo } from "@icons";

function LandingFooter() {
  return (
    <footer className="bg-[#021a37] text-[#dfe2e6] py-8">
      <ul className="w-full grid grid-cols-2 gap-5 px-4 sm:flex sm:justify-around items-start m-auto">
        <li className="col-span-2">
          <Logo className="w-40" color1="#fff" color2="#fff" />
          <p className="text-[#5c677c] text-[12px]">
            Tu dinero. tus decisiones,
            <br />
            tu futuro.
          </p>
        </li>
        <li>
          <ul>
            <li>Producto</li>
            <li className="text-[#959fb4]">Funciones</li>
            <li className="text-[#959fb4]">Precios</li>
            <li className="text-[#959fb4]">Preguntas Frecuentes</li>
          </ul>
        </li>
        <li>
          <ul>
            <li>Recursos</li>
            <li className="text-[#959fb4]">Blog</li>
            <li className="text-[#959fb4]">Guías</li>
            <li className="text-[#959fb4]">Consejos Financieros</li>
          </ul>
        </li>
        <li>
          <ul>
            <li>Compañía</li>
            <li className="text-[#959fb4]">Acerca de</li>
            <li className="text-[#959fb4]">Contacto</li>
            <li className="text-[#959fb4]">Privacidad</li>
          </ul>
        </li>
      </ul>
      <p className="text-center mt-4">
        Copyright © {new Date().getFullYear()} CreditPlanet. Todos los derechos
        reservados.
      </p>
    </footer>
  );
}

export default LandingFooter;
