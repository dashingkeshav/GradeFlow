import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Send, Search, MessageSquare, Phone, Video, 
  MoreVertical, Check, CheckCheck, Paperclip, Smile
} from "lucide-react";

// Mock Data
const CONTACTS = [
  { id: 1, name: "Alice Chen (Parent)", role: "Parent", avatar: "A", lastMessage: "Thank you for the update!", time: "10:30 AM", unread: 0, online: true },
  { id: 2, name: "Principal Carter", role: "Staff", avatar: "P", lastMessage: "Can we review the Math scores?", time: "09:15 AM", unread: 2, online: false },
  { id: 3, name: "David Kim", role: "Student", avatar: "D", lastMessage: "I submitted the assignment late, sorry.", time: "Yesterday", unread: 1, online: true },
  { id: 4, name: "Sarah Smith (Parent)", role: "Parent", avatar: "S", lastMessage: "Will there be a parent-teacher meeting?", time: "Yesterday", unread: 0, online: false },
  { id: 5, name: "Marcus Johnson", role: "Student", avatar: "M", lastMessage: "Got it, thanks!", time: "Tuesday", unread: 0, online: false },
];

const INITIAL_MESSAGES = {
  1: [
    { id: 101, text: "Hi, I noticed Alice's grade dropped in Science. Is there anything we can do at home?", sender: 'them', time: "10:15 AM" },
    { id: 102, text: "Hello! Yes, she could use some extra practice with the periodic table. I've sent a worksheet via the Digital Library.", sender: 'me', time: "10:20 AM" },
    { id: 103, text: "Thank you for the update!", sender: 'them', time: "10:30 AM" },
  ],
  2: [
    { id: 201, text: "Please send me the analytical breakdown for the 10th grade cohort.", sender: 'them', time: "09:00 AM" },
    { id: 202, text: "Can we review the Math scores?", sender: 'them', time: "09:15 AM", unread: true },
  ],
  3: [
    { id: 301, text: "I submitted the assignment late, sorry.", sender: 'them', time: "Yesterday", unread: true },
  ],
  4: [
    { id: 401, text: "Will there be a parent-teacher meeting?", sender: 'them', time: "Yesterday" }
  ],
  5: [
    { id: 501, text: "Don't forget to review the react patterns resource in the library.", sender: 'me', time: "Tuesday" },
    { id: 502, text: "Got it, thanks!", sender: 'them', time: "Tuesday" }
  ]
};

