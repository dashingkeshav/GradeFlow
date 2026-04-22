import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ClipboardList, Plus, Clock, CheckCircle2, 
  MoreVertical, Calendar as CalIcon, Filter, LayoutGrid, FileText
} from "lucide-react";

// Mock Assignment Database
const INITIAL_ASSIGNMENTS = [
  { id: 1, title: "Quantum Physics Lab Report", subject: "Physics", due: "2026-04-22", points: 100, status: "needs_grading", priority: "high" },
  { id: 2, title: "Calculus III Midterm", subject: "Mathematics", due: "2026-04-25", points: 200, status: "published", priority: "high" },
  { id: 3, title: "Literary Analysis: 1984", subject: "English", due: "2026-04-18", points: 50, status: "grading", priority: "medium" },
  { id: 4, title: "Cellular Biology Quiz", subject: "Biology", due: "2026-04-10", points: 25, status: "archived", priority: "low" },
  { id: 5, title: "World War II Essay Outline", subject: "History", due: "2026-04-28", points: 30, status: "published", priority: "medium" },
];

const COLUMNS = [
  { id: "published", title: "Active / Published", color: "border-sky-500", bg: "bg-sky-500/10", text: "text-sky-500" },
  { id: "needs_grading", title: "Submitted", color: "border-amber-500", bg: "bg-amber-500/10", text: "text-amber-400" },
  { id: "grading", title: "In Review", color: "border-emerald-500", bg: "bg-emerald-500/10", text: "text-emerald-400" },
  { id: "archived", title: "Completed / Archived", color: "border-slate-300 dark:border-white/20", bg: "bg-white/80 dark:bg-white/5", text: "text-slate-800 dark:text-white/40" },
];

