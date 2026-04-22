import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { api } from "../api/client.js";

export function StudentProfile({ studentId }) {
  const [data, setData] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [subject, setSubject] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const { data: d } = await api.get(`/students/${studentId}`);
        if (!cancelled) setData(d);
      } catch {
        toast.error("Failed to load profile");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [studentId]);

  useEffect(() => {
    if (!studentId) return;
    (async () => {
      try {
        const { data: p } = await api.get(`/students/${studentId}/prediction`, {
          params: subject ? { subject } : {},
        });
        setPrediction(p);
      } catch {
        setPrediction(null);
      }
    })();
  }, [studentId, subject, data]);

  const printReport = () => window.print();

  const emailReport = async () => {
    const to = window.prompt("Parent email address?");
    if (!to) return;
    try {
      await api.post(`/students/${studentId}/email-report`, { to });
      toast.success("Report sent");
    } catch (err) {
      toast.error(err.response?.data?.error || "Could not send email");
    }
  };

  if (loading || !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  const { student, grade_records: records } = data;
  const subjects = [...new Set(records.map((r) => r.subject))];

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{student.name}</h1>
          <p className="text-sm text-slate-800 dark:text-white/60">Student profile & history</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={printReport}
            className="rounded-xl border border-slate-300 dark:border-white/20 px-4 py-2 text-sm font-semibold hover:bg-white border-slate-100 dark:bg-white/10"
          >
            Print report card
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={emailReport}
            className="rounded-xl bg-accent-teal/90 px-4 py-2 text-sm font-semibold text-slate-900"
          >
            Email report
          </motion.button>
        </div>
      </div>

      <div className="glass no-print space-y-3 p-4">
        <div className="text-sm font-semibold">AI projection</div>
        <div className="flex flex-wrap gap-2">
          <select
            className="rounded-xl border border-slate-300 dark:border-white/20 bg-white/80 dark:bg-white/5 px-3 py-2 text-sm"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            <option value="">All subjects</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        {prediction && (
          <div className="rounded-xl bg-slate-50 dark:bg-black/20 p-3 text-sm text-slate-800 dark:text-white/80">
            <div>
              Projected marks:{" "}
              <strong className="text-slate-800 dark:text-white">
                {prediction.predicted_marks ?? "—"} / {prediction.predicted_total}
              </strong>{" "}
              ({prediction.predicted_percent ?? "—"}%)
            </div>
            <div className="text-slate-800 dark:text-white/60">
              Confidence:{" "}
              {prediction.confidence != null
                ? `${(prediction.confidence * 100).toFixed(0)}%`
                : "—"}
            </div>
            <p className="mt-2 text-slate-800 dark:text-white/80">{prediction.narrative}</p>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {records.map((r, i) => {
          const pct = r.total ? Math.min(100, (r.marks / r.total) * 100) : 0;
          return (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass p-4"
            >
              <div className="flex items-center justify-between">
                <div className="font-semibold">{r.subject}</div>
                <div className="text-xs text-slate-800 dark:text-white/50">{r.date}</div>
              </div>
              <div className="mt-2 text-sm text-slate-800 dark:text-white/70">
                {r.marks} / {r.total} · GPA {r.gpa} · {r.grade} · {r.status}
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white border-slate-100 dark:bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-accent-emerald to-accent-teal"
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
