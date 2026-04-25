import { useState } from "react";
import { Shield, ShieldAlert, ShieldCheck, User, Clock, MapPin, Camera, Search, Filter } from "lucide-react";
import { motion } from "motion/react";

type VerificationResult = "cleared" | "flagged" | "pending";

interface VerificationLog {
  id: string;
  guardId: string;
  guardName: string;
  customerId: string;
  customerName: string;
  store: string;
  zone: string;
  result: VerificationResult;
  reason?: string;
  timestamp: Date;
  itemsChecked: number;
  basketValue: number;
  cameraId: string;
  actionTaken?: string;
}

const GUARD_NAMES = ["Officer Chen", "Guard Martinez", "Officer Patel", "Guard Thompson", "Officer Nguyen", "Guard Wilson"];
const CUSTOMER_NAMES = ["James W.", "Anna K.", "Robert M.", "Zara J.", "Chris T.", "Mei L.", "Tom A.", "Sara B."];
const STORES = ["Store #001", "Store #002", "Store #003", "Store #004"];
const ZONES = ["Zone A - Entrance", "Zone B - Aisle 3", "Zone C - Self-Checkout", "Zone D - Exit", "Zone E - Electronics"];
const FLAG_REASONS = [
  "Unscanned item detected",
  "Barcode tamper suspected",
  "Multiple failed scans",
  "Cart weight mismatch",
  "Suspicious item concealment",
  "Price tag alteration",
];
const ACTIONS = ["Verbal warning issued", "Item confiscated", "Manager notified", "Customer escorted out", "Police called"];

function randomLog(id: number): VerificationLog {
  const result: VerificationResult = Math.random() < 0.65 ? "cleared" : Math.random() < 0.7 ? "flagged" : "pending";
  return {
    id: `VL-${7000 + id}`,
    guardId: `GRD-${Math.floor(Math.random() * 900) + 100}`,
    guardName: GUARD_NAMES[Math.floor(Math.random() * GUARD_NAMES.length)],
    customerId: `USR-${Math.floor(Math.random() * 90000) + 10000}`,
    customerName: CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)],
    store: STORES[Math.floor(Math.random() * STORES.length)],
    zone: ZONES[Math.floor(Math.random() * ZONES.length)],
    result,
    reason: result === "flagged" ? FLAG_REASONS[Math.floor(Math.random() * FLAG_REASONS.length)] : undefined,
    actionTaken: result === "flagged" && Math.random() > 0.3 ? ACTIONS[Math.floor(Math.random() * ACTIONS.length)] : undefined,
    timestamp: new Date(Date.now() - Math.random() * 86400000),
    itemsChecked: Math.floor(Math.random() * 20) + 1,
    basketValue: parseFloat((Math.random() * 150 + 5).toFixed(2)),
    cameraId: `CAM-${Math.floor(Math.random() * 30) + 1}`,
  };
}

const logs: VerificationLog[] = Array.from({ length: 40 }, (_, i) => randomLog(i));

const resultConfig: Record<VerificationResult, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  cleared: {
    label: "Cleared",
    color: "#22c55e",
    bg: "rgba(34,197,94,0.08)",
    border: "rgba(34,197,94,0.2)",
    icon: <ShieldCheck className="w-4 h-4" />,
  },
  flagged: {
    label: "Flagged",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.2)",
    icon: <ShieldAlert className="w-4 h-4" />,
  },
  pending: {
    label: "Pending Review",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.2)",
    icon: <Shield className="w-4 h-4" />,
  },
};

const PAGE_SIZE = 10;

