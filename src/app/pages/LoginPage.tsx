import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { ScanLine, Mail, ArrowRight, ShieldCheck, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";

type Step = "email" | "otp" | "privilege" | "success";

const MOCK_ADMIN_EMAILS = ["admin@scango.com", "superadmin@scango.com"];
const MOCK_OTP = "847291";

export function LoginPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const startResendTimer = () => {
    setResendTimer(30);
    const interval = setInterval(() => {
      setResendTimer((t) => {
        if (t <= 1) {
          clearInterval(interval);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setStep("otp");
    startResendTimer();
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (text.length === 6) {
      setOtp(text.split(""));
      otpRefs.current[5]?.focus();
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const enteredOtp = otp.join("");
    if (enteredOtp.length < 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    if (enteredOtp !== MOCK_OTP) {
      setError("Invalid OTP. Use: " + MOCK_OTP);
      return;
    }
    setStep("privilege");
    await new Promise((r) => setTimeout(r, 1800));
    const isAdmin = MOCK_ADMIN_EMAILS.includes(email.toLowerCase()) || true;
    if (isAdmin) {
      setStep("success");
      await new Promise((r) => setTimeout(r, 1000));
      localStorage.setItem("scan_go_admin_auth", "true");
      navigate("/");
    } else {
      setError("Access denied. Admin privileges required.");
      setStep("otp");
    }
  };

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4 },
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: "#0d0f14" }}
    >
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: "#3b82f6" }}
      />

      <motion.div
        {...fadeIn}
        className="relative w-full max-w-md mx-4"
      >
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl" style={{ background: "#3b82f6" }}>
              <ScanLine className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-white" style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "0.15em" }}>
                SCAN<span style={{ color: "#3b82f6" }}>&</span>GO
              </div>
              <div style={{ fontSize: "11px", color: "#6b7280", letterSpacing: "0.08em" }}>ADMIN PORTAL</div>
            </div>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8" style={{ background: "#1a1c23", border: "1px solid #2d3143" }}>
          {step === "email" && (
            <motion.div {...fadeIn}>
              <div className="mb-6">
                <h1 className="text-white mb-1" style={{ fontSize: "20px" }}>Welcome back</h1>
                <p style={{ fontSize: "13px", color: "#6b7280" }}>Enter your admin email to continue</p>
              </div>
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div>
                  <label className="block mb-2 text-gray-400" style={{ fontSize: "12px" }}>Email Address</label>
                  <div className="flex items-center gap-3 rounded-lg px-4 py-3" style={{ background: "#12141a", border: "1px solid #2d3143" }}>
                    <Mail className="w-4 h-4 shrink-0" style={{ color: "#6b7280" }} />
                    <input
                      type="email"
                      placeholder="admin@scango.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="flex-1 bg-transparent outline-none text-white placeholder-gray-600"
                      style={{ fontSize: "14px" }}
                      autoFocus
                    />
                  </div>
                </div>
                {error && (
                  <div className="flex items-center gap-2 text-red-400" style={{ fontSize: "12px" }}>
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-lg text-white transition-opacity disabled:opacity-70"
                  style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)", fontSize: "14px", fontWeight: 600 }}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>Send OTP <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              </form>
              <p className="text-center mt-4" style={{ fontSize: "12px", color: "#6b7280" }}>
                Demo: use any email, OTP is <strong className="text-blue-400">{MOCK_OTP}</strong>
              </p>
            </motion.div>
          )}

          {step === "otp" && (
            <motion.div {...fadeIn}>
              <div className="mb-6">
                <h1 className="text-white mb-1" style={{ fontSize: "20px" }}>Verify OTP</h1>
                <p style={{ fontSize: "13px", color: "#6b7280" }}>
                  6-digit code sent to <span className="text-blue-400">{email}</span>
                </p>
              </div>
              <form onSubmit={handleOtpSubmit} className="space-y-4">
                <div className="flex gap-2 justify-between" onPaste={handleOtpPaste}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => { otpRefs.current[i] = el; }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      className="w-12 h-14 text-center text-white rounded-lg outline-none transition-all"
                      style={{
                        background: "#12141a",
                        border: digit ? "1px solid #3b82f6" : "1px solid #2d3143",
                        fontSize: "20px",
                        fontWeight: 700,
                      }}
                    />
                  ))}
                </div>
                {error && (
                  <div className="flex items-center gap-2 text-red-400" style={{ fontSize: "12px" }}>
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-lg text-white transition-opacity disabled:opacity-70"
                  style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)", fontSize: "14px", fontWeight: 600 }}
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Verify OTP <ShieldCheck className="w-4 h-4" /></>}
                </button>
                <div className="text-center">
                  {resendTimer > 0 ? (
                    <span style={{ fontSize: "12px", color: "#6b7280" }}>Resend in {resendTimer}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => { setOtp(["","","","","",""]); startResendTimer(); }}
                      className="text-blue-400 transition-colors hover:text-blue-300"
                      style={{ fontSize: "12px" }}
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          )}

          {step === "privilege" && (
            <motion.div {...fadeIn} className="text-center py-6">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "#1e2130" }}>
                  <Loader2 className="w-8 h-8 animate-spin" style={{ color: "#3b82f6" }} />
                </div>
              </div>
              <h2 className="text-white mb-2" style={{ fontSize: "16px" }}>Checking Privileges</h2>
              <p style={{ fontSize: "13px", color: "#6b7280" }}>Verifying admin access rights...</p>
              <div className="mt-4 flex flex-col gap-2">
                {["Identity verified", "Checking admin privileges", "Loading permissions..."].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-lg" style={{ background: "#12141a" }}>
                    <CheckCircle2 className="w-4 h-4" style={{ color: "#22c55e" }} />
                    <span style={{ fontSize: "12px", color: "#6b7280" }}>{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {step === "success" && (
            <motion.div {...fadeIn} className="text-center py-6">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "rgba(34,197,94,0.1)", border: "2px solid #22c55e" }}>
                  <CheckCircle2 className="w-8 h-8" style={{ color: "#22c55e" }} />
                </div>
              </div>
              <h2 className="text-white mb-1" style={{ fontSize: "16px" }}>Access Granted</h2>
              <p style={{ fontSize: "13px", color: "#22c55e" }}>Redirecting to dashboard...</p>
            </motion.div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center mt-4" style={{ fontSize: "11px", color: "#4b5563" }}>
          SCAN&GO Admin Portal · v2.4.1 · © 2026
        </p>
      </motion.div>
    </div>
  );
}
