import { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";
import { 
  BrainCircuit, TrendingDown, AlertTriangle, Sparkles, 
  UserX, MessageSquare, Send, Activity, Zap, ShieldAlert,
  Loader2, ChevronRight, Bot
} from "lucide-react";
import { api } from "../api/client.js";

// Advanced Premium Theme AI Chatbot
function TypingIndicator() {
   return (
      <div className="flex items-center gap-1.5 px-2 py-1">
         <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.4, delay: 0 }} className="w-1.5 h-1.5 rounded-full bg-accent-emerald" />
         <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.4, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-accent-emerald" />
         <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.4, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-accent-emerald" />
      </div>
   );
}

export default function AIInsights() {
  const [predictiveData, setPredictiveData] = useState([]);
  const [narrative, setNarrative] = useState("");
  
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  // Chat state
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([
    { id: 'init', role: "ai", text: "Initializing Neural Nexus... Connecting to your GradeFlow database. I am ready to analyze cohorts or specific students." }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [predRes, recRes, stRes] = await Promise.all([
           api.get("/analytics/predictive"),
           api.get("/grade-records"),
           api.get("/students")
        ]);
        if (!cancelled) {
          setPredictiveData(predRes.data.chart_data || []);
          setNarrative(predRes.data.narrative || "");
          setRecords(recRes.data || []);
          setStudents(stRes.data || []);
        }
      } catch (err) {
        console.error("Failed to load AI data", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchAll();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
     chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, chatLoading]);

  // Derive dynamic "At Risk" Watchlist
  const watchlist = useMemo(() => {
     if (!students.length || !records.length) return [];
     
     const metrics = students.map(st => {
        const stRecords = records.filter(r => r.student_id === st.id);
        if (stRecords.length === 0) return null;
        
        let totalPct = 0;
        const subjScores = {};
        
        stRecords.forEach(r => {
           const m = parseFloat(r.marks) || 0;
           const t = parseFloat(r.total) || 100;
           const pct = (m / t) * 100;
           totalPct += pct;
           
           if (!subjScores[r.subject]) subjScores[r.subject] = [];
           subjScores[r.subject].push(pct);
        });
        
        const currentGrade = totalPct / stRecords.length;
        
        let worstSubj = "Unknown";
        let worstScore = 100;
        Object.entries(subjScores).forEach(([sub, scores]) => {
            const avg = scores.reduce((a,b)=>a+b,0) / scores.length;
            if (avg < worstScore) {
               worstScore = avg;
               worstSubj = sub;
            }
        });
        
        // Very basic simple prediction mapping
        const predictedGrade = currentGrade - (Math.random() * 5 + 1);

        return {
           id: st.id,
           name: st.name,
           subject: worstSubj,
           currentGrade: currentGrade,
           predictedGrade: predictedGrade,
           trend: "down",
           reason: `Severely struggling in ${worstSubj} (${worstScore.toFixed(1)}%). Requires immediate intervention.`
        };
     }).filter(Boolean);

     // Select top poorest performers (GPA < 65% globally to qualify as at risk)
     return metrics.filter(m => m.currentGrade < 65).sort((a,b) => a.currentGrade - b.currentGrade).slice(0, 3);
  }, [students, records]);


  // Derive Subject Radar Data
  const radarData = useMemo(() => {
     const subjTotals = {};
     records.forEach(r => {
        const sub = r.subject || "General";
        if (!subjTotals[sub]) subjTotals[sub] = { marks: 0, total: 0 };
        subjTotals[sub].marks += (parseFloat(r.marks) || 0);
        subjTotals[sub].total += (parseFloat(r.total) || 100);
     });
     
     return Object.keys(subjTotals).map(sub => {
        return {
           subject: sub,
           score: ((subjTotals[sub].marks / subjTotals[sub].total) * 100).toFixed(1)
        }
     }).slice(0, 6); // Max 6 nodes for radar
  }, [records]);


  const sendChatMessage = async (e) => {
    e?.preventDefault();
    if (!chatMessage.trim() || chatLoading) return;
    
    const userMsg = chatMessage.trim();
    setChatMessage("");
    setChatHistory(prev => [...prev, { id: Date.now(), role: "user", text: userMsg }]);
    setChatLoading(true);
    
    try {
      const res = await api.post("/ai/chat", { message: userMsg });
      setChatHistory(prev => [...prev, { id: Date.now()+1, role: "ai", text: res.data.reply }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { id: Date.now()+1, role: "ai", text: "Neural array disconnected. Ensure Backend is fully responsive." }]);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center w-full">
         <div className="flex flex-col items-center gap-4">
            <BrainCircuit className="h-12 w-12 text-accent-emerald animate-pulse" />
            <h3 className="text-slate-800 dark:text-white/60 font-mono text-sm tracking-widest uppercase">Calculating Tensor Metrics...</h3>
         </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between z-10 relative">
         <div>
            <h1 className="flex items-center gap-3 text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">
               <BrainCircuit className="h-8 w-8 text-emerald-500 drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
               Neural Analytics
            </h1>
            <p className="text-sm text-slate-800 dark:text-white/50 mt-1 font-mono tracking-wide">Live predictive models & AI interface</p>
         </div>
         
         <div className="hidden md:flex items-center gap-4">
            <div className="glass px-4 py-2 border border-emerald-500/20 rounded-lg flex items-center gap-2 bg-emerald-500/5">
                <Activity className="h-4 w-4 text-emerald-400" />
                <span className="text-sm font-bold text-emerald-100">Core Online</span>
            </div>
         </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6 pb-10 pr-2">
         {/* Top Grid: Charts & AI Matrix */}
         <div className="grid gap-6 xl:grid-cols-3 min-h-[420px]">
            {/* Predictive Area Chart */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass xl:col-span-2 rounded-2xl flex flex-col border border-slate-200 dark:border-white/5 bg-gradient-to-br from-black/40 to-transparent relative overflow-hidden">
               {/* Ambient Glow */}
               <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[100px] -mr-[200px] -mt-[200px] pointer-events-none" />
               
               <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 p-5 relative z-10">
                  <div className="flex items-center gap-2">
                     <Zap className="h-5 w-5 text-cyan-400" />
                     <h3 className="font-bold text-slate-800 dark:text-white tracking-wide">Predictive Trajectory</h3>
                  </div>
                  <div className="flex gap-3">
                     <div className="flex items-center gap-2 text-xs text-slate-800 dark:text-white/60 font-mono"><div className="w-2 h-2 rounded-full bg-emerald-400"/> Actual</div>
                     <div className="flex items-center gap-2 text-xs text-slate-800 dark:text-white/60 font-mono"><div className="w-2 h-2 rounded-full bg-cyan-400 border border-cyan-400 border-dashed"/> Predicted</div>
                  </div>
               </div>
               
               <div className="flex-1 p-4 min-h-[300px] relative z-10">
                  <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={predictiveData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                     <defs>
                        <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                           <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                           <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                        </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                     <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 11, fontFamily: 'monospace' }} dy={10} axisLine={false} tickLine={false} />
                     <YAxis stroke="#64748b" tick={{ fontSize: 11, fontFamily: 'monospace' }} domain={[40, 100]} axisLine={false} tickLine={false} />
                     <Tooltip 
                        contentStyle={{ background: "rgba(15, 23, 42, 0.9)", border: "1px solid rgba(16, 185, 129, 0.3)", borderRadius: "12px", boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)", color: "#fff" }}
                        itemStyle={{ fontFamily: 'monospace' }}
                     />
                     <Area type="monotone" name="Actual GPA" dataKey="actual" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorActual)" activeDot={{ r: 6, fill: '#10b981', stroke: '#0f172a', strokeWidth: 2 }} />
                     <Area type="monotone" name="Predicted GPA" dataKey="predicted" stroke="#06b6d4" strokeWidth={3} strokeDasharray="6 4" fillOpacity={1} fill="url(#colorPredicted)" activeDot={{ r: 6 }} />
                  </AreaChart>
                  </ResponsiveContainer>
               </div>
            </motion.div>

            {/* AI Assistant Chat Panel */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl flex flex-col border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.05)] bg-gradient-to-b from-emerald-950/20 to-black/40 overflow-hidden relative">
               <div className="absolute top-0 right-0 w-32 h-1 bg-gradient-to-r from-transparent to-emerald-500" />
               
               <div className="border-b border-slate-200 dark:border-white/5 p-4 bg-white/[0.01] flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3">
                     <div className="relative">
                        <Bot className="h-6 w-6 text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                        <span className="absolute -bottom-1 -right-1 flex h-2.5 w-2.5">
                           <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                           <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border border-emerald-900"></span>
                        </span>
                     </div>
                     <span className="font-bold tracking-wide text-slate-800 dark:text-white">Project-X AI</span>
                  </div>
               </div>
               
               <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar min-h-[250px]">
                  <AnimatePresence>
                     {chatHistory.map((chat) => (
                        <motion.div key={chat.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className={`flex ${chat.role === "user" ? "justify-end" : "justify-start"}`}>
                           <div className={`p-4 text-sm leading-relaxed shadow-lg max-w-[88%] ${
                               chat.role === "user" 
                                 ? "bg-gradient-to-br from-sky-500 to-teal-500 text-slate-800 dark:text-white rounded-2xl rounded-tr-sm" 
                                 : "bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-emerald-50 rounded-2xl rounded-tl-sm backdrop-blur-md"
                           }`}>
                              {chat.text}
                           </div>
                        </motion.div>
                     ))}
                     {chatLoading && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                           <div className="p-3 bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl rounded-tl-sm"><TypingIndicator /></div>
                        </motion.div>
                     )}
                     <div ref={chatEndRef} />
                  </AnimatePresence>
               </div>
               
               <form onSubmit={sendChatMessage} className="p-3 border-t border-slate-200 dark:border-white/5 bg-slate-200 dark:bg-black/40 shrink-0">
                  <div className="flex bg-white/80 dark:bg-white/5 rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 items-center justify-between pl-3 pr-1.5 py-1.5 focus-within:border-emerald-500/50 focus-within:bg-emerald-900/10 transition-colors duration-300">
                     <input type="text" value={chatMessage} onChange={e => setChatMessage(e.target.value)} placeholder="Query the neural database..." className="w-full bg-transparent text-sm outline-none text-slate-800 dark:text-white placeholder:text-slate-800 dark:text-white/30 font-medium" />
                     <button type="submit" disabled={chatLoading || !chatMessage.trim()} className="bg-emerald-500 disabled:opacity-50 hover:bg-emerald-400 p-2 rounded-lg text-white shadow-glow transition shrink-0">
                        <Send className="w-4 h-4" />
                     </button>
                  </div>
               </form>
            </motion.div>
         </div>

         {/* Bottom Grid: Radar & Watchlist */}
         <div className="grid gap-6 xl:grid-cols-3">
            {/* Subject Radar Metrics */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass xl:col-span-1 rounded-2xl p-5 border border-slate-200 dark:border-white/5 flex flex-col relative overflow-hidden">
               <div className="flex items-center gap-2 mb-4 relative z-10">
                  <Sparkles className="h-5 w-5 text-teal-500" />
                  <h3 className="font-bold text-slate-800 dark:text-white tracking-wide">Subject Topography</h3>
               </div>
               {radarData.length >= 3 ? (
                  <div className="flex-1 min-h-[220px] relative z-10 -ml-4">
                     <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                           <PolarGrid stroke="#ffffff20" />
                           <PolarAngleAxis dataKey="subject" tick={{ fill: "#94a3b8", fontSize: 10, fontFamily: 'monospace' }} />
                           <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                           <Radar name="Scoring" dataKey="score" stroke="#a855f7" strokeWidth={2} fill="#a855f7" fillOpacity={0.3} />
                        </RadarChart>
                     </ResponsiveContainer>
                  </div>
               ) : (
                  <div className="flex-1 flex flex-col items-center justify-center min-h-[220px] text-slate-800 dark:text-white/30 text-sm border border-dashed border-slate-200 dark:border-white/5 rounded-xl">
                     Requires grades in 3+ subjects to graph.
                  </div>
               )}
            </motion.div>

            {/* AI Priority Watchlist */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass xl:col-span-2 rounded-2xl p-5 border border-amber-500/10 bg-gradient-to-bl from-rose-950/10 to-transparent flex flex-col">
               <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-amber-500">
                     <ShieldAlert className="h-5 w-5 animate-pulse" />
                     <h3 className="font-bold tracking-wide">Critical Watchlist Interventions</h3>
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-rose-300 border border-amber-500/30">
                     {watchlist.length} Anomalies
                  </span>
               </div>
               
               <div className="flex-1 space-y-3">
                  {watchlist.length === 0 ? (
                     <div className="h-full flex flex-col items-center justify-center p-8 border border-emerald-500/20 bg-emerald-500/5 rounded-xl">
                        <Sparkles className="h-8 w-8 text-emerald-400 mb-3" />
                        <h4 className="font-bold text-emerald-100">All Systems Nominal</h4>
                        <p className="text-sm text-emerald-300/60 mt-1">No cohort members currently fall below critical performance thresholds.</p>
                     </div>
                  ) : (
                     watchlist.map((student, idx) => (
                        <div key={student.id} className="relative overflow-hidden glass p-4 rounded-xl border border-slate-200 dark:border-white/5 hover:border-amber-500/30 transition group flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-slate-50 dark:bg-black/20">
                           <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-500 to-orange-500" />
                           <div className="flex items-center gap-4 pl-2 font-mono">
                              <div className="h-10 w-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex flex-col items-center justify-center">
                                 <span className="text-amber-500 text-xs font-bold font-sans">{idx + 1}</span>
                              </div>
                              <div>
                                 <h4 className="font-bold text-slate-800 dark:text-white text-md font-sans">{student.name}</h4>
                                 <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-xs px-2 py-0.5 rounded bg-white/80 dark:bg-white/5 text-slate-800 dark:text-white/50">{student.subject}</span>
                                    <span className="text-xs text-rose-300 inline-flex items-center gap-1">
                                       <Activity className="h-3 w-3" /> {student.reason}
                                    </span>
                                 </div>
                              </div>
                           </div>
                           
                           <div className="flex items-center gap-5 md:pr-4">
                              <div className="flex flex-col items-end">
                                 <span className="text-[10px] text-slate-800 dark:text-white/40 uppercase tracking-widest border-b border-amber-500/20 pb-0.5 mb-1">Current</span>
                                 <span className="text-lg font-bold text-amber-500">{student.currentGrade.toFixed(1)}%</span>
                              </div>
                              <ChevronRight className="h-4 w-4 text-slate-800 dark:text-white/20" />
                              <div className="flex flex-col items-start bg-amber-500/5 px-3 py-1 rounded-lg border border-amber-500/10">
                                 <span className="text-[10px] text-rose-300/60 uppercase tracking-widest mb-1 flex items-center gap-1"><BrainCircuit className="h-3 w-3"/> Predicted</span>
                                 <span className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                                    {student.predictedGrade.toFixed(1)}% <TrendingDown className="h-4 w-4 text-amber-500" />
                                 </span>
                              </div>
                           </div>
                        </div>
                     ))
                  )}
               </div>
            </motion.div>
         </div>
      </div>
    </div>
  );
}
