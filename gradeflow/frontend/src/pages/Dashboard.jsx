import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { Users, Award, Percent, Trophy } from "lucide-react";
import { StatsCard } from "../components/StatsCard.jsx";
import { api } from "../api/client.js";

const QUOTES = [
  "Small progress is still progress.",
  "Consistency beats intensity.",
  "Every grade is feedback, not a finish line.",
  "Teach with data, lead with heart.",
  "Mastery takes patience and practice.",
];

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [s, a, r] = await Promise.all([
          api.get("/students"),
          api.get("/analytics"),
          api.get("/grade-records"),
        ]);
        if (!cancelled) {
          setStudents(s.data);
          setAnalytics(a.data);
          setRecords(r.data);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const quote = useMemo(() => QUOTES[Math.floor(Math.random() * QUOTES.length)], []);

  const gpaBars = useMemo(() => {
    const dist = analytics?.grade_distribution || {};
    return Object.entries(dist).map(([name, count]) => ({ name, count }));
  }, [analytics]);

  const radarData = useMemo(() => {
    const sub = analytics?.subject_averages || {};
    return Object.entries(sub).map(([subject, avg]) => ({ subject, avg }));
  }, [analytics]);

  const recent = useMemo(
    () =>
      [...records]
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .slice(0, 8),
    [records]
  );

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  const topName = analytics?.top_performers?.[0]?.name || "—";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-slate-800 dark:text-white/60">Live overview of your classes</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title="Total students" value={students.length} icon={Users} delay={0} />
        <StatsCard title="Average GPA" value={analytics?.avg_gpa || 0} icon={Award} delay={0.05} />
        <StatsCard title="Pass rate" value={analytics?.pass_rate || 0} suffix="%" icon={Percent} delay={0.1} />
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.35 }}
          whileHover={{ scale: 1.02, boxShadow: "0 0 28px rgba(16,185,129,0.35)" }}
          className="glass relative overflow-hidden p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm text-slate-800 dark:text-white/60">Top performer</div>
              <div className="mt-2 text-2xl font-bold tracking-tight text-accent-emerald">{topName}</div>
            </div>
            <div className="rounded-xl bg-white border-slate-100 dark:bg-white/10 p-2 text-accent-emerald">
              <Trophy className="h-6 w-6" />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass lg:col-span-2"
        >
          <div className="border-b border-slate-200 dark:border-white/10 p-4 text-sm font-semibold">GPA distribution</div>
          <div className="h-72 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gpaBars}>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ background: "#1e1b4b", border: "1px solid rgba(255,255,255,0.2)" }}
                />
                <Bar dataKey="count" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass"
        >
          <div className="border-b border-slate-200 dark:border-white/10 p-4 text-sm font-semibold">Subject averages</div>
          <div className="h-72 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#ffffff33" />
                <PolarAngleAxis dataKey="subject" stroke="#cbd5e1" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis stroke="#94a3b8" />
                <Radar dataKey="avg" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.45} />
                <Tooltip
                  contentStyle={{ background: "#1e1b4b", border: "1px solid rgba(255,255,255,0.2)" }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass p-4"
        >
          <div className="mb-3 text-sm font-semibold">Recent activity</div>
          <ul className="space-y-2 text-sm text-slate-800 dark:text-white/80">
            {recent.map((r, i) => (
              <motion.li
                key={r.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex justify-between rounded-lg bg-white/80 dark:bg-white/5 px-3 py-2"
              >
                <span>
                  {r.student_name} · {r.subject}
                </span>
                <span className="text-slate-800 dark:text-white/50">{r.date}</span>
              </motion.li>
            ))}
            {!recent.length && <li className="text-slate-800 dark:text-white/50">No grades yet.</li>}
          </ul>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="glass p-5"
        >
          <div className="text-sm font-semibold text-accent-emerald">Quote of the day</div>
          <p className="mt-3 text-lg text-slate-800 dark:text-white/90">&ldquo;{quote}&rdquo;</p>
        </motion.div>
      </div>
    </div>
  );
}