export function SecurityPage() {
  const [filter, setFilter] = useState<VerificationResult | "all">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = logs.filter((l) => {
    const matchFilter = filter === "all" || l.result === filter;
    const matchSearch = l.guardName.toLowerCase().includes(search.toLowerCase()) ||
      l.customerName.toLowerCase().includes(search.toLowerCase()) ||
      l.id.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const counts = {
    cleared: logs.filter((l) => l.result === "cleared").length,
    flagged: logs.filter((l) => l.result === "flagged").length,
    pending: logs.filter((l) => l.result === "pending").length,
  };

  const formatTime = (d: Date) => {
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return `${Math.floor(diff)}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return d.toLocaleDateString();
  };

  return (
    <div className="space-y-5">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {(["cleared", "flagged", "pending"] as const).map((r, i) => {
          const rc = resultConfig[r];
          return (
            <motion.div
              key={r}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="rounded-xl p-5 flex items-center gap-4"
              style={{ background: "#1a1c23", border: `1px solid ${rc.border}` }}
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: rc.bg, color: rc.color }}>
                {rc.icon}
              </div>
              <div>
                <div style={{ fontSize: "28px", fontWeight: 700, color: rc.color }}>{counts[r]}</div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>{rc.label}</div>
              </div>
              <div className="ml-auto">
                <div className="h-12 w-1.5 rounded-full" style={{ background: "#12141a" }}>
                  <div
                    className="rounded-full"
                    style={{ background: rc.color, height: `${(counts[r] / logs.length) * 100}%`, width: "100%" }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 flex-1 min-w-48 rounded-lg px-3 py-2.5" style={{ background: "#1a1c23", border: "1px solid #2d3143" }}>
          <Search className="w-4 h-4 shrink-0" style={{ color: "#6b7280" }} />
          <input
            type="text"
            placeholder="Search guard, customer, or log ID..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="bg-transparent outline-none flex-1 text-white placeholder-gray-600"
            style={{ fontSize: "13px" }}
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4" style={{ color: "#6b7280" }} />
          {(["all", "cleared", "flagged", "pending"] as const).map((f) => {
            const active = filter === f;
            const rc = f !== "all" ? resultConfig[f] : null;
            return (
              <button
                key={f}
                onClick={() => { setFilter(f); setPage(1); }}
                className="px-3 py-1.5 rounded-lg capitalize transition-all"
                style={{
                  fontSize: "12px", fontWeight: 600,
                  background: active ? (rc?.bg ?? "#3b82f6") : "#1a1c23",
                  color: active ? (rc?.color ?? "#fff") : "#6b7280",
                  border: `1px solid ${active ? (rc?.border ?? "#3b82f6") : "#2d3143"}`,
                }}
              >
                {f === "all" ? "All Logs" : resultConfig[f].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Logs table */}
      <div className="rounded-xl overflow-hidden" style={{ background: "#1a1c23", border: "1px solid #2d3143" }}>
        <div className="px-5 py-3 border-b flex items-center justify-between" style={{ borderColor: "#2d3143" }}>
          <h3 className="text-white" style={{ fontSize: "14px" }}>Verification Logs</h3>
          <span style={{ fontSize: "12px", color: "#6b7280" }}>{filtered.length} entries</span>
        </div>

        <div className="divide-y" style={{ divideColor: "#1e2130" } as React.CSSProperties}>
          {paged.map((log) => {
            const rc = resultConfig[log.result];
            const expanded = expandedId === log.id;
            return (
              <div key={log.id}>
                <div
                  className="flex items-center gap-4 px-5 py-3.5 cursor-pointer transition-colors"
                  style={{ borderBottom: "1px solid #1e2130" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#1e2130")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  onClick={() => setExpandedId(expanded ? null : log.id)}
                >
                  {/* Status icon */}
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: rc.bg, color: rc.color }}>
                    {rc.icon}
                  </div>

                  {/* Log ID */}
                  <div className="w-24 shrink-0">
                    <div className="text-blue-400" style={{ fontSize: "12px", fontFamily: "monospace", fontWeight: 600 }}>{log.id}</div>
                    <div style={{ fontSize: "10px", color: "#6b7280" }}>{log.cameraId}</div>
                  </div>

                  {/* Guard */}
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <User className="w-3.5 h-3.5 shrink-0" style={{ color: "#6b7280" }} />
                    <div className="min-w-0">
                      <div className="text-white truncate" style={{ fontSize: "13px" }}>{log.guardName}</div>
                      <div style={{ fontSize: "10px", color: "#6b7280" }}>{log.guardId}</div>
                    </div>
                  </div>

                  {/* Customer */}
                  <div className="flex-1 min-w-0 hidden sm:block">
                    <div className="text-gray-300 truncate" style={{ fontSize: "13px" }}>{log.customerName}</div>
                    <div style={{ fontSize: "10px", color: "#6b7280" }}>{log.customerId}</div>
                  </div>

                  {/* Store + Zone */}
                  <div className="hidden md:flex items-center gap-1 shrink-0">
                    <MapPin className="w-3 h-3" style={{ color: "#6b7280" }} />
                    <span style={{ fontSize: "12px", color: "#6b7280" }}>{log.store}</span>
                  </div>

                  {/* Result badge */}
                  <div className="shrink-0">
                    <span
                      className="px-2.5 py-1 rounded-full"
                      style={{ fontSize: "11px", fontWeight: 700, color: rc.color, background: rc.bg, border: `1px solid ${rc.border}` }}
                    >
                      {rc.label}
                    </span>
                  </div>

                  {/* Time */}
                  <div className="shrink-0 hidden sm:flex items-center gap-1" style={{ color: "#6b7280" }}>
                    <Clock className="w-3 h-3" />
                    <span style={{ fontSize: "12px" }}>{formatTime(log.timestamp)}</span>
                  </div>
                </div>

                {/* Expanded row */}
                {expanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-5 pb-4 pt-2"
                    style={{ background: "#12141a", borderBottom: "1px solid #2d3143" }}
                  >
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 rounded-lg" style={{ background: "#1a1c23" }}>
                        <div style={{ fontSize: "10px", color: "#6b7280" }}>ZONE</div>
                        <div className="text-white mt-1" style={{ fontSize: "12px" }}>{log.zone}</div>
                      </div>
                      <div className="p-3 rounded-lg" style={{ background: "#1a1c23" }}>
                        <div style={{ fontSize: "10px", color: "#6b7280" }}>ITEMS CHECKED</div>
                        <div className="text-white mt-1" style={{ fontSize: "12px" }}>{log.itemsChecked}</div>
                      </div>
                      <div className="p-3 rounded-lg" style={{ background: "#1a1c23" }}>
                        <div style={{ fontSize: "10px", color: "#6b7280" }}>BASKET VALUE</div>
                        <div className="text-white mt-1" style={{ fontSize: "12px" }}>${log.basketValue.toFixed(2)}</div>
                      </div>
                      <div className="p-3 rounded-lg" style={{ background: "#1a1c23" }}>
                        <div style={{ fontSize: "10px", color: "#6b7280" }}>CAMERA</div>
                        <div className="text-white mt-1 flex items-center gap-1" style={{ fontSize: "12px" }}>
                          <Camera className="w-3 h-3" style={{ color: "#3b82f6" }} /> {log.cameraId}
                        </div>
                      </div>
                    </div>
                    {log.reason && (
                      <div className="mt-3 flex flex-col gap-2">
                        <div className="flex items-start gap-2 p-3 rounded-lg" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                          <ShieldAlert className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                          <div>
                            <div style={{ fontSize: "11px", color: "#ef4444", fontWeight: 600 }}>FLAG REASON</div>
                            <div style={{ fontSize: "13px", color: "#fca5a5" }}>{log.reason}</div>
                          </div>
                        </div>
                        {log.actionTaken && (
                          <div className="flex items-start gap-2 p-3 rounded-lg" style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)" }}>
                            <Shield className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                            <div>
                              <div style={{ fontSize: "11px", color: "#f59e0b", fontWeight: 600 }}>ACTION TAKEN</div>
                              <div style={{ fontSize: "13px", color: "#fcd34d" }}>{log.actionTaken}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            );
          })}

          {paged.length === 0 && (
            <div className="text-center py-12" style={{ color: "#6b7280", fontSize: "13px" }}>
              No verification logs found
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-3 border-t" style={{ borderColor: "#2d3143" }}>
          <span style={{ fontSize: "12px", color: "#6b7280" }}>
            {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg disabled:opacity-40 transition-colors"
              style={{ background: "#12141a", border: "1px solid #2d3143", color: "#6b7280", fontSize: "12px" }}
            >
              Prev
            </button>
            <span style={{ fontSize: "12px", color: "#6b7280" }}>{page} / {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg disabled:opacity-40 transition-colors"
              style={{ background: "#12141a", border: "1px solid #2d3143", color: "#6b7280", fontSize: "12px" }}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
