import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Library as LibraryIcon, 
  Search, 
  BookOpen, 
  Video, 
  Boxes, 
  Headphones, 
  FileText,
  Sparkles,
  ChevronRight,
  Filter,
  X,
  Play,
  Download
} from "lucide-react";

// advanced unique mock data centered on Computer Science
const CATEGORIES = [
  { id: "all", label: "All Repository" },
  { id: "modules", label: "Interactive 3D Modules" },
  { id: "ai", label: "AI Generated Guides" },
  { id: "video", label: "Holographic Lectures" },
  { id: "pdf", label: "Classic eBooks" },
];

const RESOURCES = [
  {
    id: 101,
    title: "Neural Networks Visualization",
    type: "modules",
    format: "webgl",
    icon: Boxes,
    color: "from-cyan-500/20 to-blue-500/10",
    textColor: "text-cyan-400",
    tags: ["Computer Science", "AI", "Interactive"],
    views: "12.4k",
    content: "This 3D interactive module guides you through the weights and biases of a multi-layer perceptron. Drag nodes to see real-time gradient updates and backpropagation animations directly in your browser. Perfect for visualizing tensor structures.",
    author: "GradeFlow Interactive Lab",
    url: "https://playground.tensorflow.org/"
  },
  {
    id: 102,
    title: "Advanced React Patterns",
    type: "ai",
    format: "pdf",
    icon: Sparkles,
    color: "from-emerald-500/20 to-green-500/10",
    textColor: "text-emerald-400",
    tags: ["Computer Science", "Web Dev", "AI"],
    views: "8.5k",
    content: "AI-generated synthesis of modern React patterns: Custom Hooks, Context API closures, and concurrent rendering. This document is automatically updated daily by the GradeFlow AI based on the latest React core releases on Github.",
    author: "GradeFlow AI Engine",
    url: "/resources/react-patterns.html"
  },
  {
    id: 103,
    title: "Data Structures & Algorithms",
    type: "video",
    format: "youtube",
    icon: Video,
    color: "from-amber-500/20 to-orange-500/10",
    textColor: "text-amber-400",
    tags: ["Computer Science", "Algorithms", "Lecture"],
    views: "22.1k",
    content: "A full 4-hour holographic lecture series covering Big O notation, Trees, Graphs, and Dynamic Programming. Click play to project the professor's whiteboard into your AR headset.",
    author: "Prof. Alan Turing Institute",
    url: "https://www.youtube.com/embed/RBSGKlAvoiM?autoplay=1"
  },
  {
    id: 104,
    title: "Python 101: Syntax & Data Types",
    type: "pdf",
    format: "pdf",
    icon: BookOpen,
    color: "from-amber-500/20 to-pink-500/10",
    textColor: "text-amber-500",
    tags: ["Computer Science", "Python", "Basics"],
    views: "15.4k",
    content: "The foundational textbook for starting your Python 3 journey. Learn about lists, dictionaries, tuples, loops, and basic file I/O operations through interactive REPL examples embedded in the text.",
    author: "Guido's Academy",
    url: "/resources/python-101.html"
  },
  {
    id: 105,
    title: "Binaural Focus: Coding Sprints",
    type: "modules",
    format: "audio",
    icon: Headphones,
    color: "from-sky-500/20 to-blue-500/10",
    textColor: "text-sky-500",
    tags: ["Wellness", "Audio", "Productivity"],
    views: "44k",
    content: "A perfectly tuned 40Hz binaural beat designed to drop you into a deep flow state for extended coding sessions. Recommended to be listened to at 60% volume with noise-canceling headphones.",
    author: "NeuroTech Labs",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 106,
    title: "Systems Programming with C",
    type: "pdf",
    format: "pdf",
    icon: FileText,
    color: "from-slate-500/20 to-gray-500/10",
    textColor: "text-slate-400",
    tags: ["Computer Science", "Low-Level", "C"],
    views: "3.2k",
    content: "Understand memory management, pointers, malloc/free, and manual garbage collection. This guide bridges the gap between high-level logic and hardware execution. Beware of segfaults!",
    author: "Kernel Devs Syndicate",
    url: "/resources/c-programming.html"
  }
];

