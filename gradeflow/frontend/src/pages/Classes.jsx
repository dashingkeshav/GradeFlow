import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { 
  BookOpen, Users, TrendingUp, Presentation, 
  MoreVertical, Plus, Award, Activity, Search, X
} from "lucide-react";
import { api } from "../api/client.js";

function AddClassModal({ open, onClose, onSave }) {
  const [name, setName] = useState("");
  const [section, setSection] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
     if (open) {
        setName("");
        setSection("");
     }
  }, [open]);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
       toast.error("Please provide a class name.");
       return;
    }
    setSubmitting(true);
    try {
      await api.post("/classes", {
        name: name.trim(),
        section: section.trim()
      });
      toast.success("Cohort established!");
      onSave();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create class");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
            onSubmit={submit} className="glass w-full max-w-sm space-y-6 p-7 border border-slate-200 dark:border-white/10 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-4">
              <h2 className="text-xl font-bold flex items-center gap-2 text-slate-800 dark:text-white">
                 <Presentation className="h-5 w-5 text-sky-500" />
                 New Cohort
              </h2>
              <button type="button" className="text-slate-800 dark:text-white/50 hover:text-slate-800 dark:text-white" onClick={onClose}><X className="h-5 w-5" /></button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Class Name *</label>
                 <input className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-sky-500 px-4 py-3 text-sm outline-none text-slate-800 dark:text-white transition placeholder:text-slate-800 dark:text-white/30" placeholder="e.g. AP Physics" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Section / Room</label>
                 <input className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-sky-500 px-4 py-3 text-sm outline-none text-slate-800 dark:text-white transition placeholder:text-slate-800 dark:text-white/30" placeholder="e.g. Lab B or 101" value={section} onChange={(e) => setSection(e.target.value)} />
              </div>
            </div>

            <motion.button whileTap={{ scale: 0.97 }} disabled={submitting} type="submit" className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-500 hover:to-teal-500 py-3.5 text-sm font-bold text-white shadow-glow transition">
              {submitting ? "Initializing..." : "Establish Cohort"}
            </motion.button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [clRes, stRes, recRes] = await Promise.all([
        api.get("/classes"),
        api.get("/students"),
        api.get("/grade-records")
      ]);
      setClasses(clRes.data || []);
      setStudents(stRes.data || []);
      setRecords(recRes.data || []);
    } catch (err) {
      toast.error("Failed to load classes data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const enrichedClasses = useMemo(() => {
      return classes.map(c => {
         const cohortStudents = students.filter(s => String(s.class_id) === String(c.id));
         const cohortIds = cohortStudents.map(s => s.id);
         const cohortRecords = records.filter(r => cohortIds.includes(parseInt(r.student_id)));
         
         let totalGpa = 0;
         let totalPct = 0;
         let passed = 0;
         
         if (cohortRecords.length > 0) {
             cohortRecords.forEach(r => {
                 totalGpa += (parseFloat(r.gpa) || 0);
                 const m = parseFloat(r.marks) || 0;
                 const t = parseFloat(r.total) || 100;
                 totalPct += (m / t) * 100;
                 if (r.status === 'Pass') passed++;
             });
         }
         
         const avgGpa = cohortRecords.length > 0 ? (totalGpa / cohortRecords.length) : 0;
         const avgPct = cohortRecords.length > 0 ? (totalPct / cohortRecords.length) : 0;
         const passRate = cohortRecords.length > 0 ? ((passed / cohortRecords.length) * 100) : 0;
         
         return {
             ...c,
             studentCount: cohortStudents.length,
             avgGpa: avgGpa.toFixed(2),
             avgPct: avgPct.toFixed(1),
             passRate: passRate.toFixed(0),
             recordsCount: cohortRecords.length
         }
      });
  }, [classes, students, records]);

  const filteredClasses = enrichedClasses.filter(c => 
     c.name.toLowerCase().includes(search.toLowerCase()) || 
     (c.section || "").toLowerCase().includes(search.toLowerCase())
  );

  const containerVars = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVars = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center w-full">
         <div className="flex flex-col items-center gap-4">
            <Presentation className="h-10 w-10 text-sky-500 animate-pulse" />
            <span className="text-sm font-mono text-slate-800 dark:text-white/50 tracking-widest uppercase">Loading Cohorts...</span>
         </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 relative z-10">
         <div>
            <h1 className="text-3xl font-bold flex items-center gap-3 text-slate-800 dark:text-white">
               <BookOpen className="h-8 w-8 text-sky-500" />
               Active Cohorts
            </h1>
            <p className="text-sm text-slate-800 dark:text-white/60 mt-1">Manage class groupings, analyze cohort performance, and oversee sections.</p>
         </div>
         
         <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setModalOpen(true)}
            className="ripple inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow"
         >
            <Plus className="h-4 w-4" />
            New Cohort
         </motion.button>
      </div>

      {/* Navigation / Filter Bar */}
      <div className="glass p-2 rounded-2xl border border-slate-200 dark:border-white/5 flex items-center shrink-0">
         <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-800 dark:text-white/40" />
            <input 
               placeholder="Search by cohort name or section..."                className="w-full bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm outline-none focus:bg-white transition text-slate-800 dark:text-white"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
            />
         </div>
      </div>

      {/* Roster Grid */}
      <div className="flex-1 overflow-y-auto pr-2 pb-10 custom-scrollbar">
         {filteredClasses.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl bg-white/[0.02]">
               <Presentation className="h-12 w-12 text-slate-800 dark:text-white/20 mb-4" />
               <h3 className="text-xl font-bold text-slate-800 dark:text-white/80">No cohorts found</h3>
               <p className="text-sm text-slate-800 dark:text-white/40 mt-1 mb-4">You don't have any classes matching that description.</p>
                <button onClick={() => setModalOpen(true)} className="px-4 py-2 bg-white/80 dark:bg-white/5 hover:bg-white rounded-lg text-sm text-slate-800 dark:text-white transition border border-slate-200 dark:border-white/10">Create One Now</button>
            </div>
         ) : (
            <motion.div 
               variants={containerVars} initial="hidden" animate="show"
               className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
            >
               {filteredClasses.map(c => (
                  <motion.div variants={itemVars} key={c.id}>
                     <div className="glass p-6 rounded-3xl border border-slate-200 dark:border-white/5 hover:border-sky-500/40 hover:shadow-[0_0_30px_rgba(99,102,241,0.1)] transition-all duration-500 group relative overflow-hidden bg-gradient-to-b from-white/[0.02] to-transparent h-full flex flex-col justify-between">
                        
                        {/* Glow Blob */}
                        <div className="absolute -top-24 -right-24 w-48 h-48 bg-sky-500/20 rounded-full blur-[40px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                        
                        <div>
                           <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-3">
                                 <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-sky-500/20 to-teal-500/20 border border-sky-500/30 flex items-center justify-center text-indigo-300">
                                    <Presentation className="h-6 w-6" />
                                 </div>
                                 <div className="flex flex-col">
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-white/90 group-hover:text-slate-800 dark:text-white transition-colors">{c.name}</h3>
                                    {c.section && <span className="text-xs text-slate-800 dark:text-white/40 font-mono tracking-widest uppercase">SEC: {c.section}</span>}
                                 </div>
                              </div>
                              <button className="p-1.5 rounded-lg text-slate-800 dark:text-white/30 hover:bg-white border-slate-100 dark:bg-white/10 hover:text-slate-800 dark:text-white transition"><MoreVertical className="h-4 w-4" /></button>
                           </div>

                           <div className="flex items-center gap-6 mt-6">
                              <div>
                                 <span className="text-[10px] text-slate-800 dark:text-white/40 uppercase tracking-widest flex items-center gap-1 mb-1"><Users className="h-3 w-3"/> Students</span>
                                 <span className="text-2xl font-semibold text-slate-800 dark:text-white/90">{c.studentCount}</span>
                              </div>
                              <div className="w-px h-8 bg-white border-slate-100 dark:bg-white/10" />
                              <div>
                                 <span className="text-[10px] text-slate-800 dark:text-white/40 uppercase tracking-widest flex items-center gap-1 mb-1"><Award className="h-3 w-3"/> Avg GPA</span>
                                 <span className={`text-2xl font-semibold ${c.avgGpa >= 3.5 ? 'text-emerald-400' : c.avgGpa >= 2.0 ? 'text-amber-400' : 'text-amber-500'}`}>
                                    {c.avgGpa > 0 ? c.avgGpa : '-.--'}
                                 </span>
                              </div>
                           </div>
                        </div>

                        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-white/5 space-y-3">
                           <div className="flex justify-between items-center text-xs text-slate-800 dark:text-white/50">
                              <span className="flex items-center gap-1"><Activity className="h-3 w-3"/> Overall Performance</span>
                              <span className="font-mono">{c.avgPct}%</span>
                           </div>
                           <div className="h-1.5 w-full bg-slate-200 dark:bg-black/40 rounded-full overflow-hidden shadow-inner relative">
                              <motion.div 
                                 initial={{ width: 0 }}
                                 animate={{ width: `${c.avgPct}%` }}
                                 transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                                 className={`absolute top-0 left-0 bottom-0 rounded-full ${
                                    c.avgPct >= 80 ? 'bg-gradient-to-r from-emerald-600 to-emerald-400' : 
                                    c.avgPct >= 60 ? 'bg-gradient-to-r from-amber-600 to-amber-400' : 
                                    'bg-gradient-to-r from-amber-500 to-amber-500'
                                 }`}
                              />
                           </div>
                           <div className="flex justify-between items-center text-[10px] text-slate-800 dark:text-white/30 uppercase tracking-widest font-bold">
                              <span>Pass Rate: {c.passRate}%</span>
                              <span>{c.recordsCount} Total Records</span>
                           </div>
                        </div>

                     </div>
                  </motion.div>
               ))}
            </motion.div>
         )}
      </div>

      <AddClassModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={load} />
    </div>
  );
}
