import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Save } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../api/client.js";

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [students, setStudents] = useState([]);
  const [parents, setParents] = useState([]);
  const [studentUsers, setStudentUsers] = useState([]);
  const [parentUserId, setParentUserId] = useState("");
  const [studentUserId, setStudentUserId] = useState("");
  const [linkStudentId, setLinkStudentId] = useState("");
  const [linkStudentRecordId, setLinkStudentRecordId] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [{ data: s }, { data: st }] = await Promise.all([
        api.get("/settings"),
        api.get("/students"),
      ]);
      // Merge: prefer localStorage keys over server defaults
      const lsParent  = localStorage.getItem("gf_parent_key");
      const lsStudent = localStorage.getItem("gf_student_key");
      setSettings({
        ...s,
        parent_portal_key:  lsParent  ?? s.parent_portal_key  ?? "1234",
        student_portal_key: lsStudent ?? s.student_portal_key ?? "1234",
      });
      setStudents(st);
      if (st.length && !linkStudentId) setLinkStudentId(String(st[0].id));
    } catch {
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
    // Parents fetch is independent — failure won't break the main settings load
    try {
      const { data: pa } = await api.get("/users/parents");
      setParents(pa);
      if (pa.length && !parentUserId) setParentUserId(String(pa[0].security_key));
    } catch {
      // Endpoint may not be available yet — settings page still works
    }
    try {
      const { data: su } = await api.get("/users/students");
      setStudentUsers(su);
      if (su.length && !studentUserId) setStudentUserId(String(su[0].security_key));
    } catch {
      // Endpoint failure ignored for now
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveSettings = async () => {
    try {
      await api.put("/settings", settings);
      // Mirror portal keys to localStorage so sidebar reads them instantly
      if (settings.parent_portal_key !== undefined) {
        localStorage.setItem("gf_parent_key", settings.parent_portal_key);
      }
      if (settings.student_portal_key !== undefined) {
        localStorage.setItem("gf_student_key", settings.student_portal_key);
      }
      toast.success("Settings saved");
    } catch (err) {
      toast.error(err.response?.data?.error || "Save failed");
    }
  };

  const updateScaleRow = (idx, field, value) => {
    const scale = [...(settings.grading_scale || [])];
    scale[idx] = { ...scale[idx], [field]: field === "letter" ? value : Number(value) };
    setSettings({ ...settings, grading_scale: scale });
  };

  const exportJson = async () => {
    try {
      const { data } = await api.get("/settings/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gradeflow-store.json";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Exported");
    } catch {
      toast.error("Export failed");
    }
  };

  const importJson = async (file) => {
    if (!file) return;
    const text = await file.text();
    try {
      const store = JSON.parse(text);
      await api.post("/settings/import", { store });
      toast.success("Imported");
      await load();
    } catch {
      toast.error("Invalid JSON or import rejected");
    }
  };

  const uploadPhoto = async (file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      const { data } = await api.post("/uploads/profile", fd);
      setSettings((s) => ({
        ...s,
        teacher_profile: { ...s.teacher_profile, profile_photo_url: data.profile_photo_url },
      }));
      toast.success("Photo updated");
    } catch (err) {
      toast.error(err.response?.data?.error || "Upload failed");
    }
  };

  const linkParent = async () => {
    try {
      await api.post("/parent-links", {
        security_key: parentUserId,
        student_id: Number(linkStudentId),
      });
      toast.success("Parent linked");
      setParentUserId("");
    } catch (err) {
      toast.error(err.response?.data?.error || "Link failed");
    }
  };

  const linkStudentUser = async () => {
    try {
      await api.post("/student-user-links", {
        security_key: studentUserId,
        student_id: Number(linkStudentRecordId || linkStudentId),
      });
      toast.success("Student linked to user account");
      setStudentUserId("");
    } catch (err) {
      toast.error(err.response?.data?.error || "Link failed");
    }
  };



  if (loading || !settings) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  const tp = settings.teacher_profile || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-sm text-slate-800 dark:text-white/60">Grading scale, profile, import/export, parent links</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={saveSettings}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 px-6 py-2.5 text-sm font-bold text-white shadow-glow transition-all"
        >
          <Save className="h-4 w-4" />
          Save All Changes
        </motion.button>
      </div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass space-y-4 p-5">
        <h2 className="text-lg font-semibold">Teacher profile</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-slate-800 dark:text-white/60">Name</label>
            <input
              className="w-full rounded-xl border border-slate-300 dark:border-white/20 bg-white/80 dark:bg-white/5 px-3 py-2 text-sm"
              value={tp.name || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  teacher_profile: { ...tp, name: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-800 dark:text-white/60">School</label>
            <input
              className="w-full rounded-xl border border-slate-300 dark:border-white/20 bg-white/80 dark:bg-white/5 px-3 py-2 text-sm"
              value={tp.school || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  teacher_profile: { ...tp, school: e.target.value },
                })
              }
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs text-slate-800 dark:text-white/60">Profile photo</label>
            <input type="file" accept="image/*" onChange={(e) => uploadPhoto(e.target.files?.[0])} />
            {tp.profile_photo_url && (
              <img
                src={tp.profile_photo_url}
                alt="Profile"
                className="mt-2 h-20 w-20 rounded-full border border-slate-300 dark:border-white/20 object-cover"
              />
            )}
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass space-y-4 p-5">
        <h2 className="text-lg font-semibold">Pass threshold (%)</h2>
        <input
          type="number"
          className="w-full max-w-xs rounded-xl border border-slate-300 dark:border-white/20 bg-white/80 dark:bg-white/5 px-3 py-2 text-sm"
          value={settings.pass_threshold_percent}
          onChange={(e) =>
            setSettings({ ...settings, pass_threshold_percent: Number(e.target.value) })
          }
        />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass space-y-4 p-5">
        <h2 className="text-lg font-semibold">Grading scale</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-800 dark:text-white/50">
              <tr>
                <th className="px-2 py-2">Min %</th>
                <th className="px-2 py-2">Letter</th>
                <th className="px-2 py-2">GPA</th>
              </tr>
            </thead>
            <tbody>
              {(settings.grading_scale || []).map((row, idx) => (
                <tr key={idx} className="border-t border-slate-200 dark:border-white/10">
                  <td className="px-2 py-1">
                    <input
                      type="number"
                      className="w-24 rounded-lg border border-slate-300 dark:border-white/20 bg-slate-100 dark:bg-black/30 px-2 py-1"
                      value={row.min_percent}
                      onChange={(e) => updateScaleRow(idx, "min_percent", e.target.value)}
                    />
                  </td>
                  <td className="px-2 py-1">
                    <input
                      className="w-20 rounded-lg border border-slate-300 dark:border-white/20 bg-slate-100 dark:bg-black/30 px-2 py-1"
                      value={row.letter}
                      onChange={(e) => updateScaleRow(idx, "letter", e.target.value)}
                    />
                  </td>
                  <td className="px-2 py-1">
                    <input
                      type="number"
                      step="0.1"
                      className="w-24 rounded-lg border border-slate-300 dark:border-white/20 bg-slate-100 dark:bg-black/30 px-2 py-1"
                      value={row.gpa}
                      onChange={(e) => updateScaleRow(idx, "gpa", e.target.value)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass space-y-4 p-5 border border-sky-500/10">
        <div className="flex items-center justify-between">
           <div>
             <h2 className="text-lg font-semibold">Portal Access Keys</h2>
             <p className="text-[11px] text-white/40 mt-0.5">Changes apply immediately — no need to save to test in sidebar</p>
           </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
           <div>
              <label className="mb-1.5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                Parent Portal Key
                {settings.parent_portal_key && (
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full font-bold">ACTIVE</span>
                )}
              </label>
              <input
                className="w-full rounded-xl border border-slate-300 dark:border-emerald-500/20 bg-white/80 dark:bg-black/40 px-3 py-3 text-sm font-mono text-white outline-none focus:border-emerald-500/60 transition-all"
                value={settings.parent_portal_key || ""}
                onChange={(e) => {
                  const val = e.target.value;
                  setSettings({ ...settings, parent_portal_key: val });
                  // Write immediately so sidebar picks it up without saving
                  localStorage.setItem("gf_parent_key", val);
                }}
                placeholder="e.g. PARENT-2026"
              />
           </div>
           <div>
              <label className="mb-1.5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-sky-400">
                Student Portal Key
                {settings.student_portal_key && (
                  <span className="text-[9px] bg-sky-500/20 text-sky-400 px-1.5 py-0.5 rounded-full font-bold">ACTIVE</span>
                )}
              </label>
              <input
                className="w-full rounded-xl border border-slate-300 dark:border-sky-500/20 bg-white/80 dark:bg-black/40 px-3 py-3 text-sm font-mono text-white outline-none focus:border-sky-500/60 transition-all"
                value={settings.student_portal_key || ""}
                onChange={(e) => {
                  const val = e.target.value;
                  setSettings({ ...settings, student_portal_key: val });
                  // Write immediately so sidebar picks it up without saving
                  localStorage.setItem("gf_student_key", val);
                }}
                placeholder="e.g. STUDENT-2026"
              />
           </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass space-y-4 p-5">
        <div>
          <h2 className="text-lg font-semibold">Parent link</h2>
          <p className="text-xs text-slate-800 dark:text-white/50 mt-1">
            Select a registered parent account and link them to a student. Parents register via the login page.
          </p>
        </div>

        {parents.length === 0 ? (
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-400">
            ⚠ No parent accounts found. Parents must first register via the login page (New Link), then share their ID with you.
          </div>
        ) : (
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Parent Account</label>
              <select
                className="rounded-xl border border-emerald-500/20 bg-black/40 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500/50 transition-all min-w-[200px]"
                value={parentUserId}
                onChange={(e) => setParentUserId(e.target.value)}
              >
                {parents.map((p) => (
                  <option key={p.id} value={p.security_key}>
                    {p.name} — KEY: {p.security_key} ({p.email})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-sky-400">Link to Student</label>
              <select
                className="rounded-xl border border-sky-500/20 bg-black/40 px-3 py-2.5 text-sm text-white outline-none focus:border-sky-500/50 transition-all min-w-[160px]"
                value={linkStudentId}
                onChange={(e) => setLinkStudentId(e.target.value)}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={linkParent}
              disabled={!parentUserId || !linkStudentId}
              className="rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Link parent
            </button>
          </div>
        )}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass space-y-4 p-5">
        <div>
          <h2 className="text-lg font-semibold">Student Account Link</h2>
          <p className="text-xs text-slate-800 dark:text-white/50 mt-1">
            Link a registered student user account to their grade record.
          </p>
        </div>

        {studentUsers.length === 0 ? (
          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4 text-sm text-violet-400">
            ⚠ No student accounts found. Students must register via the login page first.
          </div>
        ) : (
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-violet-400">Student User Account</label>
              <select
                className="rounded-xl border border-violet-500/20 bg-black/40 px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500/50 transition-all min-w-[200px]"
                value={studentUserId}
                onChange={(e) => setStudentUserId(e.target.value)}
              >
                {studentUsers.map((u) => (
                  <option key={u.id} value={u.security_key}>
                    {u.name} — KEY: {u.security_key} ({u.email})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-sky-400">Link to Record</label>
              <select
                className="rounded-xl border border-sky-500/20 bg-black/40 px-3 py-2.5 text-sm text-white outline-none focus:border-sky-500/50 transition-all min-w-[160px]"
                value={linkStudentRecordId || (students.length ? students[0].id : "")}
                onChange={(e) => setLinkStudentRecordId(e.target.value)}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={linkStudentUser}
              disabled={!studentUserId || !students.length}
              className="rounded-xl bg-gradient-to-r from-violet-500 to-purple-500 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Link account
            </button>
          </div>
        )}
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass space-y-4 p-5">
        <h2 className="text-lg font-semibold">Data</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportJson}
            className="rounded-xl border border-slate-200 dark:border-white/20 px-4 py-2 text-sm hover:bg-white dark:bg-white/10"
          >
            Export JSON
          </button>
          <label className="rounded-xl border border-slate-200 dark:border-white/20 px-4 py-2 text-sm hover:bg-white dark:bg-white/10">
            Import JSON
            <input type="file" accept="application/json" className="hidden" onChange={(e) => importJson(e.target.files?.[0])} />
          </label>
        </div>
      </motion.div>
    </div>
  );
}