export default function Messages() {
  const [activeContactId, setActiveContactId] = useState(1);
  const [search, setSearch] = useState("");
  const [inputText, setInputText] = useState("");
  const [chatHistory, setChatHistory] = useState(INITIAL_MESSAGES);

  const activeContact = CONTACTS.find(c => c.id === activeContactId);
  const messages = chatHistory[activeContactId] || [];

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    
    setChatHistory(prev => ({
      ...prev,
      [activeContactId]: [
        ...prev[activeContactId],
        { 
          id: Date.now(), 
          text: inputText.trim(), 
          sender: 'me', 
          time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
        }
      ]
    }));
    setInputText("");
  };

  const filteredContacts = CONTACTS.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full overflow-hidden space-y-4">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between">
         <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
               <MessageSquare className="h-6 w-6 text-sky-500" />
               Communication Nexus
            </h1>
            <p className="text-sm text-slate-800 dark:text-white/60">Secure channel with students, parents, and faculty.</p>
         </div>
      </div>

      {/* Main Messaging Interface */}
      <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-0 relative z-10 w-full overflow-hidden">
        
        {/* Sidebar / Contacts List */}
        <div className="w-full md:w-80 flex flex-col gap-4 shrink-0">
           {/* Search */}
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-800 dark:text-white/40" />
              <input 
                 placeholder="Search contacts..." 
                 className="w-full bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:bg-white focus:border-sky-500/50 transition"
                 value={search}
                 onChange={e => setSearch(e.target.value)}
              />
           </div>
           
           {/* Contacts List */}
           <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
             <AnimatePresence>
                {filteredContacts.map((contact) => (
                   <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      key={contact.id}
                      onClick={() => setActiveContactId(contact.id)}
                      className={`relative p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 overflow-hidden group ${
                         activeContactId === contact.id 
                           ? "bg-sky-500/20 border-sky-500/30 shadow-[0_0_15px_rgba(99,102,241,0.15)]" 
                           : "bg-white/80 dark:bg-white/5 border-slate-200 dark:border-white/10 hover:bg-white"
                      }`}
                   >
                      {activeContactId === contact.id && (
                        <motion.div layoutId="activeContactIndicator" className="absolute left-0 top-0 bottom-0 w-1 bg-sky-500" />
                      )}
                      <div className="relative">
                         <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-lg text-slate-800 dark:text-white shadow-inner ${
                            activeContactId === contact.id ? 'bg-sky-500' : 'bg-white border-slate-100 dark:bg-white/10'
                         }`}>
                            {contact.avatar}
                         </div>
                         {contact.online && (
                            <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-400 border-2 border-[#1a1b26]" />
                         )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                         <div className="flex justify-between items-baseline mb-0.5">
                            <h4 className="font-semibold text-slate-800 dark:text-white/90 text-sm truncate pr-2">{contact.name}</h4>
                            <span className="text-[10px] text-slate-800 dark:text-white/40 whitespace-nowrap">{contact.time}</span>
                         </div>
                         <div className="flex justify-between items-center">
                            <p className="text-xs text-slate-800 dark:text-white/50 truncate pr-2">{contact.lastMessage}</p>
                            {contact.unread > 0 && (
                               <span className="flex items-center justify-center h-4 w-4 rounded-full bg-amber-500 text-[10px] font-bold text-white shrink-0">
                                 {contact.unread}
                               </span>
                            )}
                         </div>
                      </div>
                   </motion.div>
                ))}
             </AnimatePresence>
           </div>
        </div>

        {/* Active Chat Area */}
        {activeContact ? (
           <div className="flex-1 glass rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col overflow-hidden relative">
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-200 dark:border-white/5 flex items-center justify-between bg-white/[0.02]">
                 <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-sky-500 to-teal-500 flex items-center justify-center font-bold text-white shadow-inner">
                       {activeContact.avatar}
                    </div>
                    <div>
                       <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          {activeContact.name}
                          <span className="px-2 py-0.5 rounded-full bg-white border-slate-100 dark:bg-white/10 text-[10px] text-slate-800 dark:text-white/60 font-medium tracking-wide uppercase">
                             {activeContact.role}
                          </span>
                       </h3>
                       <p className="text-xs text-emerald-400/80">{activeContact.online ? "Online" : "Offline"}</p>
                    </div>
                 </div>
                 
                 <div className="flex items-center gap-2">
                    <button className="p-2 rounded-lg text-slate-800 dark:text-white/50 hover:text-slate-800 dark:text-white hover:bg-white border-slate-100 dark:bg-white/10 transition"><Phone className="h-4 w-4" /></button>
                    <button className="p-2 rounded-lg text-slate-800 dark:text-white/50 hover:text-slate-800 dark:text-white hover:bg-white border-slate-100 dark:bg-white/10 transition"><Video className="h-4 w-4" /></button>
                    <div className="w-px h-5 bg-white border-slate-100 dark:bg-white/10 mx-1" />
                    <button className="p-2 rounded-lg text-slate-800 dark:text-white/50 hover:text-slate-800 dark:text-white hover:bg-white border-slate-100 dark:bg-white/10 transition"><MoreVertical className="h-4 w-4" /></button>
                 </div>
              </div>

              {/* Chat Feed */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-gradient-to-b from-transparent to-black/20">
                 {messages.map((msg, idx) => {
                    const isMe = msg.sender === 'me';
                    const showTime = idx === messages.length - 1 || messages[idx+1].sender !== msg.sender;
                    
                    return (
                       <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                          <motion.div 
                             initial={{ opacity: 0, y: 10 }}
                             animate={{ opacity: 1, y: 0 }}
                             className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm ${
                                isMe 
                                 ? 'bg-gradient-to-br from-sky-500 to-teal-500 text-slate-800 dark:text-white rounded-tr-sm' 
                                 : 'bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white/90 rounded-tl-sm'
                             }`}
                          >
                             <p className="text-sm leading-relaxed">{msg.text}</p>
                          </motion.div>
                          {showTime && (
                           <div className="flex items-center gap-1 mt-1 px-1">
                              <span className="text-[10px] text-slate-800 dark:text-white/30">{msg.time}</span>
                              {isMe && <CheckCheck className="h-3 w-3 text-sky-500" />}
                           </div>
                          )}
                       </div>
                    );
                 })}
              </div>

              {/* Chat Input */}
              <div className="p-4 border-t border-slate-200 dark:border-white/5 bg-white/[0.02]">
                 <form onSubmit={handleSend} className="flex gap-2 relative">
                    <button type="button" className="p-2 rounded-xl text-slate-800 dark:text-white/40 hover:text-slate-800 dark:text-white hover:bg-white border-slate-100 dark:bg-white/10 transition shrink-0">
                       <Paperclip className="h-5 w-5" />
                    </button>
                    
                    <div className="relative flex-1">
                       <input 
                          type="text"
                          placeholder="Type your message securely..."
                          className="w-full bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-4 pr-10 text-sm outline-none focus:bg-white focus:border-sky-500/50 transition text-slate-800 dark:text-white"
                          value={inputText}
                          onChange={e => setInputText(e.target.value)}
                       />
                       <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-800 dark:text-white/40 hover:text-slate-800 dark:text-white transition">
                          <Smile className="h-4 w-4" />
                       </button>
                    </div>

                    <motion.button 
                       whileTap={{ scale: 0.95 }}
                       type="submit" 
                       disabled={!inputText.trim()}
                       className="p-3 rounded-xl bg-sky-500 text-white shrink-0 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-sky-500 shadow-[0_0_15px_rgba(99,102,241,0.3)] transition"
                    >
                       <Send className="h-5 w-5 ml-0.5" />
                    </motion.button>
                 </form>
              </div>
           </div>
        ) : (
           <div className="flex-1 glass rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col items-center justify-center text-center p-6">
              <div className="h-20 w-20 rounded-full bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center mb-4">
                 <MessageSquare className="h-8 w-8 text-slate-800 dark:text-white/20" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white/80">Select a Conversation</h3>
              <p className="text-sm text-slate-800 dark:text-white/40 mt-2 max-w-sm">Choose a contact from the sidebar to open their secure communication channel.</p>
           </div>
        )}
      </div>
    </div>
  );
}
