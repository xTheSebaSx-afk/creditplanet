
const DASHBOARD_PATH = "/dashboard";

export const DASHBOARD_SEGMENTS = {
  accounts: "cuentas",
  transactions: "movimientos",
  budgets: "presupuestos",
  reports: "reportes",
  categories: "categorias",
  settings: "ajustes",
} as const;

export const PATHS = {
  home: "/",
  login: "/login",
  register: "/registro",

  dashboard: {
    root: DASHBOARD_PATH,

    accounts:
      `${DASHBOARD_PATH}/${DASHBOARD_SEGMENTS.accounts}`,

    transactions:
      `${DASHBOARD_PATH}/${DASHBOARD_SEGMENTS.transactions}`,

    budgets:
      `${DASHBOARD_PATH}/${DASHBOARD_SEGMENTS.budgets}`,

    reports:
      `${DASHBOARD_PATH}/${DASHBOARD_SEGMENTS.reports}`,

    categories:
      `${DASHBOARD_PATH}/${DASHBOARD_SEGMENTS.categories}`,

    settings:
      `${DASHBOARD_PATH}/${DASHBOARD_SEGMENTS.settings}`,
  },
} as const;
