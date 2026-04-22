import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Heart, 
  BrainCircuit, 
  Activity, 
  Smile, 
  AlertTriangle, 
  Award, 
  TrendingUp,
  User,
  Medal,
  ThumbsUp,
  Meh,
  Frown,
  CheckCircle2,
  Bell
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend
} from "recharts";

// Mock Data
const TREND_DATA = [
  { day: "Mon", focus: 65, stress: 30, energy: 70 },
  { day: "Tue", focus: 70, stress: 40, energy: 65 },
  { day: "Wed", focus: 55, stress: 65, energy: 45 },
  { day: "Thu", focus: 85, stress: 20, energy: 80 },
  { day: "Fri", focus: 90, stress: 15, energy: 85 },
];

const ATTRIBUTE_DATA = [
  { subject: "Collaboration", A: 85, fullMark: 100 },
  { subject: "Focus", A: 75, fullMark: 100 },
  { subject: "Resilience", A: 90, fullMark: 100 },
  { subject: "Creativity", A: 80, fullMark: 100 },
  { subject: "Discipline", A: 65, fullMark: 100 },
  { subject: "Empathy", A: 95, fullMark: 100 },
];

const INCIDENTS = [
  { id: 1, student: "Alice Chen", type: "positive", title: "Helped peer with coding bug", time: "2 hours ago", icon: ThumbsUp, color: "text-emerald-400" },
  { id: 2, student: "Marcus Johnson", type: "warning", title: "Declining participation in group activity", time: "Yesterday", icon: AlertTriangle, color: "text-amber-400" },
  { id: 3, student: "Sarah Smith", type: "positive", title: "Exceptional resilience on hard math test", time: "Yesterday", icon: Medal, color: "text-sky-500" },
  { id: 4, student: "David Kim", type: "negative", title: "Disruptive behavior in library", time: "2 days ago", icon: Frown, color: "text-amber-500" },
];

