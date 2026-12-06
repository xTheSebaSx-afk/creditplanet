import { NavLink } from "react-router-dom";

import type { NavigationItem } from "./dashboard.navigation";

function NavItem({
  name,
  icon: IconComponent,
  path,
  end = false,
}: NavigationItem) {
  return (
    <NavLink
      to={path}
      end={end}
      className={({ isActive }) =>
        `
          flex items-center gap-2
          p-3 rounded-2xl
          whitespace-nowrap
          transition-colors duration-200
          focus-visible:outline-2
          focus-visible:outline-blue-500

          ${
            isActive
              ? "bg-[#0759f0] text-white"
              : "text-[#5c626b] hover:bg-[#BAD6FF]"
          }
        `
      }
    >
      <IconComponent className="size-5 shrink-0" />

      <span>{name}</span>
    </NavLink>
  );
}

export default NavItem;
