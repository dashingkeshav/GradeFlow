import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { 
  Mail, Printer, Eye, EyeOff
} from "lucide-react";
import { api } from "../api/client.js";

export default function Reports() {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  // UI State
  const [activeTab, setActiveTab] = useState("report_cards");
  const [search, setSearch] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [showHidden, setShowHidden] = useState(false);

  // Email state
  const [emailTo, setEmailTo] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [clRes, stRes, recRes, setRes] = await Promise.all([
          api.get("/classes"),
          api.get("/students"),
          api.get("/grade-records"),
          api.get("/settings")
        ]);
        setClasses(clRes.data || []);
        setStudents(stRes.data || []);
        setRecords(recRes.data || []);
        setSettings(setRes.data || {});
        
        if (stRes.data?.length > 0) {
           setSelectedStudentId(stRes.data[0].id);
        }
      } catch (err) {
        toast.error("Failed to load reports data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredStudents = useMemo(() => {
     return students.filter(s => {
       const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
       const matchesHidden = showHidden ? true : !s.is_hidden;
       return matchesSearch && matchesHidden;
     });
  }, [students, search, showHidden]);

  const selectedStudent = students.find(s => s.id === selectedStudentId);
  
  const studentData = useMemo(() => {
      if (!selectedStudent) return { records: [], gpa: 0, percent: 0, highest: null };
      
      const stRecords = records.filter(r => r.student_id === selectedStudent.id);
      
      let totalGpa = 0;
      let totalMarks = 0;
      let totalMax = 0;
      let highestObj = null;
      
      stRecords.forEach(r => {
         totalGpa += (parseFloat(r.gpa) || 0);
         const m = parseFloat(r.marks) || 0;
         const t = parseFloat(r.total) || 100;
         totalMarks += m;
         totalMax += t;
         
         if (!highestObj || m > parseFloat(highestObj.marks)) {
             highestObj = r;
         }
      });
      
      const avgGpa = stRecords.length > 0 ? (totalGpa / stRecords.length).toFixed(2) : '0.00';
      const avgPct = totalMax > 0 ? ((totalMarks / totalMax) * 100).toFixed(1) : '0.0';
      
      const stClass = classes.find(c => c.id === selectedStudent.class_id);
      
      return {
         records: stRecords,
         gpa: avgGpa,
         percent: avgPct,
         highest: highestObj,
         className: stClass ? `${stClass.name} ${stClass.section ? `(${stClass.section})` : ''}` : "Unassigned"
      };
  }, [selectedStudent, records, classes]);


  const handleSendEmail = async (e) => {
     e.preventDefault();
     if (!emailTo.trim() || !selectedStudentId) {
        toast.error("Please provide a valid email address.");
        return;
     }

     setSendingEmail(true);
     try {
       await api.post(`/students/${selectedStudentId}/email-report`, { to: emailTo.trim() });
       toast.success("Report Card securely dispatched!");
       setEmailTo("");
     } catch (err) {
       toast.error(err.response?.data?.error || "SMTP Server not configured on backend. Ensure SMTP_HOST is set in .env");
     } finally {
       setSendingEmail(false);
     }
  };

  const handleDownloadCSV = () => {
     if (records.length === 0) {
        toast.error("No grade records to export.");
        return;
     }

     // Build CSV
     const headers = ["Record ID", "Student Name", "Class ID", "Subject", "Marks", "Total", "Grade", "GPA", "Status", "Date"];
     const rows = records.map(r => [
        r.id,
        r.student_name || "Unknown",
        r.class_id,
        `"${r.subject}"`,
        r.marks,
        r.total,
        r.grade,
        r.gpa,
        r.status,
        r.date
     ].join(","));
     
     const csvContent = [headers.join(","), ...rows].join("\n");
     const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
     const url = URL.createObjectURL(blob);
     
     const link = document.createElement("a");
     link.href = url;
     link.setAttribute("download", `gradeflow-export-${new Date().toISOString().split('T')[0]}.csv`);
     document.body.appendChild(link);
     link.click();
     document.body.removeChild(link);
     toast.success("Secure CSV export successful!");
  };


  if (loading) {
    return (
      <div className="flex h-full items-center justify-center w-full">
         <div className="flex flex-col items-center gap-4">
            <FileText className="h-10 w-10 text-sky-500 animate-pulse" />
            <span className="text-sm font-mono text-slate-800 dark:text-white/50 tracking-widest uppercase">Generating Document Matrix...</span>
         </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex flex-col h-full overflow-hidden">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 relative z-10">
         <div>
            <h1 className="text-3xl font-bold flex items-center gap-3 text-slate-800 dark:text-white">
               <FileText className="h-8 w-8 text-sky-500" />
               Reports & Archives
            </h1>
            <p className="text-sm text-slate-800 dark:text-white/60 mt-1">Generate official report cards and securely export gradebook topologies.</p>
         </div>

         {/* Tab Navigation */}
         <div className="flex items-center gap-2 bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-1 shrink-0">
            <button 
               onClick={() => setActiveTab('report_cards')} 
               className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'report_cards' ? 'bg-sky-500 text-slate-800 dark:text-white shadow-glow' : 'text-slate-800 dark:text-white/50 hover:text-slate-800 dark:text-white'}`}
            >
               Report Cards
            </button>
            <button 
               onClick={() => setActiveTab('export')} 
               className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'export' ? 'bg-sky-500 text-slate-800 dark:text-white shadow-glow' : 'text-slate-800 dark:text-white/50 hover:text-slate-800 dark:text-white'}`}
            >
               Data Exports
            </button>
         </div>
      </div>

      <AnimatePresence mode="wait">
         {activeTab === 'export' ? (
            <motion.div 
               key="export"
               initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
               className="flex-1 glass rounded-2xl border border-slate-200 dark:border-white/5 p-8 flex flex-col items-center justify-center text-center bg-gradient-to-br from-white/[0.02] to-transparent"
            >
               <FileSpreadsheet className="h-20 w-20 text-sky-500/50 mb-6" />
               <h2 className="text-2xl font-bold text-slate-800 dark:text-white tracking-wide">Global Topology Export</h2>
               <p className="text-slate-800 dark:text-white/50 max-w-md mt-2 mb-8">
                  Download a complete, unadulterated snapshot of the entire GradeFlow database. This includes all active records, historical grades, and class associations formatted securely into a structured CSV file.
               </p>
               
               <div className="grid grid-cols-3 gap-8 mb-10 w-full max-w-md">
                   <div className="flex flex-col gap-1 items-center bg-slate-50 dark:bg-black/20 p-4 rounded-xl border border-slate-200 dark:border-white/5">
                      <span className="text-sky-500 text-2xl font-bold font-mono">{students.filter(s => !s.is_hidden).length}</span>
                      <span className="text-xs text-slate-800 dark:text-white/40 uppercase tracking-widest">Active</span>
                   </div>
                   <div className="flex flex-col gap-1 items-center bg-slate-50 dark:bg-black/20 p-4 rounded-xl border border-slate-200 dark:border-white/5">
                      <span className="text-teal-500 text-2xl font-bold font-mono">{records.length}</span>
                      <span className="text-xs text-slate-800 dark:text-white/40 uppercase tracking-widest">Records</span>
                   </div>
                   <div className="flex flex-col gap-1 items-center bg-slate-50 dark:bg-black/20 p-4 rounded-xl border border-slate-200 dark:border-white/5">
                      <span className="text-emerald-400 text-2xl font-bold font-mono">{students.filter(s => s.is_hidden).length}</span>
                      <span className="text-xs text-slate-800 dark:text-white/40 uppercase tracking-widest">Hidden</span>
                   </div>
               </div>

               <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleDownloadCSV}
                  className="ripple inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 px-8 py-4 text-sm font-bold text-white shadow-[0_0_30px_rgba(99,102,241,0.3)] transition hover:scale-105"
               >
                  <Download className="h-5 w-5" />
                  Initiate Secure CSV Export
               </motion.button>
            </motion.div>
         ) : (
            <motion.div 
               key="report"
               initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
               className="flex-1 flex flex-col xl:flex-row gap-6 h-full overflow-hidden"
            >
               {/* Left Sidebar - Student Selector */}
               <div className="w-full xl:w-80 glass rounded-2xl border border-slate-200 dark:border-white/5 flex flex-col overflow-hidden shrink-0">
                  <div className="p-4 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-black/20 space-y-2">
                     <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-800 dark:text-white/40" />
                        <input 
                           placeholder="Search student profiles..." 
                           className="w-full bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm outline-none focus:bg-white transition text-slate-800 dark:text-white"
                           value={search}
                           onChange={(e) => setSearch(e.target.value)}
                        />
                     </div>
                     <button 
                       onClick={() => setShowHidden(!showHidden)}
                       className={`w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all border ${showHidden ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' : 'bg-white/50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-800 dark:text-white/40'}`}
                     >
                        {showHidden ? <><Eye className="h-3 w-3"/> Show Hidden</> : <><EyeOff className="h-3 w-3"/> Hide Archived</>}
                     </button>
                  </div>
                  <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                     {filteredStudents.length === 0 ? (
                        <div className="p-4 text-center text-slate-800 dark:text-white/40 text-sm">No students found.</div>
                     ) : (
                        filteredStudents.map(st => (
                           <motion.div 
                              key={st.id}
                              onClick={() => setSelectedStudentId(st.id)}
                              className={`p-3 rounded-xl cursor-pointer flex items-center gap-3 transition-colors ${selectedStudentId === st.id ? 'bg-sky-500 text-slate-800 dark:text-white' : 'hover:bg-white/80 dark:bg-white/5 text-slate-800 dark:text-white/70'}`}
                           >
                              <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${st.is_hidden ? 'grayscale bg-slate-400' : (selectedStudentId === st.id ? 'bg-slate-50 dark:bg-black/20' : 'bg-white border-slate-100 dark:bg-white/10')}`}>
                                 {st.name.charAt(0)}
                              </div>
                              <span className={`font-semibold text-sm truncate ${st.is_hidden ? 'opacity-50 line-through' : ''}`}>{st.name}</span>
                           </motion.div>
                        ))
                     )}
                  </div>
               </div>

               {/* Right Panel - Report Preview & Action */}
               <div className="flex-1 flex flex-col min-h-0 bg-slate-50 dark:bg-black/20 rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden">
                  {selectedStudent ? (
                     <>
                        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-white/5 bg-gradient-to-r from-sky-500/10 to-transparent">
                           <h3 className="font-bold text-slate-800 dark:text-white tracking-wide flex items-center gap-2">
                              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                              Official Report Preview
                           </h3>
                           <button className="p-2 bg-white/80 dark:bg-white/5 hover:bg-white border border-slate-200 dark:border-white/10 rounded-lg text-slate-800 dark:text-white/60 hover:text-slate-800 dark:hover:text-white transition" title="Print format">
                              <Printer className="h-4 w-4" />
                           </button>
                        </div>

                        {/* Report Layout */}
                        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
                           <div className="bg-slate-50 rounded-lg shadow-xl text-slate-800 max-w-3xl mx-auto overflow-hidden">
                              {/* Report Header */}
                              <div className="bg-sky-500 text-white p-8">
                                 <h1 className="text-3xl font-black mb-1">{settings?.teacher_profile?.school || "Academic Excellence Academy"}</h1>
                                 <p className="text-indigo-200">Official Student Performance Record</p>
                              </div>
                              
                              {/* Report Body */}
                              <div className="p-8">
                                 <div className="flex flex-wrap justify-between gap-6 mb-8 border-b border-slate-200 pb-8">
                                    <div>
                                       <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Student</p>
                                       <h2 className="text-2xl font-bold">{selectedStudent.name}</h2>
                                    </div>
                                    <div>
                                       <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Cohort</p>
                                       <p className="text-lg font-semibold">{studentData.className}</p>
                                    </div>
                                    <div>
                                       <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Date Issued</p>
                                       <p className="text-lg font-semibold">{new Date().toLocaleDateString()}</p>
                                    </div>
                                 </div>

                                 <div className="grid grid-cols-2 gap-4 mb-8">
                                    <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                                       <p className="text-indigo-800/60 text-xs font-bold uppercase mb-1">Cumulative GPA</p>
                                       <p className="text-3xl font-black text-sky-500">{studentData.gpa}</p>
                                    </div>
                                    <div className="bg-slate-100 p-4 rounded-xl border border-slate-200">
                                       <p className="text-slate-500 text-xs font-bold uppercase mb-1">Overall Percentage</p>
                                       <p className="text-3xl font-black text-slate-700">{studentData.percent}%</p>
                                    </div>
                                 </div>

                                 <h3 className="font-bold text-slate-800 border-b-2 border-slate-800 inline-block pb-1 mb-4 uppercase tracking-wider text-sm">Academic Transcript</h3>
                                 
                                 {studentData.records.length === 0 ? (
                                    <p className="text-slate-400 italic py-4">No records available for this student.</p>
                                 ) : (
                                    <table className="w-full text-left text-sm mb-8">
                                       <thead>
                                          <tr className="bg-slate-100">
                                             <th className="p-3 font-semibold text-slate-600 rounded-tl-lg">Subject</th>
                                             <th className="p-3 font-semibold text-slate-600">Marks</th>
                                             <th className="p-3 font-semibold text-slate-600">Grade</th>
                                             <th className="p-3 font-semibold text-slate-600 rounded-tr-lg">Status</th>
                                          </tr>
                                       </thead>
                                       <tbody>
                                          {studentData.records.map((r, i) => (
                                             <tr key={i} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                                                <td className="p-3 font-medium">{r.subject}</td>
                                                <td className="p-3">{r.marks} / {r.total}</td>
                                                <td className="p-3 font-bold">{r.grade}</td>
                                                <td className="p-3"><span className={`px-2 py-1 rounded text-xs font-bold ${r.status === 'Pass' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{r.status}</span></td>
                                             </tr>
                                          ))}
                                       </tbody>
                                    </table>
                                 )}

                                 <div className="text-center mt-12 pt-8 border-t border-slate-200">
                                    <p className="text-slate-400 text-xs">Generated securely via the GradeFlow System</p>
                                 </div>
                              </div>
                           </div>
                        </div>

                        {/* Email Dispatcher */}
                        <div className="p-4 border-t border-slate-200 dark:border-white/5 bg-slate-200 dark:bg-black/40 flex items-center justify-between gap-4">
                           <div className="flex-1 max-w-md">
                              <form onSubmit={handleSendEmail} className="flex bg-white/80 dark:bg-white/5 rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 items-center justify-between pl-3 pr-1 py-1 focus-within:border-sky-500/50 focus-within:bg-sky-500/10 transition-colors duration-300 w-full">
                                 <Mail className="h-4 w-4 text-slate-800 dark:text-white/30 mr-2 shrink-0" />
                                 <input type="email" value={emailTo} onChange={e => setEmailTo(e.target.value)} placeholder="Parent's email address..." className="w-full bg-transparent text-sm outline-none text-slate-800 dark:text-white placeholder:text-slate-800 dark:text-white/30 font-medium py-1.5" required />
                                 <button type="submit" disabled={sendingEmail || !emailTo.trim()} className="bg-sky-500 disabled:opacity-50 hover:bg-sky-500 px-4 py-2 rounded-lg text-white shadow-glow transition shrink-0 font-bold text-xs flex items-center gap-2">
                                    {sendingEmail ? <span className="animate-pulse">Dispatching...</span> : <><Send className="h-3 w-3" /> Transmit</>}
                                 </button>
                              </form>
                           </div>
                        </div>
                     </>
                  ) : (
                     <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                        <User className="h-16 w-16 text-slate-800 dark:text-white/10 mb-4" />
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white/50">No Student Selected</h3>
                        <p className="text-sm text-slate-800 dark:text-white/30 mt-2 max-w-sm">Select a profile from the directory to generate and preview their official report card.</p>
                     </div>
                  )}
               </div>
            </motion.div>
         )}
      </AnimatePresence>
    </div>
  );
}