export default function Wellness() {
  const [activeTab, setActiveTab] = useState("overview");

  // Animation variants
  const containerVars = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVars = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="space-y-6 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Heart className="h-7 w-7 text-amber-500" />
            Behavior & Wellness
          </h1>
          <p className="text-sm text-slate-800 dark:text-white/60">Advanced AI tracking for holistic student development and mental health.</p>
        </div>
        
        <div className="flex bg-white/80 dark:bg-white/5 rounded-xl p-1 backdrop-blur-md border border-slate-200 dark:border-white/10">
          {["overview", "incidents", "interventions"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                activeTab === tab 
                  ? "bg-amber-500/20 text-rose-300 shadow-sm" 
                  : "text-slate-800 dark:text-white/50 hover:text-slate-800 dark:text-white hover:bg-white/80 dark:bg-white/5"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "overview" && (
        <motion.div 
          variants={containerVars}
          initial="hidden"
          animate="show"
          className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-4 space-y-6"
        >
          {/* Top Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
             <motion.div variants={itemVars} className="glass p-5 rounded-2xl border border-slate-200 dark:border-white/5 relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-amber-500/20 transition-all" />
               <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 rounded-lg bg-amber-500/20 text-amber-500">
                   <Smile className="h-5 w-5" />
                 </div>
                 <h3 className="text-slate-800 dark:text-white/60 text-sm font-medium">Avg Class Mood</h3>
               </div>
               <div className="flex items-baseline gap-2">
                 <h2 className="text-3xl font-bold text-slate-800 dark:text-white">8.4<span className="text-lg text-slate-800 dark:text-white/40">/10</span></h2>
                 <span className="text-xs text-emerald-400 flex items-center"><TrendingUp className="h-3 w-3 mr-1" /> +1.2</span>
               </div>
             </motion.div>

             <motion.div variants={itemVars} className="glass p-5 rounded-2xl border border-slate-200 dark:border-white/5 relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-emerald-500/20 transition-all" />
               <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                   <Award className="h-5 w-5" />
                 </div>
                 <h3 className="text-slate-800 dark:text-white/60 text-sm font-medium">Commendations</h3>
               </div>
               <div className="flex items-baseline gap-2">
                 <h2 className="text-3xl font-bold text-slate-800 dark:text-white">42</h2>
                 <span className="text-xs text-emerald-400 dark:text-white/50 flex items-center">This Week</span>
               </div>
             </motion.div>

             <motion.div variants={itemVars} className="glass p-5 rounded-2xl border border-slate-200 dark:border-white/5 relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-amber-500/20 transition-all" />
               <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
                   <AlertTriangle className="h-5 w-5" />
                 </div>
                 <h3 className="text-slate-800 dark:text-white/60 text-sm font-medium">Behavior Alerts</h3>
               </div>
               <div className="flex items-baseline gap-2">
                 <h2 className="text-3xl font-bold text-slate-800 dark:text-white">3</h2>
                 <span className="text-xs text-emerald-400 flex items-center"><TrendingUp className="h-3 w-3 mr-1 rotate-180" /> -2 from last wk</span>
               </div>
             </motion.div>

             <motion.div variants={itemVars} className="glass p-5 rounded-2xl border border-amber-500/20 relative overflow-hidden group bg-gradient-to-br from-amber-500/5 to-teal-500/5">
               <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/20 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-teal-500/30 transition-all" />
               <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 rounded-lg bg-teal-500/20 text-teal-500">
                   <BrainCircuit className="h-5 w-5" />
                 </div>
                 <h3 className="text-rose-200/80 text-sm font-medium">AI Wellness Index</h3>
               </div>
               <div className="flex items-baseline gap-2">
                 <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-teal-500">Good</h2>
                 <span className="text-xs text-slate-800 dark:text-white/50">Optimal learning state</span>
               </div>
             </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main AI Graph */}
            <motion.div variants={itemVars} className="glass p-6 rounded-2xl border border-slate-200 dark:border-white/5 lg:col-span-2 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Activity className="h-5 w-5 text-sky-500" />
                  Cohort Biometrics Breakdown
                </h3>
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1 text-slate-800 dark:text-white/60"><div className="w-2 h-2 rounded-full bg-emerald-400"></div> Focus</span>
                  <span className="flex items-center gap-1 text-slate-800 dark:text-white/60"><div className="w-2 h-2 rounded-full bg-amber-500"></div> Stress</span>
                  <span className="flex items-center gap-1 text-slate-800 dark:text-white/60"><div className="w-2 h-2 rounded-full bg-amber-400"></div> Energy</span>
                </div>
              </div>
              <div className="flex-1 min-h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={TREND_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#34d399" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#fb7185" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#fb7185" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#fbbf24" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="day" stroke="#ffffff50" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} dy={10} />
                    <YAxis stroke="#ffffff50" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f111a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}
                      itemStyle={{ fontSize: '13px' }}
                      labelStyle={{ color: '#ffffff80', marginBottom: '4px' }}
                    />
                    <Area type="monotone" dataKey="focus" stroke="#34d399" strokeWidth={2} fillOpacity={1} fill="url(#colorFocus)" />
                    <Area type="monotone" dataKey="stress" stroke="#fb7185" strokeWidth={2} fillOpacity={1} fill="url(#colorStress)" />
                    <Area type="monotone" dataKey="energy" stroke="#fbbf24" strokeWidth={2} fillOpacity={1} fill="url(#colorEnergy)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Radar Chart */}
            <motion.div variants={itemVars} className="glass p-6 rounded-2xl border border-slate-200 dark:border-white/5 flex flex-col">
               <h3 className="text-lg font-semibold mb-2">Class Strengths Profile</h3>
               <p className="text-xs text-slate-800 dark:text-white/50 mb-4">Averaged holistic skillset mapping.</p>
               <div className="flex-1 w-full min-h-[250px] flex items-center justify-center -ml-4">
                 <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={ATTRIBUTE_DATA}>
                      <PolarGrid stroke="#ffffff20" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#ffffff70', fontSize: 10 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar name="Class Average" dataKey="A" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.4} />
                    </RadarChart>
                  </ResponsiveContainer>
               </div>
            </motion.div>
          </div>

          {/* Recent Incident Feed */}
          <motion.div variants={itemVars} className="glass rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-white/5 flex items-center justify-between bg-white/[0.02]">
              <h3 className="font-semibold flex items-center gap-2">
                <Bell className="h-5 w-5 text-slate-800 dark:text-white/60" />
                Recent Behavioral Logs
              </h3>
              <button className="text-sm text-amber-500 hover:text-rose-300 transition">View All</button>
            </div>
            <div className="p-3">
              {INCIDENTS.map((inc) => (
                <div key={inc.id} className="flex items-start gap-4 p-3 hover:bg-white/80 dark:bg-white/5 rounded-xl transition cursor-pointer group">
                  <div className={`p-2.5 rounded-xl bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/5 group-hover:scale-110 transition-transform ${inc.color}`}>
                    <inc.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-slate-800 dark:text-white/90">{inc.title}</h4>
                      <span className="text-xs text-slate-800 dark:text-white/40">{inc.time}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <User className="h-3.5 w-3.5 text-slate-800 dark:text-white/40" />
                      <span className="text-sm text-slate-800 dark:text-white/60">{inc.student}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Placeholder for other tabs to show it's functionally complete UI */}
      {activeTab !== "overview" && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 flex flex-col items-center justify-center p-12 text-center"
        >
          <div className="w-24 h-24 mb-6 rounded-full bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-slate-800 dark:text-white/20" />
          </div>
          <h2 className="text-2xl font-bold mb-2 capitalize text-slate-800 dark:text-white">{activeTab} Details</h2>
          <p className="text-slate-800 dark:text-white/50 max-w-md">Detailed view and analytics for {activeTab} will populate here according to incoming real-time telemetry from the cohort.</p>
        </motion.div>
      )}
    </div>
  );
}
