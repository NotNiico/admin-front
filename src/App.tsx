import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppThemeProvider } from "./theme/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { PendingApprovalsProvider } from "./context/PendingApprovalsProvider";
import { useAuth } from "./context/auth";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import ActivateAccount from "./pages/ActivateAccount";
import StartTrial from "./pages/StartTrial";
import ConfirmEmail from "./pages/ConfirmEmail";
import ChangePassword from "./pages/ChangePassword";
import SuperAdmin from "./pages/SuperAdmin";
import Calendar from "./pages/Calendar";
import Spaces from "./pages/Spaces";
import Reservations from "./pages/Reservations";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import "dayjs/locale/es";
import Approvals from "./pages/Approvals";
import Users from "./pages/Users";
import Rates from "./pages/Rates";
import Earnings from "./pages/Earnings";
import Reports from "./pages/Reports";
import Customers from "./pages/Customers";
import MyOrganization from "./pages/MyOrganization";
import MyPlan from "./pages/MyPlan";
import MyProfile from "./pages/MyProfile";
import Resources from "./pages/Resources";
import type { ReactNode } from "react";

function HomeRedirect() {
  const { isSuperAdmin } = useAuth();
  return <Navigate to={isSuperAdmin() ? "/super-admin" : "/calendario"} replace />;
}

function ProtectedRoute({
  children,
  adminOnly = false,
  anyRole = false,
}: {
  children: ReactNode;
  adminOnly?: boolean;
  anyRole?: boolean;
}) {
  const { user, isLoading, isAdmin, isSuperAdmin } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.mustChangePassword) {
    return <Navigate to="/change-password" replace />;
  }

  if (isSuperAdmin() && !anyRole) {
    return <Navigate to="/super-admin" replace />;
  }

  if (adminOnly && !isAdmin()) {
    return <HomeRedirect />;
  }

  return <>{children}</>;
}

function SuperAdminRoute({ children }: { children: ReactNode }) {
  const { user, isLoading, isSuperAdmin } = useAuth();
  if (isLoading) {
    return null;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!isSuperAdmin()) {
    return <Navigate to="/calendario" replace />;
  }
  return <>{children}</>;
}

function ForcePasswordRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return null;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!user.mustChangePassword) {
    return <HomeRedirect />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <HomeRedirect /> : <Login />}
      />
      <Route
        path="/forgot-password"
        element={user ? <HomeRedirect /> : <ForgotPassword />}
      />
      <Route
        path="/reset-password"
        element={user ? <HomeRedirect /> : <ResetPassword />}
      />
      <Route
        path="/empezar"
        element={user ? <HomeRedirect /> : <StartTrial />}
      />
      <Route path="/confirm-email" element={<ConfirmEmail />} />
      <Route
        path="/activate"
        element={user ? <HomeRedirect /> : <ActivateAccount />}
      />
      <Route
        path="/change-password"
        element={
          <ForcePasswordRoute>
            <ChangePassword />
          </ForcePasswordRoute>
        }
      />
      <Route
        path="/calendario"
        element={
          <ProtectedRoute>
            <Calendar />
          </ProtectedRoute>
        }
      />
      <Route path="/dashboard" element={<Navigate to="/calendario" replace />} />
      <Route
        path="/espacios"
        element={
          <ProtectedRoute>
            <Spaces />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recursos"
        element={
          <ProtectedRoute>
            <Resources />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reservas"
        element={
          <ProtectedRoute>
            <Reservations />
          </ProtectedRoute>
        }
      />
      <Route
        path="/solicitudes"
        element={
          <ProtectedRoute adminOnly>
            <Approvals />
          </ProtectedRoute>
        }
      />
      <Route path="/aprobaciones" element={<Navigate to="/solicitudes" replace />} />
      <Route
        path="/reportes"
        element={
          <ProtectedRoute adminOnly>
            <Reports />
          </ProtectedRoute>
        }
      />
      <Route
        path="/usuarios"
        element={
          <ProtectedRoute adminOnly>
            <Users />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tarifas"
        element={
          <ProtectedRoute adminOnly>
            <Rates />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ingresos"
        element={
          <ProtectedRoute adminOnly>
            <Earnings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/clientes"
        element={
          <ProtectedRoute adminOnly>
            <Customers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/mi-organizacion"
        element={
          <ProtectedRoute adminOnly>
            <MyOrganization />
          </ProtectedRoute>
        }
      />
      <Route
        path="/perfil"
        element={
          <ProtectedRoute anyRole>
            <MyProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/mi-plan"
        element={
          <ProtectedRoute adminOnly>
            <MyPlan />
          </ProtectedRoute>
        }
      />
      <Route
        path="/super-admin"
        element={
          <SuperAdminRoute>
            <SuperAdmin />
          </SuperAdminRoute>
        }
      />
      <Route
        path="*"
        element={user ? <HomeRedirect /> : <Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AppThemeProvider>
      <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
        <AuthProvider>
          <PendingApprovalsProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </PendingApprovalsProvider>
        </AuthProvider>
      </LocalizationProvider>
    </AppThemeProvider>
  );
}
