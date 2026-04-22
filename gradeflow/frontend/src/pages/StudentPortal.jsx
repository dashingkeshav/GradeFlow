import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap, Library as LibraryIcon, Search, BookOpen, Video,
  Boxes, Headphones, FileText, Sparkles, ChevronRight, Filter, X,
  Play, Download, Flame, Trophy, Star, Zap, Brain, Target,
  TrendingUp, Clock, CheckCircle2, Circle, BarChart3, Cpu,
  BookMarked, Atom, Code2, FlaskConical, Globe2, Lock,
  ChevronDown, ChevronUp, MessageSquare, Lightbulb, Award,
  Calendar, Activity, Layers,
} from "lucide-react";

// ─── Static Data ─────────────────────────────────────────────────────────────

const STUDENT = {
  name: "Alex Chen",
  level: 12,
  xp: 2340,
  xpNext: 3000,
  streak: 7,
  gpa: 3.8,
  rank: 4,
  badges: ["🏆 Honor Roll", "🔥 7-Day Streak", "⚡ Quick Learner", "🎯 Precision"],
};

const STATS = [
  { label: "Current GPA",    value: "3.8",  sub: "+0.2 this term",   color: "from-emerald-500 to-teal-500",   icon: Trophy,    glow: "rgba(16,185,129,0.3)" },
  { label: "Study Streak",   value: "7d",   sub: "Keep it going!",   color: "from-amber-500 to-orange-500",   icon: Flame,     glow: "rgba(245,158,11,0.3)" },
  { label: "XP Points",      value: "2340", sub: "660 to Level 13",  color: "from-violet-500 to-purple-500",  icon: Zap,       glow: "rgba(139,92,246,0.3)" },
  { label: "Class Rank",     value: "#4",   sub: "Top 15%",          color: "from-sky-500 to-cyan-500",       icon: Star,      glow: "rgba(14,165,233,0.3)" },
];

const SUBJECTS = [
  { name: "Mathematics",     pct: 92, color: "#10b981", icon: Atom,        grade: "A" },
  { name: "Computer Science",pct: 87, color: "#0ea5e9", icon: Cpu,         grade: "A-" },
  { name: "Physics",         pct: 74, color: "#8b5cf6", icon: FlaskConical,grade: "B" },
  { name: "English",         pct: 81, color: "#f59e0b", icon: BookMarked,  grade: "B+" },
  { name: "Chemistry",       pct: 68, color: "#f43f5e", icon: Globe2,      grade: "C+" },
];

const UPCOMING = [
  { title: "Math Assignment Ch.9",  due: "Today, 11:59 PM",  urgent: true,  done: false },
  { title: "CS Lab Report #4",      due: "Tomorrow, 9:00 AM",urgent: true,  done: false },
  { title: "Physics Quiz",          due: "Apr 25",           urgent: false, done: false },
  { title: "English Essay Draft",   due: "Apr 27",           urgent: false, done: true  },
];

const AI_TIPS = [
  "Your Physics average dropped 6% — focus on Chapter 7: Waves before the quiz.",
  "You study best between 7–9 PM based on your submission patterns.",
  "Math streak strong! Consider attempting Advanced Problem Set to boost XP.",
  "Your CS Lab scores are consistently high — great candidate for peer tutoring.",
];

const ACTIVITY = [
  { text: "Completed 'Neural Networks Visualization' module", time: "2h ago",  icon: Boxes,     color: "text-cyan-400" },
  { text: "Achieved 7-day learning streak",                  time: "Today",    icon: Flame,     color: "text-amber-400" },
  { text: "Scored 94% on Math Chapter 8 quiz",              time: "Yesterday",icon: Trophy,    color: "text-emerald-400" },
  { text: "Downloaded 'Python 101' eBook",                   time: "2d ago",   icon: BookOpen,  color: "text-violet-400" },
  { text: "Submitted Physics Lab Report #3",                time: "3d ago",   icon: FileText,  color: "text-sky-400" },
];

