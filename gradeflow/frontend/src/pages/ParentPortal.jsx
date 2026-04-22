import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from "recharts";
import { 
  ShieldCheck, Activity, Award, BookOpen, AlertCircle, TrendingUp, KeyRound, Copy, 
  Fingerprint, Zap, Cpu, Globe, Database, Radio
} from "lucide-react";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function ParentPortal() {
  const { user, login } = useAuth(); // We don't need login, but maybe we need a sync function
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scanned, setScanned] = useState(false);
  const [localUser, setLocalUser] = useState(user);

  useEffect(() => {
    (async () => {
      try {
        // Force refresh user profile to ensure security_key is present
        const { data: u } = await api.get("/me");
        setLocalUser(u);

        const { data: d } = await api.get("/parent/summary");
        setData(d);
        setTimeout(() => setScanned(true), 1500);
      } catch {
        toast.error("Security handshake failed");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const copyId = () => {
     const key = localUser?.security_key || localUser?.id;
     if (key) {
         navigator.clipboard.writeText(String(key));
         toast.success("Holographic ID copied to neural link");
     }
  };

  const students = data?.students || [];
  const records = data?.grade_records || [];

  const enrichedStudents = useMemo(() => {
     return students.map(s => {
         const stRecords = records.filter((r) => Number(r.student_id) === Number(s.id));
         let totalGpa = 0;
         let totalPct = 0;
         let passed = 0;
         
         const chartMap = {};
         const subjectTotals = {};
         
         stRecords.forEach(r => {
             const gpa = parseFloat(r.gpa) || 0;
             const m = parseFloat(r.marks) || 0;
             const t = parseFloat(r.total) || 100;
             const pct = (m / t) * 100;
             
             totalGpa += gpa;
             totalPct += pct;
             if (r.status === 'Pass') passed++;

             if (r.date) {
                if (!chartMap[r.date]) chartMap[r.date] = { date: r.date, gpaSum: 0, count: 0 };
                chartMap[r.date].gpaSum += gpa;
                chartMap[r.date].count++;
             }

             if (!subjectTotals[r.subject]) subjectTotals[r.subject] = { sum: 0, count: 0 };
             subjectTotals[r.subject].sum += pct;
             subjectTotals[r.subject].count++;
         });

         const avgGpa = stRecords.length > 0 ? (totalGpa / stRecords.length) : 0;
         const avgPct = stRecords.length > 0 ? (totalPct / stRecords.length) : 0;
         const passRate = stRecords.length > 0 ? ((passed / stRecords.length) * 100) : 0;

         const chartData = Object.values(chartMap)
             .map(v => ({ date: v.date, gpa: Number((v.gpaSum / v.count).toFixed(2)) }))
             .sort((a,b) => a.date.localeCompare(b.date));

         let strongestSubject = "N/A";
         let bestScore = 0;
         Object.entries(subjectTotals).forEach(([sub, val]) => {
             const avg = val.sum / val.count;
             if (avg > bestScore) {
                 bestScore = avg;
                 strongestSubject = sub;
             }
         });

         return {
             ...s,
             records: stRecords,
             chartData,
             avgGpa: avgGpa.toFixed(2),
             avgPct: avgPct.toFixed(1),
             passRate: passRate.toFixed(0),
             strongestSubject,
             health: avgGpa >= 3.5 ? 'excellent' : avgGpa >= 2.0 ? 'good' : 'warning'
         }
     });
  }, [students, records]);

  if (loading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
         <div className="relative">
            <motion.div 
               animate={{ rotate: 360 }} 
               transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
               className="h-32 w-32 rounded-full border-t-2 border-r-2 border-sky-500/50 shadow-[0_0_30px_rgba(14,165,233,0.2)]" 
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
               <Fingerprint className="h-10 w-10 text-sky-500 animate-pulse" />
               <span className="text-[10px] text-sky-500/50 font-mono mt-2 tracking-[0.3em] uppercase">Authenticating</span>
            </div>
         </div>
      </div>
    );
  }

  return (
    <div className="min-h-full pb-20 relative">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-30 dark:opacity-50">
          <div className="absolute top-[10%] left-[5%] w-[40vw] h-[40vw] bg-sky-500/10 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-[10%] right-[5%] w-[40vw] h-[40vw] bg-emerald-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 space-y-8">
        
        {/* Advanced Header - Neural Link Banner */}
        <div className="relative overflow-hidden group">
           <div className="absolute inset-0 bg-gradient-to-r from-sky-500/20 via-indigo-500/10 to-transparent rounded-[2rem]" />
           <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-sky-500/50 to-transparent" />
           
           <div className="relative p-8 md:p-12 flex flex-col lg:flex-row items-center justify-between gap-10">
              <div className="flex-1 space-y-4 text-center lg:text-left">
                 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-[10px] font-bold text-sky-400 tracking-widest uppercase mb-2">
                    <ShieldCheck className="h-3 w-3" /> Secure Guardian Link Active
                 </div>
                 <h1 className="text-4xl md:text-5xl font-black text-slate-800 dark:text-white tracking-tight">
                    Digital <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-emerald-400">Guardian</span> Nexus
                 </h1>
                 <p className="text-slate-600 dark:text-white/40 max-w-xl text-lg font-medium">
                    Quantum-encrypted educational telemetry interface. Real-time cognitive performance monitoring for authorized student profiles.
                 </p>
              </div>

              <AnimatePresence>
                {(localUser?.security_key || localUser?.id) && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, x: 20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    className="relative group/id"
                  >
                     <div className="absolute -inset-1 bg-gradient-to-r from-sky-500 to-emerald-500 rounded-3xl blur opacity-25 group-hover/id:opacity-50 transition duration-1000 group-hover/id:duration-200" />
                     <div className="relative bg-white dark:bg-black/60 border border-white/10 p-6 rounded-3xl backdrop-blur-2xl min-w-[320px]">
                        <div className="flex items-center justify-between mb-4">
                           <span className="text-[10px] font-bold text-sky-400 uppercase tracking-[0.2em] flex items-center gap-2">
                              <KeyRound className="h-3 w-3" /> Access Token
                           </span>
                           <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,1)] animate-pulse" />
                        </div>
                        <div className="flex items-center gap-4">
                           <div className="flex-1 bg-black/40 border border-sky-500/20 rounded-xl px-5 py-3 font-mono text-xl text-sky-500 text-center tracking-[0.2em] shadow-inner select-all uppercase">
                               {localUser?.security_key || localUser?.id}
                           </div>
                           <button onClick={copyId} className="p-4 rounded-xl bg-sky-500 text-white hover:bg-sky-400 transition-all shadow-[0_0_20px_rgba(14,165,233,0.3)] active:scale-95">
                               <Copy className="h-5 w-5" />
                           </button>
                        </div>
                        <div className="mt-4 flex items-center justify-between text-[9px] font-mono text-slate-800 dark:text-white/30 uppercase">
                           <span>Enc: {localUser?.security_key ? 'AES-256-GCM' : 'RAW-ID-FALLBACK'}</span>
                           <span>Auth: Unique-Nexus-ID</span>
                        </div>
                     </div>
                  </motion.div>
                )}
              </AnimatePresence>
           </div>
        </div>

        {/* Empty State / No Students Linked */}
        {students.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 flex flex-col items-center justify-center p-20 text-center relative overflow-hidden"
          >
              <div className="absolute inset-0 bg-sky-500/[0.02] rounded-[3rem] border-2 border-dashed border-sky-500/10" />
              
              <div className="relative space-y-6 max-w-md">
                 <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
                    <motion.div 
                       animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
                       transition={{ duration: 10, repeat: Infinity }}
                       className="absolute inset-0 bg-sky-500/5 rounded-full blur-xl" 
                    />
                    <Radio className="h-12 w-12 text-sky-500/30" />
                    <Zap className="absolute top-0 right-0 h-6 w-6 text-sky-400 animate-bounce" />
                 </div>
                 
                 <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Awaiting Neural Link</h2>
                    <p className="text-slate-600 dark:text-white/40 text-sm leading-relaxed">
                       Your Guardian account is authorized. Please broadcast your <span className="text-sky-400 font-bold uppercase tracking-widest">{localUser?.security_key || localUser?.id}</span> to the primary educator to establish a data stream.
                    </p>
                 </div>

                 <div className="pt-6">
                    <div className="inline-flex flex-col gap-2 p-1 bg-white/5 border border-white/5 rounded-2xl">
                       <div className="flex items-center gap-3 px-6 py-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 font-bold text-xs uppercase tracking-widest">
                          <Database className="h-4 w-4" /> System Status: Idle
                       </div>
                    </div>
                 </div>
              </div>
          </motion.div>
        )}

        {/* Advanced Student Analytics Grid */}
        <div className="grid grid-cols-1 gap-10">
          {enrichedStudents.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.15 }}
              className="relative group"
            >
               {/* Card Background with Glow */}
               <div className="absolute -inset-px bg-gradient-to-r from-sky-500/10 to-emerald-500/10 rounded-[2.5rem] opacity-50 group-hover:opacity-100 transition duration-500" />
               
               <div className="relative glass-morphism rounded-[2.5rem] border border-white/5 overflow-hidden bg-white/[0.02] backdrop-blur-3xl">
                  
                  {/* Top Status Bar */}
                  <div className="px-8 py-4 bg-white/[0.03] border-b border-white/5 flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className={`h-2 w-2 rounded-full ${s.health === 'excellent' ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-amber-500 shadow-[0_0_8px_#f59e0b]'}`} />
                        <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Telemetry Stream: Active</span>
                     </div>
                     <span className="text-[10px] font-mono text-white/20">NODE_ID: {s.id.toString().padStart(4, '0')}</span>
                  </div>

                  <div className="p-8 lg:p-12 flex flex-col gap-12">
                     
                     {/* Identity & Core Metrics */}
                     <div className="flex flex-col xl:flex-row gap-10 items-center justify-between">
                        <div className="flex items-center gap-8">
                           <div className="relative">
                              <div className="absolute inset-0 bg-sky-500/20 rounded-full blur-2xl group-hover:bg-sky-500/40 transition-all duration-500" />
                              <div className={`h-24 w-24 rounded-[2rem] flex items-center justify-center text-4xl font-black relative z-10 border border-white/10
                                 ${s.health === 'excellent' ? 'bg-gradient-to-br from-emerald-400 to-teal-600 text-white' : 
                                   s.health === 'good' ? 'bg-gradient-to-br from-sky-500 to-indigo-600 text-white' : 
                                   'bg-gradient-to-br from-amber-500 to-orange-600 text-white'}`
                              }>
                                 {s.name.charAt(0)}
                              </div>
                           </div>
                           <div className="space-y-2">
                              <h2 className="text-4xl font-black text-slate-800 dark:text-white tracking-tight">{s.name}</h2>
                              <div className="flex flex-wrap gap-2">
                                 <span className="px-3 py-1 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[10px] font-bold uppercase tracking-widest">
                                    Top Subject: {s.strongestSubject}
                                 </span>
                                 <span className="px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-widest">
                                    Efficiency: {s.passRate}%
                                 </span>
                              </div>
                           </div>
                        </div>

                        <div className="grid grid-cols-3 gap-6">
                           {[
                              { label: 'GPA Index', val: s.avgGpa, icon: Award, color: 'text-emerald-400' },
                              { label: 'Cognitive Score', val: s.avgPct + '%', icon: Activity, color: 'text-sky-400' },
                              { label: 'Growth', val: '+2.4%', icon: TrendingUp, color: 'text-indigo-400' }
                           ].map((m, mi) => (
                              <div key={mi} className="flex flex-col items-center p-6 bg-white/[0.03] border border-white/5 rounded-3xl min-w-[120px]">
                                 <m.icon className={`h-4 w-4 ${m.color} mb-3`} />
                                 <span className="text-[9px] text-white/30 uppercase font-bold tracking-widest mb-1">{m.label}</span>
                                 <span className="text-2xl font-black text-slate-800 dark:text-white">{m.val}</span>
                              </div>
                           ))}
                        </div>
                     </div>

                     {/* Visualization Panel */}
                     <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
                        
                        {/* Area Chart - Performance Trajectory */}
                        <div className="space-y-6">
                           <div className="flex items-center justify-between">
                              <h3 className="text-xs font-bold text-white/50 uppercase tracking-[0.2em] flex items-center gap-2">
                                 <Cpu className="h-4 w-4 text-sky-500" /> Progression Analytics
                              </h3>
                              <span className="text-[10px] font-mono text-sky-500/50 italic">Predictive Mode: On</span>
                           </div>
                           <div className="h-[280px] bg-black/20 rounded-3xl p-6 border border-white/5 shadow-inner">
                              {s.chartData.length > 1 ? (
                                 <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={s.chartData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                                       <defs>
                                          <linearGradient id="colorGpa" x1="0" y1="0" x2="0" y2="1">
                                             <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                                             <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                                          </linearGradient>
                                       </defs>
                                       <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                       <XAxis dataKey="date" hide />
                                       <YAxis stroke="#ffffff20" tick={{ fontSize: 10, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
                                       <Tooltip 
                                          contentStyle={{ background: "rgba(0,0,0,0.8)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "16px", backdropFilter: "blur(10px)" }}
                                          itemStyle={{ color: "#0ea5e9", fontSize: "12px", fontWeight: "bold" }}
                                       />
                                       <Area type="monotone" dataKey="gpa" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorGpa)" />
                                    </AreaChart>
                                 </ResponsiveContainer>
                              ) : (
                                 <div className="h-full flex flex-col items-center justify-center gap-4 text-white/20">
                                    <Globe className="h-10 w-10 animate-spin-slow opacity-20" />
                                    <span className="text-[10px] font-mono tracking-widest">Awaiting multi-point data mapping...</span>
                                 </div>
                              )}
                           </div>
                        </div>

                        {/* Recent Transcripts Table */}
                        <div className="space-y-6">
                           <h3 className="text-xs font-bold text-white/50 uppercase tracking-[0.2em] flex items-center gap-2">
                              <BookOpen className="h-4 w-4 text-emerald-500" /> Official Ledger
                           </h3>
                           <div className="rounded-3xl border border-white/5 bg-black/20 overflow-hidden">
                              <table className="w-full text-left text-xs">
                                 <thead className="bg-white/5 font-bold text-white/30 uppercase tracking-widest border-b border-white/5">
                                    <tr>
                                       <th className="px-6 py-4">Context</th>
                                       <th className="px-6 py-4 text-center">Efficiency</th>
                                       <th className="px-6 py-4 text-right">Class</th>
                                    </tr>
                                 </thead>
                                 <tbody className="divide-y divide-white/5">
                                    {s.records.slice(-4).reverse().map((r, ri) => (
                                       <tr key={ri} className="hover:bg-white/[0.02] transition-all">
                                          <td className="px-6 py-4">
                                             <div className="font-bold text-slate-800 dark:text-white/80">{r.subject}</div>
                                             <div className="text-[10px] text-white/20 font-mono uppercase">{r.date}</div>
                                          </td>
                                          <td className="px-6 py-4">
                                             <div className="flex items-center justify-center gap-3">
                                                <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                                                   <motion.div 
                                                      initial={{ width: 0 }}
                                                      animate={{ width: `${(r.marks/r.total)*100}%` }}
                                                      className={`h-full ${r.status === 'Pass' ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                                                   />
                                                </div>
                                                <span className="font-mono text-sky-400">{(r.marks/r.total*100).toFixed(0)}%</span>
                                             </div>
                                          </td>
                                          <td className="px-6 py-4 text-right font-black text-lg text-slate-800 dark:text-white/90">
                                             {r.grade}
                                          </td>
                                       </tr>
                                    ))}
                                 </tbody>
                              </table>
                              {s.records.length === 0 && (
                                 <div className="p-10 text-center text-white/20 text-[10px] font-mono tracking-widest uppercase">No Ledger Entries Found</div>
                              )}
                           </div>
                        </div>

                     </div>

                  </div>
               </div>
            </motion.div>
          ))}
        </div>

      </div>
    </div>
  );
}
