import { Menu, Bell, Sun, Moon, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext.jsx";

export function Navbar({ onMenuClick, theme, onToggleTheme }) {
  const { user, logout } = useAuth();

  return (
    <header className="glass no-print sticky top-0 z-20 flex items-center justify-between gap-4 px-4 py-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="ripple rounded-xl p-2 text-slate-800 dark:text-white/80 hover:bg-slate-100 dark:bg-white/10 md:hidden transition-colors"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <div className="text-sm font-semibold text-slate-800 dark:text-white/90 flex items-center gap-2">
            Welcome back
            {user?.role && (
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest ${
                user.role === "teacher"
                  ? "bg-sky-500/20 text-sky-400 border border-sky-500/20"
                  : user.role === "parent"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/20"
                  : "bg-violet-500/20 text-violet-400 border border-violet-500/20"
              }`}>
                {user.role}
              </span>
            )}
          </div>
          <div className="text-xs text-slate-800 dark:text-white/60">{user?.name || user?.email}</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          className="ripple relative rounded-xl p-2 text-slate-800 dark:text-white/80 hover:bg-slate-100 dark:bg-white/10 transition-colors"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-accent-teal" />
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ rotate: 12, scale: 0.95 }}
          onClick={() => onToggleTheme()}
          className="ripple rounded-xl p-2 text-slate-800 dark:text-white/80 hover:bg-slate-100 dark:bg-white/10 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={logout}
          className="ripple flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 px-3 py-2 text-sm font-medium text-slate-800 dark:text-white/90 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sign out</span>
        </motion.button>
      </div>
    </header>
  );
}
