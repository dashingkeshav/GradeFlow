import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, BookOpen, LineChart, Settings, Users,
  GraduationCap, ClipboardList, MessageSquare, CalendarDays,
  FileText, School, BrainCircuit, HeartPulse, Trophy,
  Lock, Unlock, Key, ChevronRight, Shield, Eye, EyeOff,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import toast from "react-hot-toast";

const teacherLinks = [
  { to: "/",           label: "Dashboard",         icon: LayoutDashboard },
  { to: "/classes",    label: "Classes",            icon: School },
  { to: "/students",   label: "Students",           icon: Users },
  { to: "/gradebook",  label: "Grade book",         icon: BookOpen },
  { to: "/assignments",label: "Assignments",        icon: ClipboardList },
  { to: "/ai-insights",label: "AI Insights",        icon: BrainCircuit },
  { to: "/achievements",label:"Achievements",       icon: Trophy },
  { to: "/messages",   label: "Messages",           icon: MessageSquare },
  { to: "/calendar",   label: "Calendar",           icon: CalendarDays },
  { to: "/wellness",   label: "Behavior & Wellness",icon: HeartPulse },
  { to: "/analytics",  label: "Analytics",          icon: LineChart },
  { to: "/reports",    label: "Reports",            icon: FileText },
  { to: "/settings",   label: "Settings",           icon: Settings },
];

