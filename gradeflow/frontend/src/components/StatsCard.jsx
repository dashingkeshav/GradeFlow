import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export function StatsCard({ title, value, suffix = "", icon: Icon, delay = 0 }) {
  const target = typeof value === "number" ? value : parseFloat(value) || 0;
  const isInt = Number.isInteger(target);
  const [v, setV] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const dur = 900;
    let raf;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - (1 - t) ** 3;
      setV(target * eased);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const shown = isInt ? Math.round(v) : v.toFixed(2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      whileHover={{ scale: 1.02, boxShadow: "0 0 28px rgba(168,85,247,0.35)" }}
      className="glass relative overflow-hidden p-5"
    >
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-accent-emerald/20 blur-2xl" />
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm text-slate-800 dark:text-white/60">{title}</div>
          <div className="mt-2 text-3xl font-bold tracking-tight">
            {shown}
            {suffix}
          </div>
        </div>
        {Icon && (
          <div className="rounded-xl bg-white border-slate-100 dark:bg-white/10 p-2 text-accent-teal">
            <Icon className="h-6 w-6" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
