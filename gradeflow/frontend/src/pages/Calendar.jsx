import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, 
  MapPin, Clock, Users, BookOpen, AlertCircle, Plus, X
} from "lucide-react";
import { api } from "../api/client.js";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const TYPE_CONFIG = {
   exam: { color: "bg-amber-500/20 text-amber-500 border-amber-500/30", icon: AlertCircle },
   meeting: { color: "bg-sky-500/20 text-sky-500 border-sky-500/30", icon: Users },
   class: { color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30", icon: BookOpen },
   deadline: { color: "bg-amber-500/20 text-amber-400 border-amber-500/30", icon: Clock },
   event: { color: "bg-teal-500/20 text-teal-500 border-teal-500/30", icon: CalendarIcon }
};

function AddEventModal({ open, onClose, onSave, selectedDateISO }) {
  const [title, setTitle] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [timeStr, setTimeStr] = useState("");
  const [type, setType] = useState("event");
  const [location, setLocation] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
     if (open) {
        setDateStr(selectedDateISO || new Date().toISOString().split('T')[0]);
        setTitle("");
        setTimeStr("");
        setType("event");
        setLocation("");
     }
  }, [open, selectedDateISO]);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !dateStr) {
       toast.error("Please fill required fields (Title & Date).");
       return;
    }
    setSubmitting(true);
    try {
      await api.post("/events", {
        title: title.trim(),
        date: dateStr,
        time: timeStr.trim(),
        type,
        location: location.trim()
      });
      toast.success("Event scheduled!");
      onSave();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create event");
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
            onSubmit={submit} className="glass w-full max-w-md space-y-6 p-7 border border-slate-200 dark:border-white/10 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-4">
              <h2 className="text-xl font-bold flex items-center gap-2 text-slate-800 dark:text-white">
                 <Plus className="h-5 w-5 text-sky-500" />
                 New Calendar Event
              </h2>
              <button type="button" className="text-slate-800 dark:text-white/50 hover:text-slate-800 dark:text-white" onClick={onClose}><X className="h-5 w-5" /></button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Event Title *</label>
                 <input className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-sky-500 px-4 py-3 text-sm outline-none text-slate-800 dark:text-white transition" placeholder="e.g. Final Exams" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Date *</label>
                    <input type="date" className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-sky-500 px-4 py-3 text-sm outline-none text-slate-800 dark:text-white transition [color-scheme:dark]" value={dateStr} onChange={(e) => setDateStr(e.target.value)} required />
                 </div>
                 <div>
                   <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Time</label>
                    <input className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-sky-500 px-4 py-3 text-sm outline-none text-slate-800 dark:text-white transition" placeholder="e.g. 10:00 AM" value={timeStr} onChange={(e) => setTimeStr(e.target.value)} />
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Event Type</label>
                    <select className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-sky-500 px-4 py-3 text-sm outline-none text-slate-800 dark:text-white transition appearance-none" value={type} onChange={(e) => setType(e.target.value)}>
                     <option value="event">General Event</option>
                     <option value="exam">Exam</option>
                     <option value="meeting">Meeting</option>
                     <option value="class">Class Session</option>
                     <option value="deadline">Deadline</option>
                   </select>
                 </div>
                 <div>
                   <label className="text-xs font-medium text-slate-800 dark:text-white/70 uppercase tracking-wide mb-1.5 block">Location</label>
                    <input className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:bg-white/80 focus:border-sky-500 px-4 py-3 text-sm outline-none text-slate-800 dark:text-white transition" placeholder="e.g. Room 302" value={location} onChange={(e) => setLocation(e.target.value)} />
                 </div>
              </div>
            </div>

            <motion.button whileTap={{ scale: 0.97 }} disabled={submitting} type="submit" className="w-full rounded-xl bg-sky-500 hover:bg-sky-500 py-3.5 text-sm font-bold text-white shadow-glow transition">
              {submitting ? "Saving..." : "Add to Calendar"}
            </motion.button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Calendar() {
  const [currentDateObj, setCurrentDateObj] = useState(new Date());
  const [selectedDateObj, setSelectedDateObj] = useState(new Date());
  
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/events");
      setEvents(res.data || []);
    } catch (err) {
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const currentMonth = currentDateObj.getMonth();
  const currentYear = currentDateObj.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  
  const realToday = new Date();
  
  const prevMonth = () => setCurrentDateObj(new Date(currentYear, currentMonth - 1, 1));
  const nextMonth = () => setCurrentDateObj(new Date(currentYear, currentMonth + 1, 1));
  const goToday = () => {
     setCurrentDateObj(new Date());
     setSelectedDateObj(new Date());
  };

  const padZero = (n) => n < 10 ? `0${n}` : n;

  // Group events by YYYY-MM-DD
  const eventsByDate = useMemo(() => {
     const map = {};
     events.forEach(e => {
        if (!map[e.date]) map[e.date] = [];
        const cfg = TYPE_CONFIG[e.type] || TYPE_CONFIG.event;
        map[e.date].push({ ...e, ...cfg });
     });
     return map;
  }, [events]);

  const blanks = Array.from({ length: firstDayOfMonth }, () => null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const totalSlots = [...blanks, ...days];

  const selectedDateISO = `${selectedDateObj.getFullYear()}-${padZero(selectedDateObj.getMonth() + 1)}-${padZero(selectedDateObj.getDate())}`;
  const selectedEvents = eventsByDate[selectedDateISO] || [];

  return (
    <div className="flex flex-col h-full overflow-hidden space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 relative z-10">
         <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-slate-800 dark:text-white">
               <CalendarIcon className="h-6 w-6 text-sky-500" />
               Global Schedule
            </h1>
            <p className="text-sm text-slate-800 dark:text-white/60">Manage all cohorts, deadlines, and faculty tasks dynamically.</p>
         </div>

         <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setModalOpen(true)}
            className="ripple inline-flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition"
         >
            <Plus className="h-4 w-4" />
            New Event
         </motion.button>
      </div>

      <div className="flex-1 flex flex-col xl:flex-row gap-6 relative z-10 overflow-hidden">
         {/* Calendar Grid Area */}
         <div className="flex-1 glass rounded-2xl border border-slate-200 dark:border-white/5 p-6 flex flex-col min-h-0 bg-gradient-to-br from-white/[0.02] to-transparent">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-8">
               <h2 className="text-2xl font-semibold text-slate-800 dark:text-white tracking-wide">
                  {MONTHS[currentMonth]} <span className="text-slate-800 dark:text-white/40 font-normal">{currentYear}</span>
               </h2>
               <div className="flex items-center gap-2">
                   <button onClick={prevMonth} className="p-2 rounded-lg bg-white/80 dark:bg-white/5 hover:bg-white text-slate-800 dark:text-white/70 transition border border-slate-200 dark:border-white/10">
                     <ChevronLeft className="h-5 w-5" />
                  </button>
                   <button onClick={goToday} className="px-4 py-2 rounded-lg bg-white/80 dark:bg-white/5 hover:bg-white text-slate-800 dark:text-white/70 text-sm font-medium transition border border-slate-200 dark:border-white/10">
                     Today
                  </button>
                   <button onClick={nextMonth} className="p-2 rounded-lg bg-white/80 dark:bg-white/5 hover:bg-white text-slate-800 dark:text-white/70 transition border border-slate-200 dark:border-white/10">
                     <ChevronRight className="h-5 w-5" />
                  </button>
               </div>
            </div>

            <div className="grid grid-cols-7 gap-4 mb-4">
               {WEEKDAYS.map((day, i) => (
                  <div key={day} className={`text-center text-xs font-semibold uppercase tracking-wider ${i === 0 || i === 6 ? 'text-slate-800 dark:text-white/30' : 'text-slate-800 dark:text-white/50'}`}>
                     {day}
                  </div>
               ))}
            </div>

            <div className="grid grid-cols-7 gap-3 xl:gap-4 flex-1">
               {totalSlots.map((day, idx) => {
                  if (day === null) {
                     return <div key={`blank-${idx}`} className="rounded-xl border border-dashed border-slate-200 dark:border-white/5 bg-white/[0.01]"></div>;
                  }

                  const isoFormat = `${currentYear}-${padZero(currentMonth + 1)}-${padZero(day)}`;
                  const isToday = day === realToday.getDate() && currentMonth === realToday.getMonth() && currentYear === realToday.getFullYear();
                  const isSelected = day === selectedDateObj.getDate() && currentMonth === selectedDateObj.getMonth() && currentYear === selectedDateObj.getFullYear();
                  const dayEvents = eventsByDate[isoFormat] || [];

                  return (
                     <motion.div 
                        key={isoFormat}
                        onClick={() => setSelectedDateObj(new Date(currentYear, currentMonth, day))}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.95 }}
                        className={`
                           relative flex flex-col p-2 rounded-xl border transition-all cursor-pointer min-h-[4.5rem] group
                           ${isSelected 
                              ? 'bg-sky-500/20 border-sky-500/50 shadow-[0_0_15px_rgba(99,102,241,0.2)]' 
                              : isToday 
                                 ? 'bg-white dark:bg-white/10 border-white/30 dark:border-white/30' 
                                 : 'bg-white/80 dark:bg-white/5 border-slate-200 dark:border-white/10 hover:bg-white'
                           }
                        `}
                     >
                        <span className={`text-sm font-medium ${isSelected ? 'text-indigo-300' : isToday ? 'text-slate-800 dark:text-white' : 'text-slate-800 dark:text-white/70'}`}>
                           {day}
                        </span>
                        
                        {dayEvents.length > 0 && (
                           <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1">
                              {dayEvents.slice(0, 4).map((ev, i) => (
                                 <div key={i} title={ev.title} className={`h-1.5 w-1.5 rounded-full ${ev.color.split(' ')[0].replace('/20', '')}`} />
                              ))}
                              {dayEvents.length > 4 && <div className="h-1.5 w-1.5 rounded-full bg-white dark:bg-white/50" title={`+${dayEvents.length - 4} more`} />}
                           </div>
                        )}
                        
                        {isSelected && <div className="absolute inset-0 border-2 border-sky-500/30 rounded-xl pointer-events-none" />}
                     </motion.div>
                  );
               })}
            </div>
         </div>

         {/* Daily Agenda Side Panel */}
         <div className="w-full xl:w-96 glass rounded-2xl border border-slate-200 dark:border-white/5 flex flex-col bg-slate-50 dark:bg-black/20 overflow-hidden shrink-0">
            <div className="p-6 border-b border-slate-200 dark:border-white/5 bg-gradient-to-br from-sky-500/10 to-transparent relative">
               <motion.button whileTap={{ scale: 0.9 }} onClick={() => setModalOpen(true)} className="absolute right-6 top-6 p-2 rounded-lg bg-white/80 dark:bg-white/5 hover:bg-sky-500 text-white transition outline-none">
                   <Plus className="h-4 w-4" />
               </motion.button>
               <h3 className="text-lg font-semibold text-slate-800 dark:text-white tracking-wide">Daily Agenda</h3>
               <p className="text-sm text-slate-800 dark:text-white/50">{MONTHS[selectedDateObj.getMonth()]} {selectedDateObj.getDate()}, {selectedDateObj.getFullYear()}</p>
            </div>

            <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
               {loading && events.length === 0 ? (
                  <div className="flex justify-center py-10"><div className="spinner" /></div>
               ) : (
                  <AnimatePresence mode="wait">
                     {selectedEvents.length === 0 ? (
                        <motion.div 
                           key="empty" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                           className="flex flex-col items-center justify-center h-full text-center space-y-3"
                        >
                           <div className="p-4 rounded-full bg-white/80 dark:bg-white/5">
                              <CalendarIcon className="h-8 w-8 text-slate-800 dark:text-white/20" />
                           </div>
                           <p className="text-slate-800 dark:text-white/40">No events scheduled for this date.</p>
                           <button onClick={() => setModalOpen(true)} className="text-sm text-sky-500 hover:text-indigo-300 font-medium">Click + to add an event</button>
                        </motion.div>
                     ) : (
                        <motion.div 
                           key="events" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                           className="space-y-4"
                        >
                           {selectedEvents.map(event => {
                              const Icon = event.icon;
                              return (
                                 <motion.div 
                                    key={event.id} whileHover={{ x: 4 }}
                                    className={`p-4 rounded-xl border ${event.color} transition-transform relative overflow-hidden`}
                                 >
                                    <div className="absolute top-0 right-0 p-4 opacity-20"><Icon className="h-16 w-16" /></div>
                                    <h4 className="font-semibold text-slate-800 dark:text-white/90 mb-2 relative z-10 pr-6">{event.title}</h4>
                                    <div className="space-y-1.5 relative z-10">
                                       {event.time && (
                                          <div className="flex items-center gap-2 text-xs opacity-80">
                                             <Clock className="h-3 w-3" />
                                             <span>{event.time}</span>
                                          </div>
                                       )}
                                       {event.location && (
                                          <div className="flex items-center gap-2 text-xs opacity-80">
                                             <MapPin className="h-3 w-3" />
                                             <span>{event.location}</span>
                                          </div>
                                       )}
                                    </div>
                                 </motion.div>
                              )
                           })}
                        </motion.div>
                     )}
                  </AnimatePresence>
               )}
            </div>
         </div>
      </div>

      <AddEventModal 
         open={modalOpen} 
         onClose={() => setModalOpen(false)} 
         onSave={load}
         selectedDateISO={selectedDateISO}
      />
    </div>
  );
}
