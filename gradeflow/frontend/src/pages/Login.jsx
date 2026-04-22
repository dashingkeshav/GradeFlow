import { useState, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  GraduationCap, ArrowRight, ShieldCheck, Zap, Activity,
  BookOpen, Users, Eye, EyeOff, User, Mail, Lock, CheckCircle2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

// ─── Animated right-panel ────────────────────────────────────────────────────
const FlowAnimation = () => (
  <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-500/8 blur-[120px] rounded-full" />

    {/* Center Node */}
    <motion.div
      animate={{ scale: [1, 1.04, 1], rotate: 360 }}
      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      className="relative z-10 w-44 h-44 rounded-full border border-sky-500/25 bg-gradient-to-br from-sky-500/8 to-teal-500/8 backdrop-blur-md flex items-center justify-center"
    >
      <GraduationCap className="w-16 h-16 text-sky-400 opacity-70" />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="absolute inset-2 border-2 border-dashed border-sky-500/15 rounded-full"
      />
    </motion.div>

    {/* Orbit 1 — Security */}
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      className="absolute w-[360px] h-[360px] rounded-full border border-white/[0.04]"
    >
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 bg-black/40 backdrop-blur-md border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.15)]"
      >
        <ShieldCheck className="w-5 h-5" />
      </motion.div>
    </motion.div>

    {/* Orbit 2 — multi-role: Teacher, Parent, Student */}
    <motion.div
      animate={{ rotate: -360 }}
      transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      className="absolute w-[540px] h-[540px] rounded-full border border-white/[0.03]"
    >
      {/* Teacher chip */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-1/4 right-0 translate-x-1/2 w-12 h-12 bg-black/40 backdrop-blur-md border border-sky-500/20 rounded-full flex items-center justify-center text-sky-400 shadow-[0_0_20px_rgba(6,182,212,0.15)]"
      >
        <Activity className="w-5 h-5" />
      </motion.div>
      {/* Parent chip */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="absolute top-1/4 left-0 -translate-x-1/2 w-10 h-10 bg-black/40 backdrop-blur-md border border-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.15)]"
      >
        <Users className="w-4 h-4" />
      </motion.div>
      {/* Student chip */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="absolute top-0 right-1/4 -translate-y-1/2 w-10 h-10 bg-black/40 backdrop-blur-md border border-violet-500/20 rounded-lg flex items-center justify-center text-violet-400 shadow-[0_0_20px_rgba(139,92,246,0.15)]"
      >
        <BookOpen className="w-4 h-4" />
      </motion.div>
    </motion.div>

    {/* Bottom info card */}
    <div className="absolute bottom-10 left-10 right-10 z-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.6 }}
        className="bg-black/40 border border-white/8 backdrop-blur-xl p-5 rounded-2xl shadow-2xl"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
          <span className="text-[10px] uppercase tracking-widest font-bold text-white/50">GradeFlow Core Online</span>
        </div>
        <p className="text-white text-sm font-medium leading-snug">
          Unified platform for teachers, parents &amp; students.<br/>
          <span className="text-white/40">All roles access via a single secure login.</span>
        </p>
      </motion.div>
    </div>
  </div>
);

// ─── Role config ──────────────────────────────────────────────────────────────
const ROLES = [
  {
    id: "teacher",
    label: "Teacher",
    icon: Activity,
    color: "sky",
    activeClass: "border-sky-500 bg-sky-500/10 text-sky-300",
    inactiveClass: "border-white/10 text-white/40 hover:border-sky-500/30 hover:text-white/70",
    glow: "rgba(14,165,233,0.2)",
    desc: "Manage classes, grades, students & analytics",
    demoEmail: "teacher@gradeflow.local",
    demoPass: "demo123",
  },
  {
    id: "parent",
    label: "Parent",
    icon: Users,
    color: "emerald",
    activeClass: "border-emerald-500 bg-emerald-500/10 text-emerald-300",
    inactiveClass: "border-white/10 text-white/40 hover:border-emerald-500/30 hover:text-white/70",
    glow: "rgba(16,185,129,0.2)",
    desc: "Monitor your child's academic progress",
    demoEmail: "parent@gradeflow.local",
    demoPass: "demo123",
  },
  {
    id: "student",
    label: "Student",
    icon: BookOpen,
    color: "violet",
    activeClass: "border-violet-500 bg-violet-500/10 text-violet-300",
    inactiveClass: "border-white/10 text-white/40 hover:border-violet-500/30 hover:text-white/70",
    glow: "rgba(139,92,246,0.2)",
    desc: "Access your grades, library & study tools",
    demoEmail: "student@gradeflow.local",
    demoPass: "demo123",
  },
];

const GRADIENT_MAP = {
  teacher: "from-sky-500 to-teal-500",
  parent:  "from-emerald-500 to-teal-500",
  student: "from-violet-500 to-purple-500",
};

// ─── Main Login Component ─────────────────────────────────────────────────────
export default function Login() {
  const { user, bootstrapping, login, register } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [mode, setMode]         = useState("login");     // "login" | "register"
  const [role, setRole]         = useState("teacher");
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [mounted, setMounted]   = useState(false);

  useEffect(() => setMounted(true), []);

  // Reset fields when switching mode or role
  useEffect(() => {
    setName(""); setEmail(""); setPassword(""); setConfirm(""); setShowPass(false);
  }, [mode, role]);

  if (bootstrapping) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#030508]">
        <div className="spinner" aria-label="Loading" />
      </div>
    );
  }

  if (user) return <Navigate to="/" replace />;

  const selectedRole = ROLES.find((r) => r.id === role);
  const gradient = GRADIENT_MAP[role];

  const fillDemo = () => {
    setEmail(selectedRole.demoEmail);
    setPassword(selectedRole.demoPass);
    if (mode === "register") setName("Demo " + selectedRole.label);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (mode === "register" && password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    if (mode === "register" && password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password);
        toast.success("Welcome back! Loading your dashboard…", {
          icon: "🎓",
          style: { background: "#0f172a", color: "#e2e8f0", border: "1px solid rgba(14,165,233,0.3)", borderRadius: "12px" },
        });
      } else {
        await register({ email, password, name: name || email.split("@")[0], role });
        toast.success(`${selectedRole.label} account created! Loading dashboard…`, {
          icon: "✨",
          style: { background: "#0f172a", color: "#e2e8f0", border: "1px solid rgba(16,185,129,0.3)", borderRadius: "12px" },
        });
      }
    } catch (err) {
      const msg = err.response?.data?.error || "Something went wrong. Please try again.";
      toast.error(msg, {
        style: { background: "#1e0a0a", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "12px" },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-[#030508] text-white overflow-hidden">

      {/* ── LEFT: Form Panel ── */}
      <div className="w-full lg:w-[48%] flex flex-col justify-center px-8 md:px-14 xl:px-20 relative z-10 h-screen overflow-y-auto scrollbar-hide">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={mounted ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="w-full max-w-md mx-auto"
        >
          {/* Logo */}
          <div className="mb-8 flex items-center gap-3">
            <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-[0_0_24px_rgba(14,165,233,0.3)] transition-all duration-500`}>
              <GraduationCap className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white">GradeFlow</h1>
              <p className="text-[11px] text-white/30 uppercase tracking-[0.2em] font-bold mt-0.5">
                {mode === "login" ? "Secure Access" : "Create Account"}
              </p>
            </div>
          </div>

          {/* Mode tabs */}
          <div className="flex gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 mb-6">
            {[
              { id: "login",    label: "Sign In" },
              { id: "register", label: "Register" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                  mode === m.id
                    ? `bg-gradient-to-r ${gradient} text-white shadow-md`
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Role selector */}
          <div className="mb-5">
            <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold mb-2">Select your role</p>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map((r) => {
                const Icon = r.icon;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border text-xs font-semibold transition-all duration-200 ${
                      role === r.id ? r.activeClass : r.inactiveClass
                    }`}
                    style={role === r.id ? { boxShadow: `0 0 18px ${r.glow}` } : {}}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    {r.label}
                  </button>
                );
              })}
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={role}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="text-[11px] text-white/30 mt-2 text-center"
              >
                {selectedRole.desc}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Form card */}
          <div className="relative bg-white/[0.03] border border-white/[0.07] rounded-2xl p-6 shadow-2xl">
            {/* Top accent line */}
            <div className={`absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent`} />

            <form onSubmit={onSubmit} className="space-y-4" noValidate>

              {/* Name — register only */}
              <AnimatePresence>
                {mode === "register" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <label className="block text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20 pointer-events-none" />
                      <input
                        type="text"
                        placeholder={`e.g. ${role === "teacher" ? "Prof. Smith" : role === "parent" ? "Mrs. Johnson" : "Alex Chen"}`}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-white/25 transition"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Email */}
              <div>
                <label className="block text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    placeholder={`${role}@gradeflow.local`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-white/25 transition"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPass ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-10 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-white/25 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm password — register only */}
              <AnimatePresence>
                {mode === "register" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <label className="block text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20 pointer-events-none" />
                      <input
                        type={showPass ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="••••••••"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        required
                        className={`w-full bg-white/5 border rounded-xl pl-9 pr-10 py-3 text-sm text-white placeholder-white/20 outline-none transition ${
                          confirm && confirm !== password
                            ? "border-red-500/50 focus:border-red-500"
                            : confirm && confirm === password
                            ? "border-emerald-500/50"
                            : "border-white/10 focus:border-white/25"
                        }`}
                      />
                      {confirm && confirm === password && (
                        <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400" />
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <motion.button
                whileTap={{ scale: 0.98 }}
                whileHover={{ scale: 1.01 }}
                disabled={loading}
                type="submit"
                className={`mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${gradient} py-3.5 text-sm font-bold text-white transition disabled:opacity-60 disabled:cursor-not-allowed shadow-lg`}
                style={{ boxShadow: `0 4px 20px ${selectedRole.glow}` }}
              >
                {loading ? (
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: "100ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: "200ms" }} />
                  </div>
                ) : (
                  <>
                    {mode === "login" ? "Sign In to GradeFlow" : `Create ${selectedRole.label} Account`}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </motion.button>
            </form>

            {/* Info note for parent/student */}
            <AnimatePresence>
              {mode === "register" && role !== "teacher" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 overflow-hidden"
                >
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-[11px] text-amber-300/80 leading-relaxed">
                    {role === "parent"
                      ? "⚠ After registering, share your account email with the teacher to get linked to your child's records."
                      : "⚠ After registering, your teacher will grant access to your grades via the Student Portal using a security key."}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Demo credentials */}
            <div className="mt-5 pt-4 border-t border-white/[0.06]">
              <div className="flex items-center justify-between">
                <p className="text-[10px] text-white/25 uppercase tracking-widest">
                  Quick Demo Access
                </p>
                <button
                  type="button"
                  onClick={fillDemo}
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                    role === "teacher"
                      ? "border-sky-500/30 text-sky-400 hover:bg-sky-500/10"
                      : role === "parent"
                      ? "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                      : "border-violet-500/30 text-violet-400 hover:bg-violet-500/10"
                  }`}
                >
                  Fill Demo
                </button>
              </div>
              <div className="mt-2 font-mono text-[11px] text-white/35 flex flex-col gap-0.5">
                <span>Email: <span className="text-white/60">{selectedRole.demoEmail}</span></span>
                <span>Password: <span className="text-white/60">{selectedRole.demoPass}</span></span>
              </div>
            </div>
          </div>

          {/* Note: all roles go to teacher dashboard */}
          <p className="mt-4 text-center text-[10px] text-white/20 leading-relaxed px-4">
            All portals (Teacher, Parent, Student) are accessible inside the GradeFlow dashboard
            via <span className="text-white/40">Secure Access Portals</span> in the sidebar.
          </p>
        </motion.div>
      </div>

      {/* ── RIGHT: Animation Panel ── */}
      <div className="hidden lg:flex w-[52%] relative overflow-hidden bg-gradient-to-br from-[#080d1a] to-[#030508]">
        <FlowAnimation />
      </div>
    </div>
  );
}
