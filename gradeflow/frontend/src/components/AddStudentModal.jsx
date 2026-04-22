import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { api } from "../api/client.js";
import { gradeFromMarks } from "../utils/grade.js";
import { PlusCircle, List, UserPlus, Users } from "lucide-react";

export function AddStudentModal({ open, onClose, classes, onDone }) {
  // Class state
  const [isNewClass, setIsNewClass] = useState(false);
  const [classId, setClassId] = useState("");
  const [className, setClassName] = useState("");
  
  // Student state
  const [isNewStudent, setIsNewStudent] = useState(true);
  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [allStudents, setAllStudents] = useState([]);

  // Grade state
  const [subject, setSubject] = useState("");
  const [marks, setMarks] = useState("");
  const [total, setTotal] = useState("100");
  
  // Meta state
  const [settings, setSettings] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    (async () => {
      try {
        const [{ data: sData }, { data: stData }] = await Promise.all([
          api.get("/settings"),
          api.get("/students")
        ]);
        setSettings(sData);
        setAllStudents(stData || []);
      } catch (err) {
        console.error("Failed to load modal config:", err);
      }
    })();
  }, [open]);

  useEffect(() => {
    if (open) {
      if (!classes || classes.length === 0) {
        setIsNewClass(true);
      } else if (!classId) {
        setIsNewClass(false);
        setClassId(String(classes[0].id));
      }
    }
  }, [open, classes, classId]);

  const filteredStudents = useMemo(() => {
    if (isNewClass || !classId) return [];
    return allStudents.filter(s => String(s.class_id) === String(classId) && !s.is_hidden);
  }, [allStudents, classId, isNewClass]);

  useEffect(() => {
     if (!open) return;
     if (!isNewClass && filteredStudents.length > 0 && !studentId) {
        setStudentId(String(filteredStudents[0].id));
     } else if (!isNewClass && filteredStudents.length === 0) {
        setIsNewStudent(true);
     }
  }, [filteredStudents, isNewClass, open, studentId]);

  const preview = useMemo(() => {
    const m = parseFloat(marks);
    const t = parseFloat(total) || 100;
    if (Number.isNaN(m)) return null;
    return gradeFromMarks(m, t, settings || {});
  }, [marks, total, settings]);

  const submit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || marks === "") {
      toast.error("Subject and Marks are required");
      return;
    }
    
    setSubmitting(true);
    try {
      let finalClassId = classId;
      
      // Handle class creation
      if (isNewClass) {
        if (!className.trim()) throw new Error("Class name is required");
        const { data: newClass } = await api.post("/classes", { name: className.trim() });
        finalClassId = newClass.id;
      } else if (!finalClassId) {
         throw new Error("Please select a class");
      }

      // Handle student creation
      let finalStudentId = studentId;
      if (isNewStudent || isNewClass || filteredStudents.length === 0) {
        if (!studentName.trim()) throw new Error("Student name is required");
        const { data: newStudent } = await api.post("/students", {
          name: studentName.trim(),
          class_id: Number(finalClassId),
        });
        finalStudentId = newStudent.id;
      } else if (!finalStudentId) {
         throw new Error("Please select a student");
      }

      // Create Grade Record
      await api.post("/grade-records", {
        student_id: Number(finalStudentId),
        subject: subject.trim(),
        marks: parseFloat(marks) || 0,
        total: parseFloat(total) || 100,
      });

      toast.success("Grade record successfully added!");
      setStudentName("");
      setSubject("");
      setMarks("");
      setClassName("");
      if (!isNewClass && filteredStudents.length > 0) setIsNewStudent(false);
      onDone?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || err.message || "Failed to add grade record");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            onSubmit={submit}
            className="glass w-full max-w-lg space-y-6 p-7 border border-slate-200 dark:border-white/10 shadow-2xl relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent-emerald/20 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />
            
            <div className="flex items-center justify-between relative z-10 border-b border-slate-200 dark:border-white/5 pb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                 <div className="p-2 bg-white/80 dark:bg-white/5 rounded-lg text-accent-emerald">
                    <UserPlus className="h-5 w-5" />
                 </div>
                 Add Grade Record
              </h2>
              <button type="button" className="p-2 rounded-full text-slate-800 dark:text-white/50 hover:bg-white border-slate-100 dark:bg-white/10 hover:text-slate-800 dark:text-white transition" onClick={onClose}>
                ✕
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 relative z-10">
              
              {/* Class Selection Field */}
              <div className="sm:col-span-2">
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide">Class/Cohort</label>
                  {classes && classes.length > 0 && (
                    <button 
                       type="button" 
                       onClick={() => setIsNewClass(!isNewClass)} 
                       className="text-[10px] flex items-center gap-1 px-2 py-1 bg-white/80 dark:bg-white/10 rounded-md text-accent-teal hover:bg-white border-slate-100 transition"
                    >
                      {isNewClass ? <><List className="h-3 w-3"/> Select Existing</> : <><PlusCircle className="h-3 w-3" /> Create New Class</>}
                    </button>
                  )}
                </div>
                {isNewClass || !classes || classes.length === 0 ? (
                  <input
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 focus:bg-white/80 focus:dark:bg-white/10 focus:border-accent-teal px-4 py-3 text-sm transition-all outline-none"
                    placeholder="e.g., AP Computer Science"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    required
                  />
                ) : (
                  <select
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 focus:bg-white/80 focus:dark:bg-white/10 focus:border-accent-teal px-4 py-3 text-sm transition-all outline-none"
                    value={classId}
                    onChange={(e) => { setClassId(e.target.value); setIsNewStudent(false); }}
                    required
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.section ? `· ${c.section}` : ""}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Student Selection Field */}
              <div className="sm:col-span-2">
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide">Student Profile</label>
                  {!isNewClass && filteredStudents.length > 0 && (
                    <button 
                       type="button" 
                       onClick={() => setIsNewStudent(!isNewStudent)} 
                       className="text-[10px] flex items-center gap-1 px-2 py-1 bg-white/80 dark:bg-white/10 rounded-md text-emerald-400 hover:bg-white border-slate-100 transition"
                    >
                      {isNewStudent ? <><Users className="h-3 w-3"/> Existing Directory</> : <><PlusCircle className="h-3 w-3" /> New Student</>}
                    </button>
                  )}
                </div>
                {isNewStudent || isNewClass || filteredStudents.length === 0 ? (
                  <input
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 focus:bg-white/80 focus:dark:bg-white/10 focus:border-accent-emerald px-4 py-3 text-sm transition-all outline-none"
                    placeholder="Student Full Name"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    required
                  />
                ) : (
                  <select
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 focus:bg-white/80 focus:dark:bg-white/10 focus:border-accent-emerald px-4 py-3 text-sm transition-all outline-none"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    required
                  >
                    <option value="">Select a student...</option>
                    {filteredStudents.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Details Fields */}
              <div className="sm:col-span-2 mt-2 pt-4 border-t border-slate-200 dark:border-white/5">
                <label className="mb-1.5 block text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide">Subject / Assessment</label>
                <input
                  className="w-full rounded-xl border border-slate-200 dark:border-white/30 bg-slate-50 dark:bg-white/5 focus:bg-white/80 px-4 py-3 text-sm transition-all outline-none"
                  placeholder="e.g., Final Exam, Homework 1"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide">Marks Obtained</label>
                <input
                  type="number"
                  step="0.1"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/30 bg-slate-50 dark:bg-white/5 focus:bg-white/80 px-4 py-3 text-sm transition-all outline-none"
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  placeholder="0.0"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide">Total Possible</label>
                <input
                  type="number"
                  step="0.1"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/30 bg-slate-50 dark:bg-white/5 focus:bg-white/80 px-4 py-3 text-sm transition-all outline-none"
                  value={total}
                  onChange={(e) => setTotal(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Live Grade Preview */}
            <AnimatePresence>
              {preview && (
                <motion.div 
                   initial={{ opacity: 0, height: 0 }}
                   animate={{ opacity: 1, height: 'auto' }}
                   exit={{ opacity: 0, height: 0 }}
                   className="rounded-xl border border-slate-200 dark:border-white/10 bg-gradient-to-r from-black/40 to-black/20 p-4 text-sm mt-4 shadow-inner"
                >
                  <div className="text-slate-800 dark:text-white/40 text-xs font-semibold uppercase tracking-wider mb-2">Live AI Prediction</div>
                  <div className="grid grid-cols-4 gap-2 text-slate-800 dark:text-white">
                    <div className="flex flex-col"><span className="text-slate-800 dark:text-white/50 text-xs">GPA</span><span className="font-mono text-lg text-emerald-400">{preview.gpa}</span></div>
                    <div className="flex flex-col"><span className="text-slate-800 dark:text-white/50 text-xs">Grade</span><span className="font-mono text-lg text-accent-teal">{preview.letter}</span></div>
                    <div className="flex flex-col"><span className="text-slate-800 dark:text-white/50 text-xs">Status</span><span className={`font-medium text-base ${preview.status === 'Pass' ? 'text-emerald-400' : 'text-amber-500'}`}>{preview.status}</span></div>
                    <div className="flex flex-col"><span className="text-slate-800 dark:text-white/50 text-xs">Score</span><span className="font-mono text-lg text-slate-800 dark:text-white/80">{preview.pct}%</span></div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={submitting}
              type="submit"
              className="ripple w-full rounded-xl bg-gradient-to-r from-accent-emerald to-accent-teal py-3.5 text-sm font-bold tracking-wide text-slate-800 dark:text-white disabled:opacity-60 shadow-glow mt-4 border border-slate-200 dark:border-white/10"
            >
              {submitting ? "Processing Transaction..." : "Save Grade Record"}
            </motion.button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
