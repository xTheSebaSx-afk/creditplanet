import { Route, Routes } from "react-router-dom";

import LandingPage from "@/pages/landing/LandingPage";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";

import { DashboardLayout } from "@/layouts/dashboard";

import DashboardPage from "@/pages/dashboard/DashboardPage";
import AccountsPage from "@/pages/accounts/AccountsPage";
import TransactionsPage from "@/pages/transactions/TransactionsPage";
import BudgetsPage from "@/pages/budgets/BudgetsPage";
import ReportsPage from "@/pages/reports/ReportsPage";
import CategoriesPage from "@/pages/categories/CategoriesPage";
import SettingsPage from "@/pages/settings/SettingsPage";

import { PATHS, DASHBOARD_SEGMENTS } from "./paths";

function AppRoutes() {
  return (
    <Routes>
      <Route path={PATHS.home} element={<LandingPage />} />
      <Route path={PATHS.login} element={<LoginPage />} />
      <Route path={PATHS.register} element={<RegisterPage />} />
      <Route path={PATHS.dashboard.root} element={<DashboardLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path={DASHBOARD_SEGMENTS.accounts} element={<AccountsPage />} />
        <Route
          path={DASHBOARD_SEGMENTS.transactions}
          element={<TransactionsPage />}
        />
        <Route path={DASHBOARD_SEGMENTS.budgets} element={<BudgetsPage />} />
        <Route path={DASHBOARD_SEGMENTS.reports} element={<ReportsPage />} />
        <Route
          path={DASHBOARD_SEGMENTS.categories}
          element={<CategoriesPage />}
        />
        <Route path={DASHBOARD_SEGMENTS.settings} element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
