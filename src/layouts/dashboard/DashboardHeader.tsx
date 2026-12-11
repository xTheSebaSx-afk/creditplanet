
import { Link } from "react-router-dom";

import { Logo, Planet } from "@/assets/icons";
import { PATHS } from "@/routes/paths";

import UserMenu from "./UserMenu";
import type { User } from "@/types/user.types";

type DashboardHeaderProps = {
  user: User;
}

function DashboardHeader({ user }: DashboardHeaderProps) {
  return (
    <header
      className="
        flex items-center justify-between gap-4
        h-20 w-full shrink-0
        px-4
        border-b-2 border-[#dee6f6]
        bg-[#eff2fb]
      "
    >
      <Link
        to={PATHS.home}
        aria-label="Ir a la página principal de CreditPlanet"
        className="shrink-0"
      >
        <Logo
          className="hidden md:block md:w-50"
          color1="#05060d"
          color2="#05060d"
        />

        <Planet className="block size-10 md:hidden" />
      </Link>

      <UserMenu user={user} />
    </header>
  );
}

export default DashboardHeader;
