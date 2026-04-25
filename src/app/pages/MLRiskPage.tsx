import { useState } from "react";
import { Brain, AlertTriangle, TrendingUp, Activity, Zap, RefreshCw, ChevronDown, ChevronUp, Info } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Area,
} from "recharts";

interface AnomalyAlert {
  id: string;
  type: string;
  description: string;
  riskScore: number;
  confidence: number;
  affectedItems: number;
  store: string;
  timestamp: Date;
  status: "active" | "investigating" | "resolved";
  category: "theft" | "fraud" | "system" | "behavior";
}

const anomalies: AnomalyAlert[] = [
  {
    id: "AN-001",
    type: "Scan-Skip Pattern",
    description: "Customer repeatedly skipping barcodes during self-scan session. 4 unscanned items detected.",
    riskScore: 94,
    confidence: 89,
    affectedItems: 4,
    store: "Store #002",
    timestamp: new Date(Date.now() - 300000),
    status: "active",
    category: "theft",
  },
  {
    id: "AN-002",
    type: "Price Substitution",
    description: "Barcode mismatch detected — scanned barcode does not match item weight profile.",
    riskScore: 87,
    confidence: 82,
    affectedItems: 2,
    store: "Store #001",
    timestamp: new Date(Date.now() - 720000),
    status: "investigating",
    category: "fraud",
  },
  {
    id: "AN-003",
    type: "Abnormal Basket Value",
    description: "Cart weight vs. scanned item total discrepancy of 1.8kg detected at exit gate.",
    riskScore: 76,
    confidence: 78,
    affectedItems: 6,
    store: "Store #003",
    timestamp: new Date(Date.now() - 1500000),
    status: "active",
    category: "theft",
  },
  {
    id: "AN-004",
    type: "Return Fraud Signal",
    description: "Customer purchased 3 high-value items and initiated return within 8 minutes.",
    riskScore: 68,
    confidence: 71,
    affectedItems: 3,
    store: "Store #001",
    timestamp: new Date(Date.now() - 3600000),
    status: "investigating",
    category: "fraud",
  },
  {
    id: "AN-005",
    type: "Sensor Tampering",
    description: "RFID exit sensor registered unusual interference pattern for 3 consecutive minutes.",
    riskScore: 59,
    confidence: 64,
    affectedItems: 0,
    store: "Store #004",
    timestamp: new Date(Date.now() - 7200000),
    status: "resolved",
    category: "system",
  },
  {
    id: "AN-006",
    type: "Unusual Dwell Time",
    description: "Customer spent 18 minutes in Zone B (alcohol aisle) with no scans recorded.",
    riskScore: 52,
    confidence: 61,
    affectedItems: 1,
    store: "Store #002",
    timestamp: new Date(Date.now() - 10800000),
    status: "resolved",
    category: "behavior",
  },
];

const riskTrendData = [
  { time: "00:00", risk: 12, alerts: 0 },
  { time: "02:00", risk: 18, alerts: 1 },
  { time: "04:00", risk: 8, alerts: 0 },
  { time: "06:00", risk: 24, alerts: 2 },
  { time: "08:00", risk: 45, alerts: 3 },
  { time: "10:00", risk: 67, alerts: 5 },
  { time: "12:00", risk: 82, alerts: 7 },
  { time: "14:00", risk: 71, alerts: 6 },
  { time: "16:00", risk: 88, alerts: 9 },
  { time: "18:00", risk: 94, alerts: 8 },
  { time: "20:00", risk: 76, alerts: 6 },
  { time: "22:00", risk: 58, alerts: 4 },
];

const radarData = [
  { subject: "Scan Integrity", A: 88, fullMark: 100 },
  { subject: "Behavior Pattern", A: 72, fullMark: 100 },
  { subject: "Price Fraud", A: 64, fullMark: 100 },
  { subject: "Return Abuse", A: 55, fullMark: 100 },
  { subject: "System Health", A: 91, fullMark: 100 },
  { subject: "Sensor Coverage", A: 78, fullMark: 100 },
];

const storeRiskData = [
  { store: "Store #001", risk: 72, alerts: 14 },
  { store: "Store #002", risk: 88, alerts: 21 },
  { store: "Store #003", risk: 54, alerts: 9 },
  { store: "Store #004", risk: 41, alerts: 6 },
];

