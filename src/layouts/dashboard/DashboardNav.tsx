
import NavItem from "./NavItem";
import { DASHBOARD_NAVIGATION } from "./dashboard.navigation";

function DashboardNav() {
  return (
    <nav
      aria-label="Navegación principal"
      className="
        bg-[#eff2fb]
        min-w-0
        shrink-0

        w-full
        overflow-x-auto
        border-b

        md:w-1/5
        md:min-w-52
        md:max-w-80
        md:overflow-x-hidden
        md:overflow-y-auto
        md:border-b-0
        md:border-r

        border-[#e6edfa]
      "
    >
      <ul
        className="
          flex flex-row gap-2 p-2
          w-max min-w-full

          md:flex-col
          md:w-full
        "
      >
        {DASHBOARD_NAVIGATION.map((item) => (
          <li
            key={item.path}
            className="shrink-0"
          >
            <NavItem {...item} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default DashboardNav;
