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
              ? "bg-primary text-white"
              : "text-slate-600 hover:bg-primary/15"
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