const categoryConfig = {
  theft: { color: "#ef4444", bg: "rgba(239,68,68,0.1)", label: "Theft" },
  fraud: { color: "#f59e0b", bg: "rgba(245,158,11,0.1)", label: "Fraud" },
  system: { color: "#3b82f6", bg: "rgba(59,130,246,0.1)", label: "System" },
  behavior: { color: "#8b5cf6", bg: "rgba(139,92,246,0.1)", label: "Behavior" },
};

const statusConfig = {
  active: { color: "#ef4444", bg: "rgba(239,68,68,0.1)", label: "Active" },
  investigating: { color: "#f59e0b", bg: "rgba(245,158,11,0.1)", label: "Investigating" },
  resolved: { color: "#22c55e", bg: "rgba(34,197,94,0.1)", label: "Resolved" },
};

function RiskBar({ score, max = 100 }: { score: number; max?: number }) {
  const pct = (score / max) * 100;
  const color = score >= 80 ? "#ef4444" : score >= 60 ? "#f59e0b" : score >= 40 ? "#3b82f6" : "#22c55e";
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 rounded-full" style={{ background: "#12141a" }}>
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          style={{ background: `linear-gradient(90deg, ${color}88, ${color})` }}
        />
      </div>
      <span className="w-8 text-right" style={{ fontSize: "13px", fontWeight: 700, color }}>{score}</span>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg p-3" style={{ background: "#1a1c23", border: "1px solid #2d3143" }}>
        <p className="text-gray-400 mb-1" style={{ fontSize: "11px" }}>{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ fontSize: "13px", color: p.color, fontWeight: 600 }}>{p.name}: {p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

export function MLRiskPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "investigating" | "resolved">("all");
  const [scanning, setScanning] = useState(false);

  const handleRescan = async () => {
    setScanning(true);
    await new Promise((r) => setTimeout(r, 2000));
    setScanning(false);
  };

  const filtered = anomalies.filter((a) => statusFilter === "all" || a.status === statusFilter);

  const overallRisk = Math.round(anomalies.filter((a) => a.status === "active").reduce((s, a) => s + a.riskScore, 0) / Math.max(1, anomalies.filter((a) => a.status === "active").length));

  return (
    <div className="space-y-5">
      {/* Header banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl p-5 flex items-center gap-5"
        style={{
          background: "linear-gradient(135deg, rgba(59,130,246,0.15), rgba(139,92,246,0.1))",
          border: "1px solid rgba(59,130,246,0.3)",
        }}
      >
        <div className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(59,130,246,0.2)" }}>
          <Brain className="w-7 h-7" style={{ color: "#3b82f6" }} />
        </div>
        <div className="flex-1">
          <h2 className="text-white mb-1" style={{ fontSize: "16px" }}>AI Anomaly Detection Engine</h2>
          <p style={{ fontSize: "12px", color: "#8b9eb7" }}>
            Real-time ML model analyzing scan patterns, basket data, and behavioral signals across all stores.
            Model version: <span className="text-blue-400">SGv3.2.1</span> · Last trained: <span className="text-blue-400">Apr 24, 2026</span>
          </p>
        </div>
        <div className="text-right shrink-0">
          <div style={{ fontSize: "38px", fontWeight: 800, color: overallRisk >= 80 ? "#ef4444" : overallRisk >= 60 ? "#f59e0b" : "#22c55e" }}>
            {overallRisk}
          </div>
          <div style={{ fontSize: "11px", color: "#6b7280" }}>OVERALL RISK SCORE</div>
        </div>
        <button
          onClick={handleRescan}
          disabled={scanning}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-white transition-opacity disabled:opacity-70 shrink-0"
          style={{ background: "rgba(59,130,246,0.2)", border: "1px solid rgba(59,130,246,0.3)", fontSize: "13px" }}
        >
          <RefreshCw className={`w-4 h-4 ${scanning ? "animate-spin" : ""}`} />
          {scanning ? "Scanning..." : "Re-scan"}
        </button>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Active Threats", value: anomalies.filter((a) => a.status === "active").length, color: "#ef4444", icon: <AlertTriangle className="w-4 h-4" /> },
          { label: "Under Review", value: anomalies.filter((a) => a.status === "investigating").length, color: "#f59e0b", icon: <Activity className="w-4 h-4" /> },
          { label: "Resolved Today", value: anomalies.filter((a) => a.status === "resolved").length, color: "#22c55e", icon: <Zap className="w-4 h-4" /> },
          { label: "Avg. Confidence", value: `${Math.round(anomalies.reduce((s, a) => s + a.confidence, 0) / anomalies.length)}%`, color: "#3b82f6", icon: <TrendingUp className="w-4 h-4" /> },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            className="rounded-xl p-4 flex items-center gap-3"
            style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
          >
            <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${stat.color}1a`, color: stat.color }}>{stat.icon}</div>
            <div>
              <div style={{ fontSize: "22px", fontWeight: 700, color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: "11px", color: "#6b7280" }}>{stat.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Risk trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="lg:col-span-2 rounded-xl p-5"
          style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
        >
          <div className="mb-5">
            <h3 className="text-white" style={{ fontSize: "14px" }}>Risk Score Timeline</h3>
            <p style={{ fontSize: "11px", color: "#6b7280" }}>24-hour anomaly risk trend</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <ComposedChart id="ml-risk-trend-chart" data={riskTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3143" />
              <XAxis dataKey="time" tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Area key="ml-area-risk" type="monotone" dataKey="risk" name="risk" stroke="#ef4444" fill="rgba(239,68,68,0.12)" strokeWidth={2} dot={false} />
              <Line key="ml-line-alerts" type="monotone" dataKey="alerts" name="alerts" stroke="#f59e0b" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="rounded-xl p-5"
          style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
        >
          <div className="mb-3">
            <h3 className="text-white" style={{ fontSize: "14px" }}>Risk Category Radar</h3>
            <p style={{ fontSize: "11px", color: "#6b7280" }}>Threat distribution by type</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <RadarChart id="ml-radar-chart" data={radarData}>
              <PolarGrid stroke="#2d3143" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: "#6b7280", fontSize: 9 }} />
              <Radar name="Risk" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Per-store risk scores */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.6 }}
        className="rounded-xl p-5"
        style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
      >
        <h3 className="text-white mb-4" style={{ fontSize: "14px" }}>Store Risk Scores</h3>
        <div className="space-y-4">
          {storeRiskData.map((s) => (
            <div key={s.store}>
              <div className="flex justify-between mb-1">
                <span style={{ fontSize: "13px", color: "#e5e7eb" }}>{s.store}</span>
                <span style={{ fontSize: "12px", color: "#6b7280" }}>{s.alerts} alerts</span>
              </div>
              <RiskBar score={s.risk} />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Anomaly alerts list */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.7 }}
        className="rounded-xl overflow-hidden"
        style={{ background: "#1a1c23", border: "1px solid #2d3143" }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "#2d3143" }}>
          <h3 className="text-white" style={{ fontSize: "14px" }}>Detected Anomalies</h3>
          <div className="flex gap-2">
            {(["all", "active", "investigating", "resolved"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className="px-2.5 py-1 rounded-lg capitalize transition-all"
                style={{
                  fontSize: "11px", fontWeight: 600,
                  background: statusFilter === f ? (f === "all" ? "#3b82f6" : statusConfig[f as keyof typeof statusConfig]?.bg ?? "#3b82f6") : "#12141a",
                  color: statusFilter === f ? (f === "all" ? "#fff" : statusConfig[f as keyof typeof statusConfig]?.color ?? "#fff") : "#6b7280",
                  border: `1px solid ${statusFilter === f ? (f === "all" ? "#3b82f6" : statusConfig[f as keyof typeof statusConfig]?.color + "44") : "#2d3143"}`,
                }}
              >
                {f === "all" ? "All" : statusConfig[f as keyof typeof statusConfig]?.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y" style={{ borderColor: "#2d3143" }}>
          {filtered.map((alert) => {
            const cat = categoryConfig[alert.category];
            const sc = statusConfig[alert.status];
            const isExpanded = expandedId === alert.id;

            return (
              <div key={alert.id} style={{ borderBottom: "1px solid #1e2130" }}>
                <div
                  className="flex items-start gap-4 px-5 py-4 cursor-pointer transition-colors"
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#1e2130")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  onClick={() => setExpandedId(isExpanded ? null : alert.id)}
                >
                  {/* Risk score circle */}
                  <div
                    className="w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0"
                    style={{
                      background: alert.riskScore >= 80 ? "rgba(239,68,68,0.1)" : alert.riskScore >= 60 ? "rgba(245,158,11,0.1)" : "rgba(59,130,246,0.1)",
                      border: `1px solid ${alert.riskScore >= 80 ? "rgba(239,68,68,0.3)" : alert.riskScore >= 60 ? "rgba(245,158,11,0.3)" : "rgba(59,130,246,0.3)"}`,
                    }}
                  >
                    <span style={{ fontSize: "16px", fontWeight: 800, color: alert.riskScore >= 80 ? "#ef4444" : alert.riskScore >= 60 ? "#f59e0b" : "#3b82f6" }}>{alert.riskScore}</span>
                    <span style={{ fontSize: "8px", color: "#6b7280" }}>RISK</span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-white" style={{ fontSize: "14px", fontWeight: 600 }}>{alert.type}</span>
                      <span className="px-2 py-0.5 rounded-full" style={{ fontSize: "10px", fontWeight: 600, color: cat.color, background: cat.bg }}>{cat.label}</span>
                      <span className="px-2 py-0.5 rounded-full" style={{ fontSize: "10px", fontWeight: 600, color: sc.color, background: sc.bg }}>{sc.label}</span>
                    </div>
                    <p className="text-gray-400 truncate" style={{ fontSize: "12px" }}>{alert.description}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span style={{ fontSize: "11px", color: "#6b7280" }}>{alert.store}</span>
                      <span style={{ fontSize: "11px", color: "#6b7280" }}>Confidence: <span style={{ color: "#3b82f6" }}>{alert.confidence}%</span></span>
                      <span style={{ fontSize: "11px", color: "#6b7280" }}>
                        {Math.round((Date.now() - alert.timestamp.getTime()) / 60000)}m ago
                      </span>
                    </div>
                  </div>

                  {/* Risk bar */}
                  <div className="w-32 hidden sm:block">
                    <div style={{ fontSize: "10px", color: "#6b7280", marginBottom: "4px" }}>CONFIDENCE</div>
                    <RiskBar score={alert.confidence} />
                  </div>

                  <div style={{ color: "#6b7280" }}>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>

                {/* Expanded detail */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-5 pb-4 pt-1"
                      style={{ background: "#12141a", borderBottom: "1px solid #2d3143" }}
                    >
                      <div className="flex items-start gap-2 p-3 rounded-lg mb-3" style={{ background: "#1a1c23", border: "1px solid #2d3143" }}>
                        <Info className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                        <p style={{ fontSize: "13px", color: "#9ca3af" }}>{alert.description}</p>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                        {[
                          { label: "ALERT ID", value: alert.id },
                          { label: "RISK SCORE", value: alert.riskScore },
                          { label: "CONFIDENCE", value: `${alert.confidence}%` },
                          { label: "ITEMS AFFECTED", value: alert.affectedItems },
                          { label: "STORE", value: alert.store },
                          { label: "CATEGORY", value: cat.label },
                        ].map(({ label, value }) => (
                          <div key={label} className="p-2 rounded-lg text-center" style={{ background: "#1a1c23" }}>
                            <div style={{ fontSize: "9px", color: "#6b7280", letterSpacing: "0.05em" }}>{label}</div>
                            <div className="text-white mt-1" style={{ fontSize: "13px", fontWeight: 600 }}>{value}</div>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button className="flex-1 py-2 rounded-lg text-white transition-opacity hover:opacity-80" style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)", fontSize: "12px", fontWeight: 600 }}>
                          Escalate Threat
                        </button>
                        <button className="flex-1 py-2 rounded-lg transition-opacity hover:opacity-80" style={{ background: "rgba(245,158,11,0.15)", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.2)", fontSize: "12px", fontWeight: 600 }}>
                          Start Investigation
                        </button>
                        <button className="flex-1 py-2 rounded-lg transition-opacity hover:opacity-80" style={{ background: "rgba(34,197,94,0.15)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.2)", fontSize: "12px", fontWeight: 600 }}>
                          Mark Resolved
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}