import { NavLink, useNavigate } from "react-router";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Shield,
  Brain,
  LogOut,
  ScanLine,
  ChevronRight,
} from "lucide-react";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { path: "/inventory", label: "Inventory", icon: Package },
  { path: "/orders", label: "Orders", icon: ShoppingCart },
  { path: "/security", label: "Security", icon: Shield },
  { path: "/ml-risk", label: "ML Risk", icon: Brain },
];

export function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("scan_go_admin_auth");
    navigate("/login");
  };

  return (
    <aside className="flex flex-col h-full w-64 shrink-0" style={{ background: "#1a1c23" }}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b" style={{ borderColor: "#2d3143" }}>
        <div className="flex items-center justify-center w-9 h-9 rounded-lg" style={{ background: "#3b82f6" }}>
          <ScanLine className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="text-white tracking-widest" style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em" }}>
            SCAN<span style={{ color: "#3b82f6" }}>&</span>GO
          </div>
          <div style={{ fontSize: "10px", color: "#6b7280", letterSpacing: "0.05em" }}>ADMIN PANEL</div>
        </div>
      </div>

      {/* Admin profile */}
      <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: "#2d3143" }}>
        <div
          className="flex items-center justify-center w-9 h-9 rounded-full text-white shrink-0"
          style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", fontSize: "14px", fontWeight: 700 }}
        >
          A
        </div>
        <div className="min-w-0">
          <div className="text-white truncate" style={{ fontSize: "13px", fontWeight: 600 }}>Admin User</div>
          <div style={{ fontSize: "11px", color: "#6b7280" }}>Super Admin</div>
        </div>
        <ChevronRight className="w-4 h-4 ml-auto shrink-0" style={{ color: "#6b7280" }} />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 overflow-y-auto">
        <div style={{ fontSize: "10px", color: "#6b7280", letterSpacing: "0.1em", fontWeight: 700, marginBottom: "12px", paddingLeft: "8px" }}>
          NAVIGATION
        </div>
        <ul className="space-y-1">
          {navItems.map(({ path, label, icon: Icon, exact }) => (
            <li key={path}>
              <NavLink
                to={path}
                end={exact}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                    isActive
                      ? "text-white"
                      : "text-gray-400 hover:text-white"
                  }`
                }
                style={({ isActive }) => ({
                  background: isActive ? "linear-gradient(135deg, #3b82f6, #2563eb)" : "transparent",
                  boxShadow: isActive ? "0 4px 12px rgba(59,130,246,0.3)" : "none",
                })}
              >
                {({ isActive }) => (
                  <>
                    <Icon className="w-4 h-4 shrink-0" style={{ color: isActive ? "#fff" : "#8b8fa8" }} />
                    <span style={{ fontSize: "13px", fontWeight: isActive ? 600 : 400 }}>{label}</span>
                    {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white opacity-80" />}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout */}
      <div className="px-4 pb-6 border-t pt-4" style={{ borderColor: "#2d3143" }}>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg transition-all duration-200 text-gray-400 hover:text-red-400"
          style={{ fontSize: "13px" }}
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
