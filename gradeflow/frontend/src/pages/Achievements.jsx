import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { 
  Trophy, Medal, Star, Target, Crown, Award, 
  Flame, Zap, Shield, Search 
} from "lucide-react";
import { api } from "../api/client.js";

export default function Achievements() {
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const [stRes, recRes] = await Promise.all([
        api.get("/students"),
        api.get("/grade-records")
      ]);
      setStudents(stRes.data || []);
      setRecords(recRes.data || []);
    } catch (err) {
      toast.error("Failed to load achievements data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const enrichedStudents = useMemo(() => {
    return students.map(st => {
      const stRecords = records.filter(r => r.student_id === st.id);
      
      let avgGpa = 0;
      let perfectScores = 0;
      let hasFailed = false;
      
      if (stRecords.length > 0) {
         avgGpa = stRecords.reduce((acc, r) => acc + (parseFloat(r.gpa) || 0), 0) / stRecords.length;
         stRecords.forEach(r => {
            if (r.status === 'Fail') hasFailed = true;
            if (parseFloat(r.marks) === parseFloat(r.total) && parseFloat(r.total) > 0) {
                perfectScores++;
            }
         });
      }
      
      const achievements = [];
      
      // Calculate specific achievements
      if (avgGpa >= 3.8 && stRecords.length > 0) {
         achievements.push({ 
           id: 'scholar', title: "Apex Scholar", desc: "Maintained a GPA of 3.8+", 
           icon: Crown, color: "text-amber-400", bg: "bg-amber-400/20", border: "border-amber-400/30" 
         });
      }
      if (stRecords.length >= 3 && !hasFailed) {
         achievements.push({ 
           id: 'consistent', title: "Unbroken Streak", desc: "3+ grades without a single fail", 
           icon: Shield, color: "text-blue-400", bg: "bg-blue-400/20", border: "border-blue-400/30" 
         });
      }
      if (perfectScores > 0) {
         achievements.push({ 
           id: 'perfect', title: "Flawless Victory", desc: "Total 100% on a major assessment", 
           icon: Star, color: "text-yellow-400", bg: "bg-yellow-400/20", border: "border-yellow-400/30" 
         });
      }
      if (stRecords.length >= 5) {
         achievements.push({ 
           id: 'veteran', title: "Veteran Mind", desc: "Completed 5+ tracked subjects", 
           icon: Award, color: "text-teal-500", bg: "bg-teal-500/20", border: "border-teal-500/30" 
         });
      }
      if (stRecords.length > 0 && perfectScores === 0 && !hasFailed && avgGpa > 3.0) {
         achievements.push({ 
           id: 'rising', title: "Rising Star", desc: "Solid performance with high potential", 
           icon: Flame, color: "text-orange-400", bg: "bg-orange-400/20", border: "border-orange-400/30" 
         });
      }

      // Ranking score formula
      const rankScore = (avgGpa * 20) + (achievements.length * 15) + (perfectScores * 10);

      return {
         ...st,
         avgGpa,
         achievements,
         rankScore
      };
    }).sort((a, b) => b.rankScore - a.rankScore);
  }, [students, records]);

  // Hall of Fame (Top 3)
  const hallOfFame = enrichedStudents.slice(0, 3);
  
  // Remaining for the grid
  const remainingStudents = enrichedStudents.slice(3).filter(st => 
     st.name.toLowerCase().includes(search.toLowerCase())
  );

  const containerVars = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVars = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center w-full">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-8 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10 shrink-0">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3 text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
             <Trophy className="h-8 w-8 text-amber-500" />
             Hall of Achievements
          </h1>
          <p className="text-sm text-slate-800 dark:text-white/60 mt-1">Gamified performance tracking and global cohort leaderboards.</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-12 pb-10">
         {/* Hall of Fame Podium */}
         {hallOfFame.length > 0 && (
            <div className="space-y-4">
               <div className="flex items-center gap-2 mb-6">
                  <Flame className="h-5 w-5 text-orange-500" />
                  <h2 className="text-xl font-semibold">The Pantheon (Top 3)</h2>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                 {/* 2nd Place */}
                 {hallOfFame[1] && (
                    <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="order-2 md:order-1">
                       <div className="glass rounded-t-3xl border-t border-x border-slate-200 dark:border-white/10 p-6 flex flex-col items-center text-center relative overflow-hidden bg-gradient-to-t from-slate-400/10 to-transparent pt-10">
                          <div className="absolute top-4 right-4"><Medal className="h-8 w-8 text-slate-300 drop-shadow-lg" /></div>
                          <div className="h-20 w-20 rounded-full bg-slate-300/20 border-2 border-slate-300 flex items-center justify-center text-2xl font-bold mb-4 shadow-[0_0_20px_rgba(203,213,225,0.3)]">
                             {hallOfFame[1].name.charAt(0)}
                          </div>
                          <h3 className="text-lg font-bold text-slate-800 dark:text-white/90 truncate w-full">{hallOfFame[1].name}</h3>
                          <p className="text-sm text-slate-800 dark:text-white/50">{hallOfFame[1].achievements.length} Badges</p>
                       </div>
                    </motion.div>
                 )}

                 {/* 1st Place */}
                 {hallOfFame[0] && (
                    <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="order-1 md:order-2 z-10 scale-105 transform -translate-y-4">
                       <div className="glass rounded-t-3xl border-t-2 border-x-2 border-amber-400/50 p-6 flex flex-col items-center text-center relative overflow-hidden bg-gradient-to-t from-amber-500/20 to-transparent shadow-[0_-10px_40px_rgba(251,191,36,0.15)] pb-10">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/20 rounded-full blur-3xl -mr-16 -mt-16" />
                          <div className="absolute top-4"><Crown className="h-10 w-10 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.6)]" /></div>
                          <div className="h-24 w-24 rounded-full bg-amber-400/20 border-4 border-amber-400 flex items-center justify-center text-3xl font-bold mt-12 mb-4 shadow-[0_0_30px_rgba(251,191,36,0.4)]">
                             {hallOfFame[0].name.charAt(0)}
                          </div>
                          <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-500 truncate w-full">{hallOfFame[0].name}</h3>
                          <div className="mt-2 flex gap-1 flex-wrap justify-center">
                             {hallOfFame[0].achievements.map(ach => (
                                <div key={ach.id} className="p-1.5 rounded-full bg-white border-slate-100 dark:bg-white/10" title={ach.title}><ach.icon className={`h-4 w-4 ${ach.color}`} /></div>
                             ))}
                          </div>
                          <p className="text-sm font-semibold text-amber-200/80 mt-3">{hallOfFame[0].rankScore.toFixed(0)} CP</p>
                       </div>
                    </motion.div>
                 )}

                 {/* 3rd Place */}
                 {hallOfFame[2] && (
                    <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="order-3">
                       <div className="glass rounded-t-3xl border-t border-x border-slate-200 dark:border-white/10 p-6 flex flex-col items-center text-center relative overflow-hidden bg-gradient-to-t from-orange-800/10 to-transparent pt-12">
                          <div className="absolute top-4 left-4"><Medal className="h-8 w-8 text-orange-400 drop-shadow-lg" /></div>
                          <div className="h-16 w-16 rounded-full bg-orange-400/20 border-2 border-orange-400 flex items-center justify-center text-xl font-bold mb-4 shadow-[0_0_15px_rgba(251,146,60,0.3)]">
                             {hallOfFame[2].name.charAt(0)}
                          </div>
                          <h3 className="text-lg font-bold text-slate-800 dark:text-white/90 truncate w-full">{hallOfFame[2].name}</h3>
                          <p className="text-sm text-slate-800 dark:text-white/50">{hallOfFame[2].achievements.length} Badges</p>
                       </div>
                    </motion.div>
                 )}
               </div>
               <div className="h-4 w-full bg-gradient-to-r from-transparent via-white/10 to-transparent rounded-full shadow-[0_0_15px_rgba(255,255,255,0.1)]"></div>
            </div>
         )}

         {/* General Roster Search */}
         <div className="space-y-4">
            <div className="flex flex-col md:flex-row items-end justify-between gap-4">
               <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Zap className="h-5 w-5 text-sky-500" />
                  Roster Achievements Matrix
               </h2>
               <div className="relative w-full md:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-800 dark:text-white/40" />
                  <input 
                     placeholder="Search contenders..." 
                     className="w-full bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm outline-none focus:bg-white focus:border-sky-500/50 transition"
                     value={search}
                     onChange={(e) => setSearch(e.target.value)}
                  />
               </div>
            </div>

            {remainingStudents.length === 0 && students.length > 0 ? (
               <div className="text-center py-10 text-slate-800 dark:text-white/40 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl">
                  No other students match your search.
               </div>
            ) : students.length === 0 ? (
               <div className="text-center py-10 text-slate-800 dark:text-white/40 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl">
                  No students in the database yet. Add grades to unlock achievements!
               </div>
            ) : (
               <motion.div variants={containerVars} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {remainingStudents.map((st, i) => (
                     <motion.div variants={itemVars} key={st.id}>
                        <Link to={`/students/${st.id}`} className="block">
                           <div className="glass p-5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-white/[0.03] hover:border-sky-500/30 transition-all group flex items-start gap-4">
                              <div className="h-12 w-12 rounded-full bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center font-bold text-lg text-slate-800 dark:text-white/80 group-hover:scale-105 transition-transform">
                                 {st.name.charAt(0)}
                              </div>
                              <div className="flex-1 min-w-0">
                                 <div className="flex items-center justify-between mb-1">
                                    <h4 className="font-semibold text-slate-800 dark:text-white/90 truncate pr-2">{st.name}</h4>
                                    <span className="text-xs font-mono text-slate-800 dark:text-white/40">#{i + 4}</span>
                                 </div>
                                 <div className="flex flex-wrap gap-2 mt-2">
                                    {st.achievements.length > 0 ? (
                                       st.achievements.map(ach => (
                                          <div key={ach.id} className={`flex items-center gap-1.5 px-2 py-1 rounded-md ${ach.bg} ${ach.border} border border-transparent`} title={ach.desc}>
                                             <ach.icon className={`h-3 w-3 ${ach.color}`} />
                                             <span className={`text-[10px] uppercase font-bold tracking-wider ${ach.color}`}>{ach.title}</span>
                                          </div>
                                       ))
                                    ) : (
                                       <span className="text-xs text-slate-800 dark:text-white/30 italic mt-1">No unlocked achievements</span>
                                    )}
                                 </div>
                              </div>
                           </div>
                        </Link>
                     </motion.div>
                  ))}
               </motion.div>
            )}
         </div>
      </div>
    </div>
  );
}
