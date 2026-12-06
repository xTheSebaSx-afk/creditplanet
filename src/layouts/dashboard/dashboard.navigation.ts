
import type { ComponentType, SVGProps } from "react";

import {
  Home,
  Card,
  Changes,
  Wallet,
  File,
  Category,
  Config,
} from "@/assets/icons";

export interface NavigationItem {
  name: string;
  path: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  end?: boolean;
}

export const DASHBOARD_NAVIGATION: NavigationItem[] = [
  {
    name: "Inicio",
    icon: Home,
    path: "/dashboard",
    end: true,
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
    icon: Wallet,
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
