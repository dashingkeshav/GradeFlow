import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";

const columns = [
  { key: "index", label: "#", sortable: false },
  { key: "student_name", label: "Student", sortable: true },
  { key: "subject", label: "Subject", sortable: true },
  { key: "marks", label: "Marks", sortable: true },
  { key: "total", label: "Total", sortable: true },
  { key: "gpa", label: "GPA", sortable: true },
  { key: "grade", label: "Grade", sortable: true },
  { key: "status", label: "Status", sortable: true },
  { key: "actions", label: "Actions", sortable: false },
];

export function GradeTable({
  rows,
  pageOffset,
  sortKey,
  sortDir,
  onSort,
  onRowClick,
  editingId,
  draft,
  onDraftChange,
  onRowDoubleClick,
  onDelete,
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-white/80 dark:bg-white/5 text-xs uppercase tracking-wide text-slate-800 dark:text-white/50">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="px-3 py-3">
                {c.sortable ? (
                  <button
                    type="button"
                    className="flex items-center gap-1 font-semibold text-slate-800 dark:text-white/70 hover:text-slate-800 dark:text-white"
                    onClick={() => onSort(c.key)}
                  >
                    {c.label}
                    {sortKey === c.key && <span className="text-accent-teal">{sortDir === "asc" ? "▲" : "▼"}</span>}
                  </button>
                ) : (
                  c.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const isEditing = editingId === r.id;
            const fail = r.status === "Fail";
            return (
              <motion.tr
                key={r.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
                onClick={() => onRowClick(r)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onRowDoubleClick(r);
                }}
                className="cursor-pointer border-t border-slate-200 dark:border-white/5 hover:bg-white/80 dark:bg-white/5"
              >
                <td className="px-3 py-2 text-slate-800 dark:text-white/50">{pageOffset + i + 1}</td>
                <td className="px-3 py-2 font-medium">{r.student_name}</td>
                <td className="px-3 py-2">
                  {isEditing ? (
                    <input
                      className="w-full rounded-lg border border-slate-300 dark:border-white/20 bg-slate-100 dark:bg-black/30 px-2 py-1 text-xs"
                      value={draft.subject ?? ""}
                      onChange={(e) => onDraftChange({ subject: e.target.value })}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    r.subject
                  )}
                </td>
                <td className="px-3 py-2">
                  {isEditing ? (
                    <input
                      type="number"
                      className="w-24 rounded-lg border border-slate-300 dark:border-white/20 bg-slate-100 dark:bg-black/30 px-2 py-1 text-xs"
                      value={draft.marks ?? ""}
                      onChange={(e) => onDraftChange({ marks: e.target.value })}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    r.marks
                  )}
                </td>
                <td className="px-3 py-2">
                  {isEditing ? (
                    <input
                      type="number"
                      className="w-24 rounded-lg border border-slate-300 dark:border-white/20 bg-slate-100 dark:bg-black/30 px-2 py-1 text-xs"
                      value={draft.total ?? ""}
                      onChange={(e) => onDraftChange({ total: e.target.value })}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    r.total
                  )}
                </td>
                <td className="px-3 py-2">{r.gpa}</td>
                <td className="px-3 py-2">
                  <span className="rounded-full bg-white border-slate-100 dark:bg-white/10 px-2 py-0.5 text-xs font-semibold">{r.grade}</span>
                </td>
                <td className="px-3 py-2">
                  <motion.span
                    animate={fail ? { scale: [1, 1.04, 1] } : {}}
                    transition={{ repeat: fail ? Infinity : 0, duration: 1.2 }}
                    className={[
                      "inline-flex rounded-full px-2 py-0.5 text-xs font-semibold",
                      fail
                        ? "bg-red-500/20 text-red-200 shadow-[0_0_12px_rgba(239,68,68,0.45)]"
                        : "bg-emerald-500/20 text-emerald-100 shadow-[0_0_12px_rgba(16,185,129,0.35)]",
                    ].join(" ")}
                  >
                    {r.status}
                  </motion.span>
                </td>
                <td className="px-3 py-2">
                   <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(r.id);
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition"
                      title="Delete record"
                   >
                      <Trash2 className="h-4 w-4" />
                   </button>
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