export default function Library() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedResource, setSelectedResource] = useState(null);
  const [downloadState, setDownloadState] = useState("idle"); // idle, downloading, done
  const [viewResource, setViewResource] = useState(false);

  const handleDownload = () => {
    if (downloadState === "done") {
      setViewResource(true);
      return;
    }
    if (downloadState !== "idle") return;
    setDownloadState("downloading");
    setTimeout(() => {
      setDownloadState("done");
    }, 2000); // 2 second transfer sync
  };

  const filteredResources = RESOURCES.filter(res => {
    const matchesTab = activeTab === "all" || res.type === activeTab;
    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          res.tags.join(" ").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-6 flex flex-col h-full relative">
      {/* Header section with futuristic search */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <LibraryIcon className="h-7 w-7 text-accent-teal" />
            Computer Science Nexus
          </h1>
          <p className="text-sm text-slate-800 dark:text-white/60">An advanced, AI-curated multimedia repository.</p>
        </div>
        
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-800 dark:text-white/40" />
          </div>
          <input 
            type="text" 
            placeholder="Search the nexus..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-none focus:border-accent-teal transition text-slate-800 dark:text-white placeholder-white/30 backdrop-blur-md"
          />
          <div className="absolute inset-y-0 right-0 pr-2 flex items-center">
            <button className="p-1.5 hover:bg-white border-slate-100 dark:bg-white/10 rounded-lg text-slate-800 dark:text-white/40 transition">
              <Filter className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Categories / Navigation */}
      <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveTab(cat.id)}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === cat.id 
                ? "bg-white/15 text-slate-800 dark:text-white shadow-[0_0_15px_rgba(255,255,255,0.1)]" 
                : "bg-white/80 dark:bg-white/5 text-slate-800 dark:text-white/60 hover:bg-white hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid of Resources */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 flex-1 pb-4">
        <AnimatePresence mode="popLayout">
          {filteredResources.map((item, i) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ duration: 0.25, delay: i * 0.05 }}
              key={item.id}
              onClick={() => {
                setSelectedResource(item);
                setDownloadState("idle");
                setViewResource(false);
              }}
              className={`relative overflow-hidden rounded-2xl glass p-5 flex flex-col justify-between group cursor-pointer hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-200 dark:border-white/10 transition-all`}
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${item.color} rounded-full blur-3xl -mr-10 -mt-10 opacity-50 group-hover:opacity-80 transition-opacity`} />
              
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-white/80 dark:bg-white/5 backdrop-blur-md ${item.textColor}`}>
                    <item.icon className="h-6 w-6" />
                  </div>
                  <span className="text-xs font-mono bg-slate-100 dark:bg-black/30 px-2 py-1 rounded-md text-slate-800 dark:text-white/50 border border-slate-200 dark:border-white/5 uppercase tracking-wider backdrop-blur-sm">
                    {item.format}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/60 transition-all">
                  {item.title}
                </h3>
                <div className="flex flex-wrap gap-1 mb-4">
                  {item.tags.map(tag => (
                    <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-white border-slate-100 dark:bg-white/10 text-slate-800 dark:text-white/70">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between mt-4 text-sm border-t border-slate-200 dark:border-white/5 pt-3 relative z-10">
                <span className="text-slate-800 dark:text-white/40 flex items-center gap-1">
                 {item.views} accesses
                </span>
                <button className="flex items-center gap-1 text-accent-teal hover:text-slate-800 dark:text-white transition group-hover:translate-x-1 font-semibold">
                  Access <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {filteredResources.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center p-12 text-slate-800 dark:text-white/40">
            <LibraryIcon className="h-12 w-12 mb-4 opacity-50" />
            <p>No resources match your current matrix search.</p>
          </div>
        )}
      </div>

      {/* Advanced Reading Modal */}
      <AnimatePresence>
        {selectedResource && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
            onClick={() => setSelectedResource(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full bg-[#0f111a] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-500 ease-in-out ${viewResource ? 'max-w-5xl h-[90vh]' : 'max-w-2xl max-h-[85vh]'}`}
            >
              {/* Dynamic glowing background element inside modal */}
              <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl ${selectedResource.color} rounded-full blur-[80px] opacity-40 pointer-events-none`} />

              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-white/10 relative z-10">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl bg-white/80 dark:bg-white/5 backdrop-blur-md ${selectedResource.textColor}`}>
                    <selectedResource.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white">{selectedResource.title}</h2>
                    <p className="text-sm text-slate-800 dark:text-white/50 font-mono flex items-center gap-2 mt-1">
                      <span className="uppercase border border-slate-200 dark:border-white/10 px-1.5 rounded bg-white/80 dark:bg-white/5">{selectedResource.format}</span>
                      <span>By {selectedResource.author}</span>
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setSelectedResource(null);
                    setDownloadState("idle");
                    setViewResource(false);
                  }}
                  className="p-2 text-slate-800 dark:text-white/50 hover:bg-white border-slate-100 dark:bg-white/10 hover:text-slate-800 dark:text-white rounded-full transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Body Content area */}
              <div className="p-6 overflow-y-auto flex-1 text-slate-800 dark:text-white/80 leading-relaxed font-light relative z-10 custom-scrollbar flex flex-col">
                
                {viewResource ? (
                  <div className="flex-1 w-full flex flex-col min-h-[50vh] animate-in fade-in duration-500">
                    {selectedResource.format === "pdf" && (
                      <iframe src={selectedResource.url} className="w-full flex-1 rounded-xl bg-white" title={selectedResource.title} />
                    )}
                    {selectedResource.format === "mp4" && (
                      <video src={selectedResource.url} controls autoPlay className="w-full flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-black outline-none" />
                    )}
                    {selectedResource.format === "youtube" && (
                      <iframe src={selectedResource.url} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="w-full flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-black" title={selectedResource.title} />
                    )}
                    {selectedResource.format === "audio" && (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-200 dark:bg-black/40 rounded-xl border border-slate-200 dark:border-white/10 p-8">
                         <div className="w-32 h-32 mb-8 rounded-full border-4 border-sky-500/30 border-t-sky-500 animate-spin flex items-center justify-center">
                            <Headphones className="h-10 w-10 text-sky-500 animate-pulse" />
                         </div>
                         <h3 className="text-xl font-bold mb-6">{selectedResource.title}</h3>
                         <audio src={selectedResource.url} controls autoPlay className="w-full max-w-md" />
                      </div>
                    )}
                    {selectedResource.format === "webgl" && (
                      <iframe src={selectedResource.url} className="w-full flex-1 rounded-xl border border-slate-200 dark:border-white/10" title={selectedResource.title} />
                    )}
                  </div>
                ) : (
                  <>
                    {/* Simulated Loading/Execution state for interactive modules */}
                    {(selectedResource.format === "webgl" || selectedResource.format === "mp4" || selectedResource.format === "youtube") && (
                      <div 
                        onClick={handleDownload}
                        className="w-full h-48 bg-slate-200 dark:bg-black/40 border border-slate-200 dark:border-white/20 rounded-xl mb-6 flex items-center justify-center group overflow-hidden relative cursor-pointer hover:border-slate-300 transition shadow-inner"
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                        <Play className="h-12 w-12 text-slate-800 dark:text-white/50 group-hover:text-slate-800 dark:text-white group-hover:scale-110 transition duration-300 z-20" />
                        <div className="absolute bottom-4 left-4 z-20 text-xs text-slate-800 dark:text-white/60 font-mono tracking-widest">
                          {selectedResource.format === "webgl" ? "INITIALIZING WEBGL RENDERER..." : "BUFFERING HOLOGRAPHIC STREAM..."}
                        </div>
                      </div>
                    )}
                    
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-accent-emerald" /> 
                      Intel Summary
                    </h3>
                    <p className="mb-6 text-[15px]">{selectedResource.content}</p>

                    <div className="flex flex-wrap gap-2 mb-2">
                        {selectedResource.tags.map(tag => (
                          <span key={tag} className="text-xs px-3 py-1 rounded-full bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white/70">
                            #{tag}
                          </span>
                        ))}
                    </div>
                  </>
                )}
              </div>

              {/* Footer action bar */}
              <div className="p-4 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 flex justify-end gap-3 relative z-10">
                <button 
                  onClick={() => {
                    setSelectedResource(null);
                    setDownloadState("idle");
                    setViewResource(false);
                  }}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-800 dark:text-white/60 hover:text-slate-800 dark:text-white hover:bg-white/80 dark:bg-white/5 transition"
                >
                  Close
                </button>
                <button 
                  onClick={handleDownload}
                  disabled={downloadState === "downloading" || viewResource}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition border flex items-center gap-2 shadow-[0_0_15px_rgba(255,255,255,0.05)] ${
                    downloadState === "idle" 
                      ? "bg-white dark:bg-white/10 text-slate-800 dark:text-white hover:bg-white/80 dark:hover:bg-white/20 border-slate-200 dark:border-white/10" 
                      : downloadState === "downloading"
                      ? "bg-accent-teal/20 text-accent-teal border-accent-teal/30 cursor-wait"
                      : downloadState === "done" && !viewResource
                      ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border-emerald-500/30 cursor-pointer"
                      : "bg-white/80 dark:bg-white/5 text-slate-800 dark:text-white/40 border-slate-200 dark:border-white/5 cursor-not-allowed"
                  }`}
                >
                  {downloadState === "idle" && <><Download className="h-4 w-4" /> Download to Neural Link</>}
                  {downloadState === "downloading" && <>
                    <span className="w-4 h-4 border-2 border-accent-teal/30 border-t-accent-teal rounded-full animate-spin"></span> 
                    Transferring Data...
                  </>}
                  {downloadState === "done" && !viewResource && <><Sparkles className="h-4 w-4" /> Link Synchronized - Open</>}
                  {downloadState === "done" && viewResource && <><Sparkles className="h-4 w-4" /> Connection Active</>}
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