export default function Assignments() {
  const [tasks, setTasks] = useState(INITIAL_ASSIGNMENTS);
  const [modalOpen, setModalOpen] = useState(false);
  
  // New Task Form
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [points, setPoints] = useState("");
  const [due, setDue] = useState("");
  
  const moveTask = (id, newStatus) => {
     setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
  };

  const addTask = (e) => {
     e.preventDefault();
     if (!title.trim() || !subject.trim()) return;
     
     setTasks(prev => [...prev, {
        id: Date.now(),
        title: title.trim(),
        subject: subject.trim(),
        due: due || new Date().toISOString().split('T')[0],
        points: parseInt(points) || 100,
        status: "published",
        priority: "medium"
     }]);
     
     setTitle(""); setSubject(""); setPoints(""); setDue("");
     setModalOpen(false);
  };

  const deleteTask = (id) => {
     setTasks(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="flex flex-col h-full overflow-hidden space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 relative z-10">
         <div>
            <h1 className="text-3xl font-bold flex items-center gap-3 text-slate-800 dark:text-white">
               <ClipboardList className="h-8 w-8 text-sky-500" />
               Assignment Board
            </h1>
            <p className="text-sm text-slate-800 dark:text-white/60 mt-1">Kanban-style workflow for tracking curriculum distribution and grading.</p>
         </div>
         
         <div className="flex items-center gap-3">
            <button className="p-2.5 rounded-xl bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-white hover:border-slate-200 text-slate-800 dark:text-white/70 transition">
               <Filter className="h-5 w-5" />
            </button>
            <motion.button
               whileTap={{ scale: 0.95 }}
               onClick={() => setModalOpen(true)}
               className="ripple inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow"
            >
               <Plus className="h-4 w-4" />
               Create Assignment
            </motion.button>
         </div>
      </div>

      {/* Kanban Board Container */}
      <div className="flex-1 flex gap-6 overflow-x-auto pb-4 custom-scrollbar">
         {COLUMNS.map(col => {
            const columnTasks = tasks.filter(t => t.status === col.id);
            
            return (
               <div key={col.id} className="flex flex-col w-80 shrink-0 bg-slate-50 dark:bg-black/20 rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden">
                  <div className={`p-4 border-b border-slate-200 dark:border-white/5 ${col.bg} flex items-center justify-between`}>
                     <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full border border-current ${col.text}`} />
                        <h3 className={`font-bold tracking-wide ${col.text}`}>{col.title}</h3>
                     </div>
                     <span className="text-xs font-mono bg-slate-200 dark:bg-black/40 text-slate-800 dark:text-white/70 px-2 py-0.5 rounded-full border border-slate-200 dark:border-white/10">
                        {columnTasks.length}
                     </span>
                  </div>

                  <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                     <AnimatePresence>
                        {columnTasks.map(task => (
                           <motion.div 
                              layout
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                              key={task.id}
                              className="glass border border-slate-200 dark:border-white/10 rounded-xl p-4 cursor-pointer hover:border-sky-500/50 hover:shadow-[0_0_15px_rgba(99,102,241,0.1)] transition group relative"
                           >
                              <div className="flex justify-between items-start mb-2">
                                 <span className="text-[10px] font-bold uppercase tracking-widest text-sky-700 dark:text-sky-300 bg-sky-100 dark:bg-sky-500/10 px-2 py-0.5 rounded border border-sky-200 dark:border-sky-500/20">
                                    {task.subject}
                                 </span>
                                 <button onClick={() => deleteTask(task.id)} className="opacity-0 group-hover:opacity-100 p-1 text-amber-500 hover:bg-amber-100 dark:hover:bg-amber-500/20 rounded transition">
                                    <MoreVertical className="h-4 w-4" />
                                 </button>
                              </div>
                              
                              <h4 className="font-bold text-slate-800 dark:text-white/90 text-sm mb-3 leading-snug pr-4">{task.title}</h4>
                              
                              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-white/50 border-t border-slate-200 dark:border-white/5 pt-3">
                                 <div className="flex items-center gap-1.5">
                                    <CalIcon className="h-3 w-3" />
                                    <span>{task.due}</span>
                                 </div>
                                 <div className="flex items-center gap-1.5 font-mono font-medium text-slate-600 dark:text-white/70">
                                    <FileText className="h-3 w-3" />
                                    {task.points} pts
                                 </div>
                              </div>

                              {/* Task Action Bar (appears on hover) */}
                              <div className="absolute inset-0 bg-white/90 dark:bg-black/80 backdrop-blur-sm rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-center items-center gap-2 p-4 border border-sky-300 dark:border-sky-500/50">
                                 <p className="text-xs text-slate-700 dark:text-white/70 font-semibold mb-2">Move to:</p>
                                 <div className="flex flex-wrap justify-center gap-2">
                                    {COLUMNS.filter(c => c.id !== col.id).map(c => (
                                       <button 
                                          key={c.id} 
                                          onClick={() => moveTask(task.id, c.id)}
                                          className={`text-[10px] px-2 py-1 rounded border ${c.text.replace('text', 'border')} ${c.text} hover:bg-white dark:hover:bg-white/10 transition font-bold uppercase`}
                                       >
                                          {c.title.split(' ')[0]}
                                       </button>
                                    ))}
                                 </div>
                              </div>
                           </motion.div>
                        ))}
                     </AnimatePresence>
                     
                     {columnTasks.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-xl text-slate-800 dark:text-white/20">
                           <LayoutGrid className="h-8 w-8 mb-2" />
                           <p className="text-xs text-center font-medium">Empty state</p>
                        </div>
                     )}
                  </div>
               </div>
            )
         })}
      </div>

      {/* New Assignment Modal */}
      <AnimatePresence>
         {modalOpen && (
            <motion.div
               className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            >
               <motion.form
                  initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  onSubmit={addTask} className="glass w-full max-w-md space-y-6 p-7 border border-slate-200 dark:border-white/10 shadow-2xl rounded-2xl relative"
                  onClick={(e) => e.stopPropagation()}
               >
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-4">
                     <h2 className="text-xl font-bold flex items-center gap-2 text-slate-800 dark:text-white">
                        <ClipboardList className="h-5 w-5 text-sky-500" />
                        Create Assignment
                     </h2>
                     <button type="button" className="text-slate-800 dark:text-white/50 hover:text-slate-800 dark:text-white" onClick={() => setModalOpen(false)}>✕</button>
                  </div>
                  
                  <div className="space-y-4">
                     <div>
                        <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Assignment Title *</label>
                        <input className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-sky-500 px-4 py-3 text-sm outline-none text-slate-800 dark:text-white transition placeholder:text-slate-800 dark:text-white/30" placeholder="e.g. Chapter 4 Essay" value={title} onChange={(e) => setTitle(e.target.value)} required />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Subject *</label>
                           <input className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-sky-500 px-4 py-3 text-sm outline-none text-slate-800 dark:text-white transition placeholder:text-slate-800 dark:text-white/30" placeholder="e.g. History" value={subject} onChange={(e) => setSubject(e.target.value)} required />
                        </div>
                        <div>
                           <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Total Points</label>
                           <input type="number" className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-sky-500 px-4 py-3 text-sm outline-none text-slate-800 dark:text-white transition placeholder:text-slate-800 dark:text-white/30" placeholder="100" value={points} onChange={(e) => setPoints(e.target.value)} />
                        </div>
                     </div>
                     <div>
                        <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Due Date</label>
                        <input type="date" className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-sky-500 px-4 py-3 text-sm outline-none text-slate-800 dark:text-white transition [color-scheme:dark]" value={due} onChange={(e) => setDue(e.target.value)} />
                     </div>
                  </div>

                  <motion.button whileTap={{ scale: 0.97 }} type="submit" className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 py-3.5 text-sm font-bold text-white shadow-glow transition hover:from-sky-500 hover:to-teal-500">
                     Publish to Board
                  </motion.button>
               </motion.form>
            </motion.div>
         )}
      </AnimatePresence>
    </div>
  );
}
