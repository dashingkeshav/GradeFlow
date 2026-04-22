import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { Plus, Download, Eye, EyeOff } from "lucide-react";
import { api } from "../api/client.js";
import { GradeTable } from "../components/GradeTable.jsx";
import { AddStudentModal } from "../components/AddStudentModal.jsx";

const PAGE_SIZE = 10;

export default function GradeBook() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("student_name");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showHidden, setShowHidden] = useState(false);
  const [draft, setDraft] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [{ data: recs }, { data: cls }] = await Promise.all([
        api.get(`/grade-records?show_hidden=${showHidden ? '1' : '0'}`),
        api.get("/classes"),
      ]);
      setRows(recs);
      setClasses(cls);
    } catch {
      toast.error("Failed to load grade book");
    } finally {
      setLoading(false);
    }
  }, [showHidden]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = rows;
    if (q) {
      out = out.filter(
        (r) =>
          String(r.student_name || "").toLowerCase().includes(q) ||
          String(r.subject || "").toLowerCase().includes(q)
      );
    }
    const dir = sortDir === "asc" ? 1 : -1;
    const key = sortKey;
    return [...out].sort((a, b) => {
      const va = a[key];
      const vb = b[key];
      if (va === vb) return 0;
      if (typeof va === "number" && typeof vb === "number") {
        return va < vb ? -dir : dir;
      }
      return String(va).localeCompare(String(vb)) * dir;
    });
  }, [rows, query, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageSafe = Math.min(page, pageCount - 1);
  const pageRows = filtered.slice(pageSafe * PAGE_SIZE, pageSafe * PAGE_SIZE + PAGE_SIZE);

  const onSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const exportCsv = () => {
    const header = [
      "Student",
      "Subject",
      "Marks",
      "Total",
      "GPA",
      "Grade",
      "Status",
      "Date",
    ];
    const lines = [header.join(",")].concat(
      filtered.map((r) =>
        [
          JSON.stringify(r.student_name || ""),
          JSON.stringify(r.subject || ""),
          r.marks,
          r.total,
          r.gpa,
          r.grade,
          r.status,
          JSON.stringify(r.date || ""),
        ].join(",")
      )
    );
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gradeflow-export.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  const startEdit = (r) => {
    setEditingId(r.id);
    setDraft({
      subject: r.subject,
      marks: String(r.marks),
      total: String(r.total),
    });
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      await api.put(`/grade-records/${editingId}`, {
        subject: draft.subject,
        marks: parseFloat(draft.marks),
        total: parseFloat(draft.total),
      });
      toast.success("Updated");
      setEditingId(null);
      setDraft({});
      await load();
    } catch (err) {
      toast.error(err.response?.data?.error || "Update failed");
    }
  };

  const handleRecordDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this grade record permanently?")) return;
    try {
      await api.delete(`/grade-records/${id}`);
      toast.success("Record deleted");
      await load();
    } catch (err) {
      toast.error("Failed to delete record");
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Grade book</h1>
          <p className="text-sm text-slate-800 dark:text-white/60">Search, sort, export, and inline edit</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={() => setModalOpen(true)}
            className="ripple inline-flex items-center gap-2 rounded-xl bg-accent-emerald px-4 py-2 text-sm font-semibold text-slate-800 dark:text-white shadow-glow"
          >
            <Plus className="h-4 w-4" />
            Add student
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={exportCsv}
            className="ripple inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/20 px-4 py-2 text-sm font-semibold text-slate-800 dark:text-white/90 hover:bg-white/80 hover:border-slate-300 dark:hover:bg-white/10 transition-all"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </motion.button>
        </div>
      </div>

      <div className="glass flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <input
          placeholder="Search by student or subject…"
          className="w-full rounded-xl border border-slate-300 dark:border-white/20 bg-white/80 dark:bg-white/5 px-3 py-2 text-sm md:max-w-md"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
        />
        <button
            onClick={() => setShowHidden(!showHidden)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
              showHidden 
              ? 'bg-amber-500/20 border-amber-500/40 text-amber-500' 
              : 'bg-white/80 dark:bg-white/5 border-slate-300 dark:border-white/20 text-slate-800 dark:text-white/60'
            }`}
         >
            {showHidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {showHidden ? "Show Hidden" : "Hide Archived"}
         </button>
        {editingId && (
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-xl bg-accent-emerald px-3 py-2 text-xs font-semibold text-slate-900"
              onClick={saveEdit}
            >
              Save row
            </button>
            <button
              type="button"
              className="rounded-xl border border-slate-300 dark:border-white/20 px-3 py-2 text-xs"
              onClick={() => {
                setEditingId(null);
                setDraft({});
              }}
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      <GradeTable
        rows={pageRows}
        pageOffset={pageSafe * PAGE_SIZE}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={onSort}
        onRowClick={(r) => navigate(`/students/${r.student_id}`)}
        onRowDoubleClick={(r) => startEdit(r)}
        editingId={editingId}
        draft={draft}
        onDraftChange={(patch) => setDraft((d) => ({ ...d, ...patch }))}
        onDelete={handleRecordDelete}
      />

      <div className="flex items-center justify-between text-sm text-slate-800 dark:text-white/70">
        <span>
          Page {pageSafe + 1} of {pageCount} · {filtered.length} rows
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-slate-300 dark:border-white/20 px-3 py-1 disabled:opacity-40"
            disabled={pageSafe <= 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Prev
          </button>
          <button
            type="button"
            className="rounded-lg border border-slate-300 dark:border-white/20 px-3 py-1 disabled:opacity-40"
            disabled={pageSafe >= pageCount - 1}
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
          >
            Next
          </button>
        </div>
      </div>

      <AddStudentModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        classes={classes}
        onDone={load}
      />
    </div>
  );
}
