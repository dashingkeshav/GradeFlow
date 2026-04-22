import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { api } from "../api/client.js";

const COLORS = ["#a855f7", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/analytics");
        setAnalytics(data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const pieData = useMemo(() => {
    const d = analytics?.grade_distribution || {};
    return Object.entries(d).map(([name, value]) => ({ name, value }));
  }, [analytics]);

  const barData = useMemo(() => {
    const s = analytics?.subject_averages || {};
    return Object.entries(s).map(([subject, avg]) => ({ subject, avg }));
  }, [analytics]);

  const lineData = analytics?.gpa_trend || [];

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-sm text-slate-800 dark:text-white/60">Trends, distributions, and leaders</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass p-4">
          <div className="mb-2 text-sm font-semibold">GPA trend over time</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ background: "#1e1b4b", border: "1px solid rgba(255,255,255,0.2)" }}
                />
                <Line type="monotone" dataKey="avg_gpa" stroke="#a855f7" strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass p-4"
        >
          <div className="mb-2 text-sm font-semibold">Grade distribution</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie dataKey="value" data={pieData} nameKey="name" outerRadius={100} label>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#1e1b4b", border: "1px solid rgba(255,255,255,0.2)" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass p-4">
        <div className="mb-2 text-sm font-semibold">Subject-wise average marks (%)</div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <XAxis dataKey="subject" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{ background: "#1e1b4b", border: "1px solid rgba(255,255,255,0.2)" }}
              />
              <Bar dataKey="avg" fill="#06b6d4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass p-4">
          <div className="mb-3 text-sm font-semibold">Top 5 performers</div>
          <ul className="space-y-2">
            {(analytics?.top_performers || []).map((s, i) => (
              <motion.li
                key={s.student_id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between rounded-xl bg-white/80 dark:bg-white/5 px-3 py-2"
              >
                <span className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-emerald/30 text-xs font-bold">
                    {i + 1}
                  </span>
                  {s.name}
                </span>
                <span className="text-sm text-slate-800 dark:text-white/70">{s.avg_gpa} GPA</span>
              </motion.li>
            ))}
            {!analytics?.top_performers?.length && (
              <li className="text-sm text-slate-800 dark:text-white/50">Not enough data.</li>
            )}
          </ul>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="glass p-4"
        >
          <div className="mb-3 text-sm font-semibold text-red-200">Bottom 5 at-risk</div>
          <ul className="space-y-2">
            {(analytics?.bottom_performers || []).map((s, i) => (
              <motion.li
                key={s.student_id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between rounded-xl bg-red-500/10 px-3 py-2"
              >
                <span className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-500/30 text-xs font-bold">
                    {i + 1}
                  </span>
                  {s.name}
                </span>
                <span className="text-sm text-slate-800 dark:text-white/70">{s.avg_gpa} GPA</span>
              </motion.li>
            ))}
            {!analytics?.bottom_performers?.length && (
              <li className="text-sm text-slate-800 dark:text-white/50">Not enough data.</li>
            )}
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