const CATEGORIES = [
  { id: "all",     label: "All Repository" },
  { id: "modules", label: "3D Modules" },
  { id: "ai",      label: "AI Guides" },
  { id: "video",   label: "Lectures" },
  { id: "pdf",     label: "eBooks" },
];

const RESOURCES = [
  { id: 101, title: "Neural Networks Visualization", type: "modules", format: "webgl",   icon: Boxes,       color: "from-cyan-500/20 to-blue-500/10",    textColor: "text-cyan-400",    tags: ["AI","Interactive"], views: "12.4k", xp: 150, content: "This 3D interactive module guides you through the weights and biases of a multi-layer perceptron. Drag nodes to see real-time gradient updates and backpropagation animations directly in your browser.", author: "GradeFlow Lab", url: "https://playground.tensorflow.org/" },
  { id: 102, title: "Advanced React Patterns",       type: "ai",     format: "pdf",     icon: Sparkles,    color: "from-emerald-500/20 to-green-500/10", textColor: "text-emerald-400", tags: ["Web Dev","AI"],    views: "8.5k",  xp: 80,  content: "AI-generated synthesis of modern React patterns: Custom Hooks, Context API closures, and concurrent rendering. Updated daily by GradeFlow AI.", author: "GradeFlow AI", url: "/resources/react-patterns.html" },
  { id: 103, title: "Data Structures & Algorithms", type: "video",  format: "youtube", icon: Video,       color: "from-amber-500/20 to-orange-500/10",  textColor: "text-amber-400",   tags: ["Algorithms","CS"], views: "22.1k", xp: 200, content: "A full 4-hour lecture series covering Big O notation, Trees, Graphs, and Dynamic Programming. Click play to watch.", author: "Alan Turing Institute", url: "https://www.youtube.com/embed/RBSGKlAvoiM?autoplay=1" },
  { id: 104, title: "Python 101: Syntax & Types",   type: "pdf",    format: "pdf",     icon: BookOpen,    color: "from-amber-500/20 to-pink-500/10",    textColor: "text-amber-500",   tags: ["Python","Basics"], views: "15.4k", xp: 60,  content: "The foundational textbook for starting your Python 3 journey. Learn lists, dictionaries, tuples, loops, and file I/O with interactive REPL examples.", author: "Guido's Academy", url: "/resources/python-101.html" },
  { id: 105, title: "Binaural Focus: Coding Sprints",type:"modules",format: "audio",   icon: Headphones,  color: "from-sky-500/20 to-blue-500/10",      textColor: "text-sky-500",     tags: ["Wellness","Audio"],views: "44k",   xp: 30,  content: "A 40Hz binaural beat designed for deep focus during coding. Listen at 60% volume with noise-canceling headphones for best effect.", author: "NeuroTech Labs", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 106, title: "Systems Programming with C",   type: "pdf",    format: "pdf",     icon: Code2,       color: "from-slate-500/20 to-gray-500/10",    textColor: "text-slate-400",   tags: ["Low-Level","C"],   views: "3.2k",  xp: 120, content: "Understand memory management, pointers, malloc/free, and garbage collection. Bridges high-level logic and hardware execution.", author: "Kernel Devs Syndicate", url: "/resources/c-programming.html" },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function XPBar({ xp, xpNext, level }) {
  const pct = Math.min((xp / xpNext) * 100, 100);
  return (
    <div className="flex items-center gap-3">
      <div className="text-xs font-bold text-violet-400 whitespace-nowrap">Lv {level}</div>
      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-400 shadow-[0_0_8px_rgba(139,92,246,0.6)]"
        />
      </div>
      <div className="text-xs text-white/40 whitespace-nowrap font-mono">{xp}/{xpNext} XP</div>
    </div>
  );
}

function StatCard({ stat, idx }) {
  const Icon = stat.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.08 }}
      className="relative overflow-hidden rounded-2xl glass border border-white/10 p-5 group hover:scale-[1.02] transition-transform duration-300 cursor-default"
      style={{ boxShadow: `0 0 30px ${stat.glow}20` }}
    >
      <div className={`absolute -top-6 -right-6 h-20 w-20 rounded-full bg-gradient-to-br ${stat.color} opacity-15 blur-2xl group-hover:opacity-30 transition-opacity`} />
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}>
          <Icon className="h-4 w-4 text-white" />
        </div>
        <TrendingUp className="h-4 w-4 text-white/20" />
      </div>
      <div className="text-2xl font-extrabold text-white">{stat.value}</div>
      <div className="text-[11px] text-white/40 mt-0.5">{stat.label}</div>
      <div className="text-[10px] text-emerald-400 font-semibold mt-1">{stat.sub}</div>
    </motion.div>
  );
}

