import React from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { AdminLayout } from "./components/layout/AdminLayout";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { InventoryPage } from "./pages/InventoryPage";
import { OrdersPage } from "./pages/OrdersPage";
import { SecurityPage } from "./pages/SecurityPage";
import { MLRiskPage } from "./pages/MLRiskPage";

const isAuthenticated = () => {
  return localStorage.getItem("scan_go_admin_auth") === "true";
};

function RequireAuth({ children }: { children: React.ReactNode }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: LoginPage,
  },
  {
    path: "/",
    element: (
      <RequireAuth>
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, Component: DashboardPage },
      { path: "inventory", Component: InventoryPage },
      { path: "orders", Component: OrdersPage },
      { path: "security", Component: SecurityPage },
      { path: "ml-risk", Component: MLRiskPage },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);