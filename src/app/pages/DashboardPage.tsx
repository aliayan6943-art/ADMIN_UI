import {
  DollarSign,
  Clock,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Package,
  ScanLine,
  Users,
  ArrowUpRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { motion } from "motion/react";

const revenueData = [
  { time: "00:00", revenue: 1200, orders: 12 },
  { time: "03:00", revenue: 800, orders: 8 },
  { time: "06:00", revenue: 2100, orders: 21 },
  { time: "09:00", revenue: 5400, orders: 54 },
  { time: "12:00", revenue: 7800, orders: 78 },
  { time: "15:00", revenue: 6200, orders: 62 },
  { time: "18:00", revenue: 9100, orders: 91 },
  { time: "21:00", revenue: 7300, orders: 73 },
];

const weeklyData = [
  { day: "Mon", scans: 320, alerts: 4 },
  { day: "Tue", scans: 480, alerts: 7 },
  { day: "Wed", scans: 410, alerts: 2 },
  { day: "Thu", scans: 560, alerts: 9 },
  { day: "Fri", scans: 720, alerts: 5 },
  { day: "Sat", scans: 890, alerts: 12 },
  { day: "Sun", scans: 650, alerts: 6 },
];

const recentOrders = [
  { id: "#SG-4821", customer: "John D.", items: 5, total: "$47.30", status: "completed", time: "2m ago" },
  { id: "#SG-4820", customer: "Sarah M.", items: 3, total: "$29.10", status: "processing", time: "5m ago" },
  { id: "#SG-4819", customer: "Ahmed K.", items: 8, total: "$93.50", status: "flagged", time: "8m ago" },
  { id: "#SG-4818", customer: "Lisa T.", items: 2, total: "$15.90", status: "completed", time: "12m ago" },
  { id: "#SG-4817", customer: "Marcus R.", items: 6, total: "$72.40", status: "completed", time: "15m ago" },
];

const statusColors: Record<string, string> = {
  completed: "#22c55e",
  processing: "#f59e0b",
  flagged: "#ef4444",
};

const statusBg: Record<string, string> = {
  completed: "rgba(34,197,94,0.1)",
  processing: "rgba(245,158,11,0.1)",
  flagged: "rgba(239,68,68,0.1)",
};

interface KpiCardProps {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  icon: React.ReactNode;
  accent: string;
  index: number;
}

function KpiCard({ title, value, change, positive, icon, accent, index }: KpiCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="rounded-xl p-5 flex flex-col gap-4"
      style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
    >
      <div className="flex items-center justify-between">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ background: `${accent}1a` }}
        >
          <div style={{ color: accent }}>{icon}</div>
        </div>
        <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${positive ? "text-green-400" : "text-red-400"}`}
          style={{ background: positive ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", fontSize: "11px", fontWeight: 600 }}>
          {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {change}
        </div>
      </div>
      <div>
        <div className="text-white" style={{ fontSize: "26px", fontWeight: 700 }}>{value}</div>
        <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "2px" }}>{title}</div>
      </div>
      <div className="h-1 rounded-full" style={{ background: "#12141a" }}>
        <div className="h-full rounded-full" style={{ background: accent, width: "68%" }} />
      </div>
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg p-3" style={{ background: "#1a1c23", border: "1px solid #2d3143" }}>
        <p className="text-gray-400 mb-1" style={{ fontSize: "11px" }}>{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ fontSize: "13px", color: p.color, fontWeight: 600 }}>
            {p.name}: {typeof p.value === "number" && p.name === "revenue" ? `$${p.value.toLocaleString()}` : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          index={0}
          title="Total Revenue Today"
          value="$48,230"
          change="+12.4%"
          positive={true}
          icon={<DollarSign className="w-5 h-5" />}
          accent="#3b82f6"
        />
        <KpiCard
          index={1}
          title="Pending Orders"
          value="127"
          change="+8.1%"
          positive={false}
          icon={<Clock className="w-5 h-5" />}
          accent="#f59e0b"
        />
        <KpiCard
          index={2}
          title="Low Stock Items"
          value="34"
          change="-3.2%"
          positive={true}
          icon={<AlertTriangle className="w-5 h-5" />}
          accent="#ef4444"
        />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Scans Today", value: "4,831", icon: <ScanLine className="w-4 h-4" />, color: "#8b5cf6" },
          { label: "Active Users", value: "291", icon: <Users className="w-4 h-4" />, color: "#22c55e" },
          { label: "Avg. Basket Size", value: "$18.40", icon: <ShoppingCart className="w-4 h-4" />, color: "#3b82f6" },
          { label: "Items Scanned", value: "23,410", icon: <Package className="w-4 h-4" />, color: "#f59e0b" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 + i * 0.08 }}
            className="rounded-xl p-4"
            style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div style={{ color: stat.color }}>{stat.icon}</div>
              <span style={{ fontSize: "11px", color: "#6b7280" }}>{stat.label}</span>
            </div>
            <div className="text-white" style={{ fontSize: "20px", fontWeight: 700 }}>{stat.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="lg:col-span-2 rounded-xl p-5"
          style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-white" style={{ fontSize: "14px" }}>Revenue Overview</h3>
              <p style={{ fontSize: "11px", color: "#6b7280" }}>Today's revenue by hour</p>
            </div>
            <button className="flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors" style={{ fontSize: "12px" }}>
              View all <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3143" />
              <XAxis dataKey="time" tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" name="revenue" stroke="#3b82f6" fill="rgba(59,130,246,0.15)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Weekly scans bar chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.6 }}
          className="rounded-xl p-5"
          style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
        >
          <div className="mb-5">
            <h3 className="text-white" style={{ fontSize: "14px" }}>Weekly Scans</h3>
            <p style={{ fontSize: "11px", color: "#6b7280" }}>Scans vs Alerts this week</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyData} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3143" />
              <XAxis dataKey="day" tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="scans" name="scans" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={24} />
              <Bar dataKey="alerts" name="alerts" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent Orders */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.7 }}
        className="rounded-xl"
        style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "#2d3143" }}>
          <div>
            <h3 className="text-white" style={{ fontSize: "14px" }}>Recent Orders</h3>
            <p style={{ fontSize: "11px", color: "#6b7280" }}>Latest scan-and-go transactions</p>
          </div>
          <button className="flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors" style={{ fontSize: "12px" }}>
            View all <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid #2d3143" }}>
                {["Order ID", "Customer", "Items", "Total", "Status", "Time"].map((h) => (
                  <th key={h} className="text-left px-5 py-3" style={{ fontSize: "11px", color: "#6b7280", fontWeight: 600, letterSpacing: "0.05em" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-b hover:bg-white/2 transition-colors" style={{ borderColor: "#1e2130" }}>
                  <td className="px-5 py-3 text-blue-400" style={{ fontSize: "13px", fontWeight: 600 }}>{order.id}</td>
                  <td className="px-5 py-3 text-white" style={{ fontSize: "13px" }}>{order.customer}</td>
                  <td className="px-5 py-3 text-gray-400" style={{ fontSize: "13px" }}>{order.items} items</td>
                  <td className="px-5 py-3 text-white" style={{ fontSize: "13px", fontWeight: 600 }}>{order.total}</td>
                  <td className="px-5 py-3">
                    <span
                      className="px-2 py-1 rounded-full capitalize"
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        color: statusColors[order.status],
                        background: statusBg[order.status],
                      }}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-3" style={{ fontSize: "12px", color: "#6b7280" }}>{order.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}