function SubjectProgress({ subject, idx }) {
  const Icon = subject.icon;
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.07 }}
      className="flex items-center gap-4 group"
    >
      <div className="h-8 w-8 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${subject.color}20`, boxShadow: `0 0 12px ${subject.color}30` }}>
        <Icon className="h-4 w-4" style={{ color: subject.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs font-semibold text-white/80 truncate">{subject.name}</span>
          <span className="text-xs font-bold ml-2 flex-shrink-0"
            style={{ color: subject.color }}>{subject.grade} · {subject.pct}%</span>
        </div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${subject.pct}%` }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 + idx * 0.07 }}
            className="h-full rounded-full relative"
            style={{ background: `linear-gradient(90deg, ${subject.color}99, ${subject.color})` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-white shadow-lg" />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

function TaskItem({ task, idx, onToggle }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.06 }}
      className="flex items-center gap-3 group cursor-pointer"
      onClick={() => onToggle(idx)}
    >
      <button className="flex-shrink-0 transition-transform group-hover:scale-110">
        {task.done
          ? <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
          : <Circle className={`h-4.5 w-4.5 ${task.urgent ? "text-amber-400" : "text-white/30"}`} />
        }
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-xs font-medium truncate ${task.done ? "line-through text-white/30" : "text-white/80"}`}>
          {task.title}
        </p>
        <p className={`text-[10px] mt-0.5 ${task.urgent && !task.done ? "text-amber-400 font-semibold" : "text-white/30"}`}>
          {task.due}
        </p>
      </div>
      {task.urgent && !task.done && (
        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-bold uppercase tracking-widest">
          Due Soon
        </span>
      )}
    </motion.div>
  );
}

function AITipWidget() {
  const [tipIdx, setTipIdx] = useState(0);
  const [typing, setTyping] = useState(true);
  const [displayed, setDisplayed] = useState("");
  const tip = AI_TIPS[tipIdx];

  useEffect(() => {
    setTyping(true);
    setDisplayed("");
    let i = 0;
    const iv = setInterval(() => {
      setDisplayed(tip.slice(0, i + 1));
      i++;
      if (i >= tip.length) { clearInterval(iv); setTyping(false); }
    }, 18);
    return () => clearInterval(iv);
  }, [tipIdx, tip]);

  return (
    <div className="glass rounded-2xl border border-violet-500/20 p-5 bg-gradient-to-br from-violet-500/10 to-transparent">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-[0_0_16px_rgba(139,92,246,0.5)]">
            <Brain className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-xs font-bold text-violet-300 uppercase tracking-widest">AI Study Coach</span>
        </div>
        <div className="flex gap-1">
          {AI_TIPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setTipIdx(i)}
              className={`h-1.5 rounded-full transition-all ${i === tipIdx ? "w-5 bg-violet-400" : "w-1.5 bg-white/20"}`}
            />
          ))}
        </div>
      </div>
      <p className="text-sm text-white/70 leading-relaxed min-h-[48px]">
        {displayed}
        {typing && <span className="inline-block w-0.5 h-3.5 bg-violet-400 ml-0.5 animate-pulse align-middle" />}
      </p>
      <button
        onClick={() => setTipIdx((i) => (i + 1) % AI_TIPS.length)}
        className="mt-3 text-[11px] text-violet-400 hover:text-violet-300 font-semibold flex items-center gap-1 transition-colors"
      >
        <Lightbulb className="h-3 w-3" /> Next Insight
      </button>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

import { api } from "../api/client.js";

