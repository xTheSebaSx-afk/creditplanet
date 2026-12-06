import { BrowserRouter, Route, Routes } from "react-router-dom";
import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import { DashboardLayout } from "@/layouts/dashboard";
import Home from "./pages/dashboard/pages/Home";
import Cuentas from "./pages/dashboard/pages/Cuentas";
import Movimientos from "./pages/dashboard/pages/Movimientos";
import Presupuesto from "./pages/dashboard/pages/Presupuesto";
import Reportes from "./pages/dashboard/pages/Reportes";
import Categorias from "./pages/dashboard/pages/Categorias";
import Ajustes from "./pages/dashboard/pages/Ajustes";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Home />} />
            <Route path="cuentas" element={<Cuentas />} />
            <Route path="movimientos" element={<Movimientos />} />
            <Route path="presupuestos" element={<Presupuesto />} />
            <Route path="reportes" element={<Reportes />} />
            <Route path="categorias" element={<Categorias />} />
            <Route path="ajustes" element={<Ajustes />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
