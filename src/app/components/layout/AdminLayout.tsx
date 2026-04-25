import { Outlet, useLocation } from "react-router";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

const pageTitles: Record<string, { title: string; subtitle?: string }> = {
  "/": { title: "Dashboard", subtitle: "Overview" },
  "/inventory": { title: "Inventory", subtitle: "Stock Management" },
  "/orders": { title: "Orders", subtitle: "Live Feed" },
  "/security": { title: "Security", subtitle: "Guard Verification Logs" },
  "/ml-risk": { title: "ML Risk", subtitle: "AI Anomaly Detection" },
};

export function AdminLayout() {
  const location = useLocation();
  const pageInfo = pageTitles[location.pathname] ?? { title: "Admin" };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#12141a" }}>
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header title={pageInfo.title} subtitle={pageInfo.subtitle} />
        <main className="flex-1 overflow-y-auto p-6" style={{ background: "#12141a" }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