export default function StudentPortal() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // Library state
  const [activeTab, setActiveTab]           = useState("all");
  const [searchQuery, setSearchQuery]       = useState("");
  const [selectedResource, setSelectedResource] = useState(null);
  const [downloadState, setDownloadState]   = useState("idle");
  const [viewResource, setViewResource]     = useState(false);

  // UI state
  const [tasks, setTasks]                   = useState(UPCOMING);
  const [activeSection, setActiveSection]   = useState("overview"); // overview | library
  const [libExpanded, setLibExpanded]       = useState(false);
  const [earnedXP, setEarnedXP]             = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/student/summary");
        setSummary(data);
      } catch (err) {
        // Fallback for demo if no link exists
        console.log("No student link found, showing demo data");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Compute dynamic stats if summary is available
  const currentStudent = summary ? {
    name: summary.student.name,
    level: STUDENT.level,
    xp: STUDENT.xp,
    xpNext: STUDENT.xpNext,
    streak: STUDENT.streak,
    gpa: Number(summary.grade_records.reduce((acc, r) => acc + (parseFloat(r.gpa) || 0), 0) / (summary.grade_records.length || 1)).toFixed(1),
    rank: STUDENT.rank,
    badges: STUDENT.badges,
  } : STUDENT;

  const currentStats = summary ? [
    { label: "Current GPA",    value: currentStudent.gpa,  sub: `${summary.grade_records.length} records`,   color: "from-emerald-500 to-teal-500",   icon: Trophy,    glow: "rgba(16,185,129,0.3)" },
    { label: "Study Streak",   value: "7d",   sub: "Keep it going!",   color: "from-amber-500 to-orange-500",   icon: Flame,     glow: "rgba(245,158,11,0.3)" },
    { label: "XP Points",      value: "2340", sub: "660 to Level 13",  color: "from-violet-500 to-purple-500",  icon: Zap,       glow: "rgba(139,92,246,0.3)" },
    { label: "Class Rank",     value: "#4",   sub: "Top 15%",          color: "from-sky-500 to-cyan-500",       icon: Star,      glow: "rgba(14,165,233,0.3)" },
  ] : STATS;

  const currentSubjects = useMemo(() => {
    if (!summary || !summary.grade_records.length) return SUBJECTS;
    const map = {};
    summary.grade_records.forEach((r) => {
      if (!map[r.subject]) map[r.subject] = { sum: 0, count: 0, grade: r.grade };
      const m = parseFloat(r.marks) || 0;
      const t = parseFloat(r.total) || 100;
      map[r.subject].sum += (m / t) * 100;
      map[r.subject].count++;
    });
    const colors = ["#10b981", "#0ea5e9", "#8b5cf6", "#f59e0b", "#f43f5e"];
    const icons = [Atom, Cpu, FlaskConical, BookMarked, Globe2];
    return Object.entries(map).map(([name, val], i) => ({
      name,
      pct: Math.round(val.sum / val.count),
      color: colors[i % colors.length],
      icon: icons[i % icons.length],
      grade: val.grade
    }));
  }, [summary]);

  const handleDownload = () => {
    if (downloadState === "done") { setViewResource(true); return; }
    if (downloadState !== "idle") return;
    setDownloadState("downloading");
    setTimeout(() => setDownloadState("done"), 2000);
  };

  const handleResourceOpen = (item) => {
    setSelectedResource(item);
    setDownloadState("idle");
    setViewResource(false);
    // XP pop
    setEarnedXP(`+${item.xp} XP`);
    setTimeout(() => setEarnedXP(null), 2200);
  };

  const toggleTask = (idx) => {
    setTasks((prev) => prev.map((t, i) => i === idx ? { ...t, done: !t.done } : t));
  };

  const filteredResources = RESOURCES.filter((res) => {
    const matchTab    = activeTab === "all" || res.type === activeTab;
    const matchSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        res.tags.join(" ").toLowerCase().includes(searchQuery.toLowerCase());
    return matchTab && matchSearch;
  });

  const visibleResources = libExpanded ? filteredResources : filteredResources.slice(0, 3);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="h-10 w-10 rounded-full border-4 border-sky-500/20 border-t-sky-500 animate-spin" />
        <p className="text-sky-400/60 font-medium animate-pulse">Syncing your records...</p>
      </div>
    );
  }

  return (
    <div className="min-h-full space-y-6 relative pb-10">

      {/* ── XP Pop Toast ── */}
      <AnimatePresence>
        {earnedXP && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.8 }}
            className="fixed bottom-8 right-8 z-[200] flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white px-5 py-3 rounded-2xl shadow-[0_0_30px_rgba(139,92,246,0.5)] font-bold text-sm"
          >
            <Zap className="h-4 w-4 text-yellow-300" />
            {earnedXP} earned
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════════════════════════════════════════════════════
          HERO BANNER
      ════════════════════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-sky-500/20 bg-gradient-to-br from-[#060a10] via-[#0c1424] to-[#0a0f1e] p-7 shadow-[0_0_60px_rgba(14,165,233,0.08)]"
      >
        {/* Background glows */}
        <div className="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />
        <div className="absolute top-0 right-32 h-px w-48 bg-gradient-to-r from-transparent via-sky-500/40 to-transparent" />

        <div className="relative z-10 flex flex-col md:flex-row gap-6 justify-between">
          {/* Left: identity */}
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center shadow-[0_0_30px_rgba(14,165,233,0.5)] text-2xl font-black text-white">
                {currentStudent.name.charAt(0)}
              </div>
              <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-400 border-2 border-[#060a10] shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            </div>
            <div>
              <p className="text-[11px] text-sky-400/70 font-bold uppercase tracking-widest mb-0.5">Student Portal</p>
              <h1 className="text-2xl font-extrabold text-white leading-none">Welcome, {currentStudent.name.split(" ")[0]}!</h1>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                {currentStudent.badges.map((b) => (
                  <span key={b} className="text-[10px] px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-white/60 font-medium">
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: XP + streak */}
          <div className="flex flex-col gap-3 min-w-[240px]">
            <XPBar xp={currentStudent.xp} xpNext={currentStudent.xpNext} level={currentStudent.level} />
            <div className="flex gap-3">
              <div className="flex-1 flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
                <Flame className="h-4 w-4 text-amber-400" />
                <span className="text-xs text-amber-300 font-bold">{currentStudent.streak}-Day Streak</span>
              </div>
              <div className="flex-1 flex items-center gap-2 bg-sky-500/10 border border-sky-500/20 rounded-xl px-3 py-2">
                <Target className="h-4 w-4 text-sky-400" />
                <span className="text-xs text-sky-300 font-bold">Rank #{currentStudent.rank}</span>
              </div>
            </div>
            {/* Section tabs */}
            <div className="flex gap-2 mt-1">
              {[
                { id: "overview", label: "Overview",       icon: BarChart3 },
                { id: "library",  label: "Digital Library",icon: LibraryIcon },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveSection(id)}
                  className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-xl transition-all ${
                    activeSection === id
                      ? "bg-sky-500 text-white shadow-[0_0_16px_rgba(14,165,233,0.4)]"
                      : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ════════════════════════════════════════════════════════
          OVERVIEW SECTION
      ════════════════════════════════════════════════════════ */}
      <AnimatePresence mode="wait">
        {activeSection === "overview" && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Stats row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {currentStats.map((s, i) => <StatCard key={s.label} stat={s} idx={i} />)}
            </div>

            {/* Middle row: Subject progress + Tasks + AI Tip */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

              {/* Subject Performance */}
              <div className="lg:col-span-1 glass rounded-2xl border border-white/10 p-5">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                  <Layers className="h-4 w-4 text-sky-400" /> Subject Performance
                </h3>
                <div className="space-y-4">
                  {currentSubjects.map((s, i) => <SubjectProgress key={s.name} subject={s} idx={i} />)}
                </div>
              </div>

              {/* Upcoming Tasks */}
              <div className="glass rounded-2xl border border-white/10 p-5">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-amber-400" /> Upcoming Tasks
                </h3>
                <div className="space-y-3.5">
                  {tasks.map((t, i) => <TaskItem key={i} task={t} idx={i} onToggle={toggleTask} />)}
                </div>
                <div className="mt-4 text-center">
                  <span className="text-[10px] text-white/20 font-mono">
                    {tasks.filter(t => t.done).length}/{tasks.length} completed
                  </span>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden mt-1.5">
                    <motion.div
                      animate={{ width: `${(tasks.filter(t=>t.done).length/tasks.length)*100}%` }}
                      transition={{ duration: 0.5 }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                    />
                  </div>
                </div>
              </div>

              {/* AI Tip + Activity Feed */}
              <div className="flex flex-col gap-4">
                <AITipWidget />

                {/* Recent Activity */}
                <div className="glass rounded-2xl border border-white/10 p-5 flex-1">
                  <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                    <Activity className="h-4 w-4 text-teal-400" /> Recent Activity
                  </h3>
                  <div className="space-y-3">
                    {ACTIVITY.map((a, i) => {
                      const Icon = a.icon;
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex items-start gap-2.5"
                        >
                          <div className="h-6 w-6 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Icon className={`h-3 w-3 ${a.color}`} />
                          </div>
                          <div>
                            <p className="text-[11px] text-white/60 leading-snug">{a.text}</p>
                            <p className="text-[9px] text-white/25 mt-0.5 font-mono">{a.time}</p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick access to Library — teaser cards */}
            <div className="glass rounded-2xl border border-white/10 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <LibraryIcon className="h-4 w-4 text-teal-400" /> Featured Resources
                </h3>
                <button
                  onClick={() => setActiveSection("library")}
                  className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1 transition-colors"
                >
                  View All <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {RESOURCES.slice(0, 3).map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }}
                      onClick={() => { setActiveSection("library"); handleResourceOpen(item); }}
                      className={`relative overflow-hidden rounded-xl border border-white/10 p-4 cursor-pointer group hover:border-white/20 transition-all bg-gradient-to-br ${item.color}`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <Icon className={`h-5 w-5 ${item.textColor}`} />
                        <span className="text-[10px] font-mono text-white/30 uppercase">{item.format}</span>
                      </div>
                      <p className="text-xs font-semibold text-white/80 group-hover:text-white transition-colors leading-snug">{item.title}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[9px] text-white/25">{item.views} views</span>
                        <span className="text-[9px] text-violet-400 font-bold">+{item.xp} XP</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* ════════════════════════════════════════════════════════
            DIGITAL LIBRARY SECTION
        ════════════════════════════════════════════════════════ */}
        {activeSection === "library" && (
          <motion.div
            key="library"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {/* Library Header */}
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-xl font-bold text-white">
                  <LibraryIcon className="h-5 w-5 text-teal-400" />
                  Computer Science Nexus
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-400 border border-teal-500/20 font-semibold uppercase tracking-widest">
                    AI-Curated
                  </span>
                </h2>
                <p className="text-sm text-white/40 mt-0.5">
                  Earn XP for every resource you access · {RESOURCES.length} resources available
                </p>
              </div>
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search resources, tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-9 pr-10 text-sm focus:outline-none focus:border-teal-500/50 transition text-white placeholder-white/25 backdrop-blur-md"
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 hover:bg-white/10 rounded-lg text-white/30 transition">
                  <Filter className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Categories */}
            <div className="flex overflow-x-auto pb-1 gap-2 scrollbar-hide">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === cat.id
                      ? "bg-teal-500 text-white shadow-[0_0_16px_rgba(20,184,166,0.4)]"
                      : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white border border-white/10"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Resource Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {visibleResources.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      layout
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.92, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.22, delay: i * 0.04 }}
                      onClick={() => handleResourceOpen(item)}
                      className="relative overflow-hidden rounded-2xl glass border border-white/10 p-5 flex flex-col group cursor-pointer hover:border-teal-500/30 hover:shadow-[0_0_30px_rgba(20,184,166,0.08)] transition-all duration-300"
                    >
                      {/* glow orb */}
                      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${item.color} rounded-full blur-3xl -mr-12 -mt-12 opacity-40 group-hover:opacity-70 transition-opacity`} />

                      {/* XP badge */}
                      <div className="absolute top-3 right-3 text-[9px] px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/20 font-bold font-mono z-10">
                        +{item.xp} XP
                      </div>

                      <div className="flex items-center gap-3 mb-3 relative z-10">
                        <div className={`p-2.5 rounded-xl bg-white/5 ${item.textColor}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="text-[10px] font-mono bg-black/30 px-2 py-0.5 rounded-md text-white/40 border border-white/5 uppercase tracking-wider">
                          {item.format}
                        </span>
                      </div>

                      <h3 className="text-[15px] font-bold text-white mb-2 relative z-10 group-hover:text-teal-300 transition-colors leading-snug">
                        {item.title}
                      </h3>

                      <div className="flex flex-wrap gap-1 mb-4 relative z-10">
                        {item.tags.map((tag) => (
                          <span key={tag} className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/50">
                            {tag}
                          </span>
                        ))}
                      </div>

                      <p className="text-[11px] text-white/30 leading-relaxed flex-1 line-clamp-2 relative z-10">
                        {item.content}
                      </p>

                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5 relative z-10">
                        <span className="text-[10px] text-white/25 font-mono">{item.views} accesses</span>
                        <button className={`flex items-center gap-1 text-xs font-semibold ${item.textColor} group-hover:translate-x-1 transition-transform`}>
                          Access <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {filteredResources.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center p-14 text-white/30">
                  <LibraryIcon className="h-12 w-12 mb-3 opacity-30" />
                  <p className="text-sm">No resources found for "{searchQuery}"</p>
                </div>
              )}
            </div>

            {/* Expand / Collapse */}
            {filteredResources.length > 3 && (
              <div className="flex justify-center">
                <button
                  onClick={() => setLibExpanded((v) => !v)}
                  className="flex items-center gap-2 text-xs font-semibold text-white/40 hover:text-white/70 bg-white/5 hover:bg-white/10 border border-white/10 px-5 py-2.5 rounded-xl transition-all"
                >
                  {libExpanded
                    ? <><ChevronUp className="h-3.5 w-3.5" /> Show Less</>
                    : <><ChevronDown className="h-3.5 w-3.5" /> Show {filteredResources.length - 3} More Resources</>
                  }
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════════════════════════════════════════════════════
          RESOURCE DETAIL MODAL
      ════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {selectedResource && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xl"
            onClick={() => setSelectedResource(null)}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 16 }}
              transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full bg-[#080c14] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col transition-all duration-500 ${
                viewResource ? "max-w-5xl h-[92vh]" : "max-w-2xl max-h-[88vh]"
              }`}
            >
              {/* Glow */}
              <div className={`absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl ${selectedResource.color} rounded-full blur-[100px] opacity-30 pointer-events-none`} />
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

              {/* Header */}
              <div className="flex items-center justify-between p-6 relative z-10">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-2xl bg-white/5 border border-white/10 ${selectedResource.textColor}`}>
                    <selectedResource.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">{selectedResource.title}</h2>
                    <p className="text-xs text-white/40 font-mono flex items-center gap-2 mt-0.5">
                      <span className="uppercase border border-white/10 px-1.5 py-0.5 rounded bg-white/5">{selectedResource.format}</span>
                      <span>·</span>
                      <span>{selectedResource.author}</span>
                      <span className="text-violet-400 font-bold">· Earn +{selectedResource.xp} XP</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => { setSelectedResource(null); setDownloadState("idle"); setViewResource(false); }}
                  className="p-2 text-white/30 hover:text-white hover:bg-white/10 rounded-xl transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Body */}
              <div className="px-6 pb-2 overflow-y-auto flex-1 custom-scrollbar relative z-10 flex flex-col">
                {viewResource ? (
                  <div className="flex-1 flex flex-col min-h-[50vh]">
                    {selectedResource.format === "pdf" && <iframe src={selectedResource.url} className="w-full flex-1 rounded-2xl bg-white" title={selectedResource.title} />}
                    {selectedResource.format === "mp4" && <video src={selectedResource.url} controls autoPlay className="w-full flex-1 rounded-2xl border border-white/10 bg-black outline-none" />}
                    {selectedResource.format === "youtube" && <iframe src={selectedResource.url} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="w-full flex-1 rounded-2xl border border-white/10 bg-black" title={selectedResource.title} />}
                    {selectedResource.format === "audio" && (
                      <div className="flex-1 flex flex-col items-center justify-center bg-black/30 rounded-2xl border border-white/10 p-10">
                        <div className="w-28 h-28 mb-6 rounded-full border-4 border-sky-500/30 border-t-sky-400 animate-spin flex items-center justify-center">
                          <Headphones className="h-10 w-10 text-sky-400 animate-pulse" />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-6">{selectedResource.title}</h3>
                        <audio src={selectedResource.url} controls autoPlay className="w-full max-w-md" />
                      </div>
                    )}
                    {selectedResource.format === "webgl" && <iframe src={selectedResource.url} className="w-full flex-1 rounded-2xl border border-white/10" title={selectedResource.title} />}
                  </div>
                ) : (
                  <>
                    {["webgl","mp4","youtube"].includes(selectedResource.format) && (
                      <div
                        onClick={handleDownload}
                        className="w-full h-44 bg-black/50 border border-white/10 rounded-2xl mb-5 flex flex-col items-center justify-center group cursor-pointer hover:border-teal-500/30 transition relative overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                        <motion.div
                          whileHover={{ scale: 1.15 }}
                          className="relative z-10 h-14 w-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-sm"
                        >
                          <Play className="h-6 w-6 text-white ml-0.5" />
                        </motion.div>
                        <p className="relative z-10 text-[10px] text-white/40 font-mono tracking-widest mt-3 uppercase">
                          {selectedResource.format === "webgl" ? "Initializing WebGL Renderer" : "Buffering Holographic Stream"}
                        </p>
                      </div>
                    )}

                    {/* Resource info */}
                    <div className="glass rounded-2xl border border-white/5 p-4 mb-4">
                      <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-emerald-400" /> Intel Summary
                      </h3>
                      <p className="text-sm text-white/60 leading-relaxed">{selectedResource.content}</p>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {selectedResource.tags.map((tag) => (
                        <span key={tag} className={`text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 ${selectedResource.textColor}`}>
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* XP reward preview */}
                    <div className="flex items-center gap-3 bg-violet-500/10 border border-violet-500/20 rounded-xl p-3 mb-2">
                      <Zap className="h-4 w-4 text-violet-400 flex-shrink-0" />
                      <p className="text-xs text-violet-300">
                        Complete this resource to earn <span className="font-bold">+{selectedResource.xp} XP</span> and progress toward Level {STUDENT.level + 1}
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-white/5 bg-black/20 flex justify-end gap-3 relative z-10">
                <button
                  onClick={() => { setSelectedResource(null); setDownloadState("idle"); setViewResource(false); }}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-white/50 hover:text-white hover:bg-white/5 transition"
                >
                  Close
                </button>
                <button
                  onClick={handleDownload}
                  disabled={downloadState === "downloading" || viewResource}
                  className={`px-5 py-2 rounded-xl text-sm font-semibold transition border flex items-center gap-2 ${
                    downloadState === "idle"
                      ? "bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 border-teal-500/30"
                      : downloadState === "downloading"
                      ? "bg-sky-500/20 text-sky-400 border-sky-500/30 cursor-wait"
                      : downloadState === "done" && !viewResource
                      ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border-emerald-500/30 cursor-pointer"
                      : "bg-white/5 text-white/30 border-white/5 cursor-not-allowed"
                  }`}
                >
                  {downloadState === "idle" && <><Download className="h-4 w-4" /> Access Resource</>}
                  {downloadState === "downloading" && <><span className="w-4 h-4 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin" /> Loading...</>}
                  {downloadState === "done" && !viewResource && <><Sparkles className="h-4 w-4" /> Open Now</>}
                  {downloadState === "done" && viewResource && <><CheckCircle2 className="h-4 w-4" /> Active</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