// ─── Individual locked portal row ───────────────────────────────────────────
function PortalRow({ label, navTo, Icon, accentClass, storageKey, onNavigate }) {
  const navigate = useNavigate();
  const [unlocked, setUnlocked]   = useState(false);
  const [open, setOpen]           = useState(false);
  const [pass, setPass]           = useState("");
  const [showPass, setShowPass]   = useState(false);
  const [shake, setShake]         = useState(false);

  // Read key directly from localStorage — written live by Settings page
  const getKey = () => localStorage.getItem(storageKey) || "1234";

  const submit = (e) => {
    e.preventDefault();
    const expected = getKey().trim();
    const entered  = pass.trim();
    if (entered === expected) {
      setUnlocked(true);
      setOpen(false);
      setPass("");
      toast.success(`🔓 ${label} unlocked`, {
        icon: false,
        style: { background: "#0f172a", color: "#e2e8f0", border: "1px solid rgba(16,185,129,0.3)", borderRadius: "12px" },
      });
      // Navigate immediately after unlock
      navigate(navTo);
    } else {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setPass("");
      toast.error("Wrong key — check Settings → Portal Access Keys", {
        style: { background: "#1e0a0a", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "12px" },
        duration: 3500,
      });
    }
  };

  const lock = () => {
    setUnlocked(false);
    setOpen(false);
    setPass("");
  };

  const isEmerald = accentClass === "emerald";
  const colors = isEmerald
    ? { ring: "ring-emerald-500/30", border: "border-emerald-500/25", text: "text-emerald-400",
        activeBg: "bg-emerald-500/10", inputBorder: "border-emerald-500/30 focus:border-emerald-400/70",
        btnBg: "bg-emerald-500 hover:bg-emerald-400" }
    : { ring: "ring-sky-500/30", border: "border-sky-500/25", text: "text-sky-400",
        activeBg: "bg-sky-500/10", inputBorder: "border-sky-500/30 focus:border-sky-400/70",
        btnBg: "bg-sky-500 hover:bg-sky-400" };

  return (
    <div className="flex flex-col gap-0">
      {/* Row button */}
      {unlocked ? (
        <div className={`flex items-center gap-1 rounded-xl ${colors.activeBg} border ${colors.border} mx-1 pr-1`}>
          <NavLink
            to={navTo}
            end={navTo === "/"}
            onClick={() => onNavigate?.()}
            className="flex-1 flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium"
          >
            <Icon className={`h-4 w-4 ${colors.text}`} />
            <span className={colors.text}>{label}</span>
            <ChevronRight className={`h-3 w-3 ml-auto ${colors.text} opacity-60`} />
          </NavLink>
          <button
            onClick={lock}
            title="Lock portal"
            className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <Lock className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setOpen((v) => !v)}
          className={[
            "w-full flex items-center gap-3 rounded-xl px-3 py-2.5 mx-1 text-sm font-medium transition-all duration-200",
            open
              ? `${colors.activeBg} border ${colors.border} ${colors.text}`
              : "text-white/35 hover:text-white/60 hover:bg-white/5",
          ].join(" ")}
        >
          <Lock className={`h-4 w-4 ${open ? colors.text : "text-white/15"}`} />
          <span>{label}</span>
          <motion.div
            animate={{ rotate: open ? 90 : 0 }}
            transition={{ duration: 0.2 }}
            className="ml-auto"
          >
            <Lock className="h-3 w-3 opacity-20" />
          </motion.div>
        </button>
      )}

      {/* Passcode prompt */}
      <AnimatePresence>
        {open && !unlocked && (
          <motion.form
            key="form"
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -4 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onSubmit={submit}
            className="overflow-hidden px-2 pt-2"
          >
            <motion.div
              animate={shake ? { x: [-6, 6, -4, 4, 0] } : {}}
              transition={{ duration: 0.35 }}
              className={`flex items-center gap-2 bg-black/60 border ${colors.inputBorder} rounded-xl px-3 py-2 transition-all`}
            >
              <Key className={`h-3.5 w-3.5 flex-shrink-0 ${colors.text} opacity-60`} />
              <input
                autoFocus
                type={showPass ? "text" : "password"}
                placeholder={`Enter ${label.toLowerCase()} key…`}
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                className="flex-1 bg-transparent text-xs text-white placeholder:text-white/20 outline-none min-w-0"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="text-white/20 hover:text-white/60 transition-colors"
              >
                {showPass ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              </button>
              <button
                type="submit"
                className={`${colors.btnBg} text-white text-[10px] font-bold px-2.5 py-1 rounded-lg transition-colors flex-shrink-0`}
              >
                Unlock
              </button>
            </motion.div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Sidebar component ──────────────────────────────────────────────────
export function Sidebar({ open, onClose }) {
  const { user } = useAuth();

  return (
    <>
      <aside
        className={[
          "fixed inset-y-0 left-0 z-40 w-72",
          "border-r border-white/[0.06]",
          "bg-[#060a10]/95 backdrop-blur-2xl",
          "transition-transform duration-300 ease-in-out shadow-[4px_0_30px_rgba(0,0,0,0.4)]",
          "flex flex-col",
          open ? "translate-x-0" : "-translate-x-full",
          "md:static md:translate-x-0",
        ].join(" ")}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 flex-shrink-0 border-b border-white/[0.05]">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.35)] flex-shrink-0">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight text-white leading-none">GradeFlow</div>
            <div className="text-[9px] uppercase tracking-[0.2em] text-sky-500/80 font-semibold mt-0.5">
              Educator Matrix
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto custom-scrollbar py-4 px-3 flex flex-col gap-0.5">
          <p className="px-2 mb-2 text-[9px] font-bold text-white/20 uppercase tracking-[0.18em]">
            Main Modules
          </p>

          {teacherLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to + label}
              to={to}
              end={to === "/"}
              onClick={() => onClose?.()}
              className={({ isActive }) =>
                [
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-150 group",
                  isActive
                    ? "bg-gradient-to-r from-sky-500/20 to-teal-500/10 text-sky-300 border border-sky-500/20 shadow-[0_0_12px_rgba(14,165,233,0.08)]"
                    : "text-white/45 hover:text-white/80 hover:bg-white/[0.04]",
                ].join(" ")
              }
            >
              <Icon className="h-[15px] w-[15px] flex-shrink-0 transition-transform group-hover:scale-110" />
              <span>{label}</span>
            </NavLink>
          ))}

          {/* ── Secure Portals ── */}
          <div className="mt-5 pt-4 border-t border-white/[0.05] flex flex-col gap-1.5">
            <div className="flex items-center gap-2 px-2 mb-1">
              <Shield className="h-3 w-3 text-white/20" />
              <p className="text-[9px] font-bold text-white/20 uppercase tracking-[0.18em]">
                Secure Access Portals
              </p>
            </div>

            <PortalRow
              label="Parent Portal"
              navTo="/parent"
              Icon={Users}
              accentClass="emerald"
              storageKey="gf_parent_key"
              onNavigate={onClose}
            />

            <PortalRow
              label="Student Portal"
              navTo="/student-portal"
              Icon={GraduationCap}
              accentClass="sky"
              storageKey="gf_student_key"
              onNavigate={onClose}
            />

            <p className="px-3 mt-1 text-[9px] text-white/20 leading-relaxed">
              Keys configured in <span className="text-sky-500/60">Settings → Portal Access Keys</span>
            </p>
          </div>
        </nav>

        {/* Footer */}
        <div className="px-3 pb-4 pt-3 border-t border-white/[0.05] flex-shrink-0">
          <div className="flex items-center gap-3 px-3 py-3 rounded-2xl bg-white/[0.03] border border-white/[0.05]">
            <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-white text-sm shadow-lg flex-shrink-0 ${
              user?.role === "teacher"
                ? "bg-gradient-to-br from-sky-500 to-teal-600 shadow-sky-500/20"
                : user?.role === "parent"
                ? "bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20"
                : "bg-gradient-to-br from-violet-500 to-purple-600 shadow-violet-500/20"
            }`}>
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="text-[13px] font-semibold text-white truncate">{user?.name || "User"}</div>
              <div className={`text-[9px] font-bold uppercase tracking-widest ${
                user?.role === "teacher" ? "text-sky-400/80"
                : user?.role === "parent" ? "text-emerald-400/80"
                : "text-violet-400/80"
              }`}>
                {user?.role === "teacher" ? "Educator" : user?.role === "parent" ? "Guardian" : "Student"}
              </div>
            </div>
            <div className={`h-2 w-2 rounded-full flex-shrink-0 ${
              user?.role === "teacher"
                ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]"
                : user?.role === "parent"
                ? "bg-teal-400 shadow-[0_0_6px_rgba(20,184,166,0.8)]"
                : "bg-violet-400 shadow-[0_0_6px_rgba(139,92,246,0.8)]"
            }`} />
          </div>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}
    </>
  );
}
