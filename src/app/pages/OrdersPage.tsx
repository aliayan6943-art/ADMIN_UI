import { useState, useEffect, useCallback } from "react";
import { RefreshCw, Clock, Filter, ScanLine, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

type OrderStatus = "completed" | "processing" | "pending" | "flagged" | "cancelled";

interface Order {
  id: string;
  customer: string;
  customerId: string;
  items: number;
  total: number;
  status: OrderStatus;
  timestamp: Date;
  store: string;
  paymentMethod: string;
}

const STORES = ["Store #001 - Main St", "Store #002 - Park Ave", "Store #003 - Harbor Blvd", "Store #004 - West End"];
const NAMES = ["John D.", "Sarah M.", "Ahmed K.", "Lisa T.", "Marcus R.", "Priya S.", "Carlos V.", "Emma L.", "David W.", "Fatima A.", "Raj P.", "Nina O."];
const STATUSES: OrderStatus[] = ["completed", "processing", "pending", "flagged", "cancelled"];
const PAYMENT = ["Apple Pay", "Google Pay", "Credit Card", "Debit Card"];

function randomOrder(id: number): Order {
  const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
  return {
    id: `#SG-${4800 + id}`,
    customer: NAMES[Math.floor(Math.random() * NAMES.length)],
    customerId: `USR-${Math.floor(Math.random() * 90000) + 10000}`,
    items: Math.floor(Math.random() * 15) + 1,
    total: parseFloat((Math.random() * 120 + 3).toFixed(2)),
    status,
    timestamp: new Date(Date.now() - Math.random() * 3600000),
    store: STORES[Math.floor(Math.random() * STORES.length)],
    paymentMethod: PAYMENT[Math.floor(Math.random() * PAYMENT.length)],
  };
}

const initialOrders: Order[] = Array.from({ length: 30 }, (_, i) => randomOrder(i));

const statusConfig: Record<OrderStatus, { label: string; color: string; bg: string; border: string }> = {
  completed: { label: "Completed", color: "#22c55e", bg: "rgba(34,197,94,0.1)", border: "rgba(34,197,94,0.2)" },
  processing: { label: "Processing", color: "#3b82f6", bg: "rgba(59,130,246,0.1)", border: "rgba(59,130,246,0.2)" },
  pending: { label: "Pending", color: "#f59e0b", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.2)" },
  flagged: { label: "Flagged", color: "#ef4444", bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.2)" },
  cancelled: { label: "Cancelled", color: "#6b7280", bg: "rgba(107,114,128,0.1)", border: "rgba(107,114,128,0.2)" },
};

const PAGE_SIZE = 10;

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [countdown, setCountdown] = useState(10);
  const [isPolling, setIsPolling] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [newOrderIds, setNewOrderIds] = useState<Set<string>>(new Set());

  const fetchNewOrder = useCallback(() => {
    const newOrder = randomOrder(Math.floor(Math.random() * 9000) + 1000);
    setOrders((prev) => {
      const updated = [newOrder, ...prev.slice(0, 49)];
      return updated;
    });
    setNewOrderIds((prev) => new Set([...prev, newOrder.id]));
    setTimeout(() => setNewOrderIds((prev) => { const n = new Set(prev); n.delete(newOrder.id); return n; }), 3000);
    setCountdown(10);
  }, []);

  useEffect(() => {
    if (!isPolling) return;
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          fetchNewOrder();
          return 10;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPolling, fetchNewOrder]);

  const filtered = orders.filter((o) => statusFilter === "all" || o.status === statusFilter);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const statusCounts = STATUSES.reduce((acc, s) => {
    acc[s] = orders.filter((o) => o.status === s).length;
    return acc;
  }, {} as Record<OrderStatus, number>);

  const formatTime = (d: Date) => {
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return `${Math.floor(diff)}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="space-y-5">
      {/* Status filters */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => { setStatusFilter("all"); setPage(1); }}
          className="px-4 py-2 rounded-lg transition-all"
          style={{
            fontSize: "12px", fontWeight: 600,
            background: statusFilter === "all" ? "#3b82f6" : "#1a1c23",
            color: statusFilter === "all" ? "#fff" : "#6b7280",
            border: `1px solid ${statusFilter === "all" ? "#3b82f6" : "#2d3143"}`,
          }}
        >
          All Orders <span className="ml-1 opacity-70">({orders.length})</span>
        </button>
        {STATUSES.map((s) => {
          const sc = statusConfig[s];
          const active = statusFilter === s;
          return (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className="px-4 py-2 rounded-lg transition-all"
              style={{
                fontSize: "12px", fontWeight: 600,
                background: active ? sc.bg : "#1a1c23",
                color: active ? sc.color : "#6b7280",
                border: `1px solid ${active ? sc.border : "#2d3143"}`,
              }}
            >
              {sc.label} <span className="ml-1 opacity-70">({statusCounts[s]})</span>
            </button>
          );
        })}
      </div>

      {/* Polling control */}
      <div className="flex items-center justify-between px-5 py-3 rounded-xl" style={{ background: "#1a1c23", border: "1px solid #2d3143" }}>
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${isPolling ? "animate-pulse" : ""}`} style={{ background: isPolling ? "#22c55e" : "#6b7280" }} />
          <span style={{ fontSize: "13px", color: "#6b7280" }}>
            {isPolling ? (
              <>Live polling · Next refresh in <span className="text-white" style={{ fontWeight: 700 }}>{countdown}s</span></>
            ) : (
              "Polling paused"
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchNewOrder}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-blue-400 hover:text-blue-300 transition-colors"
            style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)", fontSize: "12px" }}
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Now
          </button>
          <button
            onClick={() => setIsPolling((p) => !p)}
            className="px-3 py-1.5 rounded-lg transition-all"
            style={{
              fontSize: "12px", fontWeight: 600,
              background: isPolling ? "rgba(239,68,68,0.1)" : "rgba(34,197,94,0.1)",
              color: isPolling ? "#ef4444" : "#22c55e",
              border: `1px solid ${isPolling ? "rgba(239,68,68,0.2)" : "rgba(34,197,94,0.2)"}`,
            }}
          >
            {isPolling ? "Pause" : "Resume"}
          </button>
        </div>
      </div>

      {/* Orders table */}
      <div className="rounded-xl overflow-hidden" style={{ background: "#1a1c23", border: "1px solid #2d3143" }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid #2d3143" }}>
                {["Order ID", "Customer", "Store", "Items", "Total", "Payment", "Status", "Time", ""].map((h) => (
                  <th key={h} className="text-left px-5 py-3" style={{ fontSize: "11px", color: "#6b7280", fontWeight: 600, letterSpacing: "0.05em", whiteSpace: "nowrap" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {paged.map((order) => {
                  const sc = statusConfig[order.status];
                  const isNew = newOrderIds.has(order.id);
                  return (
                    <motion.tr
                      key={order.id}
                      initial={isNew ? { opacity: 0, x: -20, backgroundColor: "rgba(59,130,246,0.1)" } : false}
                      animate={{ opacity: 1, x: 0, backgroundColor: "transparent" }}
                      transition={{ duration: 0.4 }}
                      className="border-b cursor-pointer"
                      style={{ borderColor: "#1e2130" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#1e2130")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                      onClick={() => setSelectedOrder(order)}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <ScanLine className="w-3.5 h-3.5 shrink-0" style={{ color: "#3b82f6" }} />
                          <span className="text-blue-400" style={{ fontSize: "13px", fontWeight: 600, fontFamily: "monospace" }}>{order.id}</span>
                          {isNew && <span className="px-1.5 py-0.5 rounded text-white" style={{ fontSize: "9px", fontWeight: 700, background: "#3b82f6" }}>NEW</span>}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div>
                          <div className="text-white" style={{ fontSize: "13px" }}>{order.customer}</div>
                          <div style={{ fontSize: "10px", color: "#6b7280" }}>{order.customerId}</div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-400" style={{ fontSize: "12px" }}>{order.store.split(" - ")[1]}</td>
                      <td className="px-5 py-3 text-gray-300" style={{ fontSize: "13px" }}>{order.items}</td>
                      <td className="px-5 py-3 text-white" style={{ fontSize: "13px", fontWeight: 600 }}>${order.total.toFixed(2)}</td>
                      <td className="px-5 py-3 text-gray-400" style={{ fontSize: "12px" }}>{order.paymentMethod}</td>
                      <td className="px-5 py-3">
                        <span className="px-2 py-1 rounded-full" style={{ fontSize: "11px", fontWeight: 600, color: sc.color, background: sc.bg, border: `1px solid ${sc.border}` }}>
                          {sc.label}
                        </span>
                      </td>
                      <td className="px-5 py-3" style={{ fontSize: "12px", color: "#6b7280", whiteSpace: "nowrap" }}>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatTime(order.timestamp)}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <Eye className="w-4 h-4" style={{ color: "#6b7280" }} />
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-3 border-t" style={{ borderColor: "#2d3143" }}>
          <span style={{ fontSize: "12px", color: "#6b7280" }}>
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} orders
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-40 transition-colors hover:text-white"
              style={{ background: "#12141a", border: "1px solid #2d3143", color: "#6b7280" }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                style={{
                  fontSize: "12px", fontWeight: 600,
                  background: page === p ? "#3b82f6" : "#12141a",
                  color: page === p ? "#fff" : "#6b7280",
                  border: `1px solid ${page === p ? "#3b82f6" : "#2d3143"}`,
                }}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-40 transition-colors hover:text-white"
              style={{ background: "#12141a", border: "1px solid #2d3143", color: "#6b7280" }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ background: "rgba(0,0,0,0.7)" }}
            onClick={(e) => e.target === e.currentTarget && setSelectedOrder(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl p-6"
              style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-white" style={{ fontSize: "16px" }}>Order Details</h2>
                  <p className="text-blue-400" style={{ fontSize: "13px", fontFamily: "monospace" }}>{selectedOrder.id}</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-white" style={{ background: "#12141a" }}>
                  ×
                </button>
              </div>

              <div className="space-y-3">
                {[
                  { label: "Customer", value: selectedOrder.customer },
                  { label: "Customer ID", value: selectedOrder.customerId },
                  { label: "Store", value: selectedOrder.store },
                  { label: "Items", value: `${selectedOrder.items} items` },
                  { label: "Total", value: `$${selectedOrder.total.toFixed(2)}` },
                  { label: "Payment", value: selectedOrder.paymentMethod },
                  { label: "Time", value: selectedOrder.timestamp.toLocaleString() },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b" style={{ borderColor: "#2d3143" }}>
                    <span style={{ fontSize: "12px", color: "#6b7280" }}>{label}</span>
                    <span style={{ fontSize: "13px", color: "#e5e7eb", fontWeight: 500 }}>{value}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center py-2">
                  <span style={{ fontSize: "12px", color: "#6b7280" }}>Status</span>
                  <span
                    className="px-2 py-1 rounded-full"
                    style={{
                      fontSize: "11px", fontWeight: 600,
                      color: statusConfig[selectedOrder.status].color,
                      background: statusConfig[selectedOrder.status].bg,
                    }}
                  >
                    {statusConfig[selectedOrder.status].label}
                  </span>
                </div>
              </div>

              <div className="flex gap-3 mt-5">
                <button
                  onClick={() => {
                    setOrders((prev) => prev.map((o) => o.id === selectedOrder.id ? { ...o, status: "flagged" } : o));
                    setSelectedOrder(null);
                  }}
                  className="flex-1 py-2.5 rounded-lg text-red-400 transition-colors"
                  style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", fontSize: "13px" }}
                >
                  Flag Order
                </button>
                <button
                  onClick={() => {
                    setOrders((prev) => prev.map((o) => o.id === selectedOrder.id ? { ...o, status: "completed" } : o));
                    setSelectedOrder(null);
                  }}
                  className="flex-1 py-2.5 rounded-lg text-white"
                  style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)", fontSize: "13px", fontWeight: 600 }}
                >
                  Mark Completed
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
