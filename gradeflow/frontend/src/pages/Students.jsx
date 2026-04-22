import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { 
  Search, Users, UserPlus, Filter, MoreVertical, 
  TrendingUp, TrendingDown, BookOpen, GraduationCap,
  Eye, EyeOff, Trash2
} from "lucide-react";
import { api } from "../api/client.js";

// A dedicated lightweight modal for just creating a student profile without grade entries
function QuickAddStudentModal({ open, onClose, classes, onSave }) {
  const [name, setName] = useState("");
  const [classId, setClassId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && classes?.length > 0 && !classId) {
      setClassId(String(classes[0].id));
    }
  }, [open, classes, classId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !classId) {
       toast.error("Please provide both name and class.");
       return;
    }
    setSubmitting(true);
    try {
      await api.post("/students", {
        name: name.trim(),
        class_id: Number(classId)
      });
      toast.success("Student profile created!");
      setName("");
      onSave();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create student");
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
            onSubmit={submit}
            className="glass w-full max-w-sm space-y-6 p-7 border border-slate-200 dark:border-white/10 shadow-2xl relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                 <UserPlus className="h-5 w-5 text-accent-teal" />
                 New Student
              </h2>
              <button type="button" className="text-slate-800 dark:text-white/50 hover:text-slate-800 dark:text-white" onClick={onClose}>✕</button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Full Name</label>
                <input
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-accent-teal px-4 py-3 text-sm outline-none transition"
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Assign Class</label>
                {classes.length === 0 ? (
                   <div className="text-sm border border-amber-500/30 bg-amber-500/10 text-rose-300 p-3 rounded-lg">
                      No classes found. Please create a class first from the Gradebook.
                   </div>
                ) : (
                  <select
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-accent-teal px-4 py-3 text-sm outline-none transition"
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    required
                  >
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                )}
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={submitting || classes.length === 0}
              type="submit"
              className="ripple w-full rounded-xl bg-gradient-to-r from-accent-emerald to-accent-teal py-3.5 text-sm font-bold tracking-wide text-slate-800 dark:text-white disabled:opacity-60 shadow-glow"
            >
              {submitting ? "Creating..." : "Create Profile"}
            </motion.button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Students() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [showHidden, setShowHidden] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [stRes, clRes, recRes] = await Promise.all([
        api.get("/students"),
        api.get("/classes"),
        api.get("/grade-records")
      ]);
      setStudents(stRes.data || []);
      setClasses(clRes.data || []);
      setRecords(recRes.data || []);
    } catch (err) {
      toast.error("Failed to load student directory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Compute derived data (GPA, Class Names)
  const enrichedStudents = useMemo(() => {
    return students.map(st => {
      const stClass = classes.find(c => c.id === st.class_id);
      const stRecords = records.filter(r => r.student_id === st.id);
      
      let avgGpa = 0;
      let totalMarks = 0;
      let totalPossible = 0;
      
      if (stRecords.length > 0) {
         avgGpa = (stRecords.reduce((acc, r) => acc + (parseFloat(r.gpa) || 0), 0) / stRecords.length).toFixed(2);
         stRecords.forEach(r => {
             totalMarks += parseFloat(r.marks) || 0;
             totalPossible += parseFloat(r.total) || 100;
         });
      }
      
      const pct = totalPossible > 0 ? ((totalMarks / totalPossible) * 100).toFixed(1) : 0;
      
      return {
         ...st,
         className: stClass ? stClass.name : "Unassigned",
         recordCount: stRecords.length,
         avgGpa: parseFloat(avgGpa),
         pct: parseFloat(pct)
      };
    });
  }, [students, classes, records]);

  const filteredStudents = useMemo(() => {
    return enrichedStudents.filter(st => {
       const matchesSearch = st.name.toLowerCase().includes(search.toLowerCase());
       const matchesClass = classFilter === "all" || String(st.class_id) === String(classFilter);
       const matchesHidden = showHidden ? true : !st.is_hidden;
       return matchesSearch && matchesClass && matchesHidden;
    });
  }, [enrichedStudents, search, classFilter, showHidden]);

  const toggleVisibility = async (e, studentId) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await api.post(`/students/${studentId}/toggle-visibility`);
      toast.success("Student visibility updated");
      load();
    } catch (err) {
      toast.error("Failed to update visibility");
    }
  };

  const hideStudent = async (e, studentId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to hide this student? Their data will be preserved but they won't show in the active list.")) return;
    try {
      await api.delete(`/students/${studentId}`);
      toast.success("Student hidden");
      load();
    } catch (err) {
      toast.error("Failed to hide student");
    }
  };

  const hardDeleteStudent = async (e, studentId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm("PERMANENT DELETE: This will erase this student and ALL their grade records forever. This cannot be undone. Are you sure?")) return;
    try {
      await api.post(`/students/${studentId}/delete-permanent`);
      toast.success("Student permanently deleted");
      load();
    } catch (err) {
      toast.error("Failed to delete student");
    }
  };


  // Framer Motion Variants
  const containerVars = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const itemVars = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center w-full">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-6 flex flex-col h-full overflow-hidden">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
             <Users className="h-8 w-8 text-sky-500" />
             Student Directory
          </h1>
          <p className="text-sm text-slate-800 dark:text-white/60 mt-1">Manage profiles, track performance, and filter cohorts.</p>
        </div>
        
        <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setModalOpen(true)}
            className="ripple inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow"
        >
            <UserPlus className="h-4 w-4" />
            Add Profile
        </motion.button>
      </div>

      {/* Filters & Search */}
      <div className="glass p-2 rounded-2xl border border-slate-200 dark:border-white/5 flex flex-col md:flex-row items-center gap-2 relative z-10">
         <div className="relative w-full md:flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-800 dark:text-white/40" />
            <input 
               placeholder="Search by student name..." 
               className="w-full bg-slate-200 dark:bg-black/40 border border-slate-300 dark:border-white/20 rounded-xl py-2 pl-10 pr-4 text-sm outline-none focus:bg-white transition"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
            />
         </div>
         <div className="relative w-full md:w-64">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-800 dark:text-white/40" />
            <select 
               className="w-full bg-slate-200 dark:bg-black/40 border border-slate-300 dark:border-white/20 rounded-xl py-2 pl-10 pr-4 text-sm outline-none focus:bg-white transition appearance-none cursor-pointer text-slate-800 dark:text-white/80"
               value={classFilter}
               onChange={(e) => setClassFilter(e.target.value)}
            >
               <option value="all">All Classes & Cohorts</option>
               {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
         </div>
         <button
            onClick={() => setShowHidden(!showHidden)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
              showHidden 
              ? 'bg-amber-500/20 border-amber-500/40 text-amber-500' 
              : 'bg-slate-200 dark:bg-black/40 border-slate-300 dark:border-white/20 text-slate-800 dark:text-white/60'
            }`}
         >
            {showHidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {showHidden ? "Showing Hidden" : "Show Hidden"}
         </button>
      </div>

      {/* Student Grid */}
      <div className="flex-1 overflow-y-auto pr-2 pb-10 custom-scrollbar relative z-0">
         {filteredStudents.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl bg-white/[0.02]">
               <Users className="h-10 w-10 text-slate-800 dark:text-white/20 mb-3" />
               <h3 className="text-lg font-medium text-slate-800 dark:text-white/50">No students found</h3>
               <p className="text-sm text-slate-800 dark:text-white/30">Adjust your search or add a new student profile.</p>
            </div>
         ) : (
            <motion.div 
               variants={containerVars} initial="hidden" animate="show"
               className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
            >
               {filteredStudents.map(st => (
                  <motion.div variants={itemVars} key={st.id}>
                     <Link to={`/students/${st.id}`} className="block">
                        <div className="glass h-full p-5 rounded-2xl border border-slate-200 dark:border-white/5 hover:border-sky-500/40 hover:shadow-[0_0_20px_rgba(99,102,241,0.15)] transition-all duration-300 group relative overflow-hidden bg-gradient-to-b from-white/[0.03] to-transparent">
                           
                           {/* Hover Glow Effect */}
                           <div className="absolute -top-20 -right-20 w-40 h-40 bg-sky-500/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                           
                           <div className="flex items-start justify-between mb-4">
                              <div className={`h-12 w-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-inner transition-all ${st.is_hidden ? 'bg-slate-500 grayscale' : 'bg-gradient-to-br from-sky-500 to-teal-500'}`}>
                                 {st.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex gap-1">
                                {st.is_hidden ? (
                                  <button 
                                    onClick={(e) => toggleVisibility(e, st.id)}
                                    className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition"
                                    title="Unhide student"
                                  >
                                     <Eye className="h-4 w-4" />
                                  </button>
                                ) : (
                                  <button 
                                    onClick={(e) => hideStudent(e, st.id)}
                                    className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition"
                                    title="Hide student"
                                  >
                                     <EyeOff className="h-4 w-4" />
                                  </button>
                                )}
                                <button 
                                  onClick={(e) => hardDeleteStudent(e, st.id)}
                                  className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/25 transition"
                                  title="Permanently delete student"
                                >
                                   <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                           </div>

                           <h3 className={`text-lg font-bold truncate transition-all ${st.is_hidden ? 'text-slate-800 dark:text-white/40 line-through' : 'text-slate-800 dark:text-white/90'}`}>{st.name}</h3>
                           <p className="text-xs text-slate-800 dark:text-white/50 font-medium tracking-wide flex items-center gap-1.5 mt-1">
                              <BookOpen className="h-3 w-3" /> {st.className}
                           </p>

                           <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/5 grid grid-cols-2 gap-3">
                              <div className="flex flex-col">
                                 <span className="text-[10px] text-slate-800 dark:text-white/40 uppercase tracking-wider mb-1">Avg GPA</span>
                                 <span className={`font-mono text-lg flex items-center gap-1 ${st.avgGpa >= 3.5 ? 'text-emerald-400' : st.avgGpa >= 2.0 ? 'text-amber-400' : 'text-amber-500'}`}>
                                    {st.avgGpa > 0 ? st.avgGpa.toFixed(2) : '-.--'}
                                 </span>
                              </div>
                              <div className="flex flex-col items-end">
                                 <span className="text-[10px] text-slate-800 dark:text-white/40 uppercase tracking-wider mb-1">Records</span>
                                 <span className="font-medium text-slate-800 dark:text-white/70 flex items-center gap-1.5">
                                    <GraduationCap className="h-3 w-3" /> {st.recordCount}
                                 </span>
                              </div>
                           </div>

                           {/* Status bar indication at bottom */}
                           <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/80 dark:bg-white/5">
                              <div 
                                 className={`h-full ${st.pct >= 80 ? 'bg-emerald-500' : st.pct >= 60 ? 'bg-amber-500' : 'bg-amber-500'}`} 
                                 style={{ width: `${st.pct > 0 ? st.pct : 0}%` }}
                              />
                           </div>
                        </div>
                     </Link>
                  </motion.div>
               ))}
            </motion.div>
         )}
      </div>

      <QuickAddStudentModal 
         open={modalOpen} 
         onClose={() => setModalOpen(false)} 
         classes={classes}
         onSave={load}
      />
    </div>
  );
}
