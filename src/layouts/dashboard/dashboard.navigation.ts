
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

import { PATHS } from "@/routes/paths";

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
    path: PATHS.dashboard.root,
    end: true,
  },
  {
    name: "Cuentas",
    icon: Card,
    path: PATHS.dashboard.accounts,
  },
  {
    name: "Movimientos",
    icon: Changes,
    path: PATHS.dashboard.transactions,
  },
  {
    name: "Presupuestos",
    icon: Wallet,
    path: PATHS.dashboard.budgets,
  },
  {
    name: "Reportes",
    icon: File,
    path: PATHS.dashboard.reports,
  },
  {
    name: "Categorías",
    icon: Category,
    path: PATHS.dashboard.categories,
  },
  {
    name: "Ajustes",
    icon: Config,
    path: PATHS.dashboard.settings,
  },
];
