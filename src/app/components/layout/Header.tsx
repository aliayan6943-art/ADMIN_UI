import { Search, Bell, RefreshCw } from "lucide-react";
import { useState } from "react";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const [searchVal, setSearchVal] = useState("");

  return (
    <header
      className="flex items-center gap-4 px-6 py-4 border-b shrink-0"
      style={{ background: "#1a1c23", borderColor: "#2d3143", height: "64px" }}
    >
      {/* Search */}
      <div className="flex items-center gap-2 flex-1 max-w-sm rounded-lg px-3 py-2" style={{ background: "#12141a", border: "1px solid #2d3143" }}>
        <Search className="w-4 h-4 shrink-0" style={{ color: "#6b7280" }} />
        <input
          type="text"
          placeholder="Search..."
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          className="bg-transparent outline-none flex-1 text-white placeholder-gray-500"
          style={{ fontSize: "13px" }}
        />
      </div>

      {/* Page title center */}
      <div className="flex-1 text-center hidden md:block">
        <span className="text-white" style={{ fontSize: "15px", fontWeight: 600 }}>{title}</span>
        {subtitle && <span className="text-gray-500 ml-2" style={{ fontSize: "12px" }}>{subtitle}</span>}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-3 ml-auto">
        <button
          className="relative flex items-center justify-center w-8 h-8 rounded-lg transition-colors hover:text-white"
          style={{ color: "#6b7280", background: "#12141a", border: "1px solid #2d3143" }}
        >
          <Bell className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white flex items-center justify-center" style={{ background: "#e84e4e", fontSize: "9px", fontWeight: 700 }}>
            3
          </span>
        </button>

        <button
          className="flex items-center justify-center w-8 h-8 rounded-lg transition-colors hover:text-white"
          style={{ color: "#6b7280", background: "#12141a", border: "1px solid #2d3143" }}
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 pl-3 border-l" style={{ borderColor: "#2d3143" }}>
          <div
            className="flex items-center justify-center w-8 h-8 rounded-full text-white"
            style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", fontSize: "12px", fontWeight: 700 }}
          >
            A
          </div>
          <div className="hidden md:block">
            <div className="text-white" style={{ fontSize: "12px", fontWeight: 600 }}>Admin</div>
            <div style={{ fontSize: "10px", color: "#6b7280" }}>Online</div>
          </div>
        </div>
      </div>
    </header>
  );
}
