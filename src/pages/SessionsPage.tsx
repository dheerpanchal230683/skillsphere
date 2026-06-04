import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.js";
import { LearningSession, User } from "../types.js";
import { motion, AnimatePresence } from "motion/react";
import { 
  Calendar, 
  Clock, 
  Video, 
  MapPin, 
  UserCheck, 
  AlertCircle, 
  PlusCircle, 
  CheckCircle, 
  HelpCircle, 
  FileText, 
  ChevronRight,
  Lock,
  Unlock,
  ShieldAlert,
  Sparkles,
  Info
} from "lucide-react";

export const SessionsPage: React.FC = () => {
  const { user, token } = useAuth();

  // Data states
  const [sessions, setSessions] = useState<LearningSession[]>([]);
  const [peers, setPeers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // App panels states
  const [activeTab, setActiveTab] = useState<"calendar" | "schedule">("calendar");

  // Form states - strictly governed under role-based authorization rules
  const [targetId, setTargetId] = useState("");
  const [topic, setTopic] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState("60 mins");
  const [locationType, setLocationType] = useState<"online" | "offline">("online");
  const [notes, setNotes] = useState("");

  // ROLE-BASED STATE MANAGEMENT
  // Tracks user booking persona: TEACHER (Mentor) vs STUDENT (Learner)
  const [role, setRole] = useState<"TEACHER" | "STUDENT">("TEACHER");
  const [selectedSlotId, setSelectedSlotId] = useState("slot-1");
  const [validationError, setValidationError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // Predefined authorized timetables available to Students (provided directly by Teachers)
  const presetSlots = [
    { id: "slot-1", label: "Friday, June 5, 2426 at 10:00 AM (60m) - Approved Mentor Slot", date: "2026-06-05", time: "10:00", duration: "60 mins" },
    { id: "slot-2", label: "Monday, June 8, 2426 at 03:30 PM (90m) - Approved Mentor Slot", date: "2026-06-08", time: "15:30", duration: "90 mins" },
    { id: "slot-3", label: "Wednesday, June 10, 2426 at 01:00 PM (30m) - Approved Mentor Slot", date: "2026-06-10", time: "13:00", duration: "30 mins" },
    { id: "bypass-security", label: "[🚨 BYPASS SECURITY RULES] Initialize custom unauthorized slot (Simulate Student Exploit)", date: "2026-06-15", time: "09:00", duration: "120 mins" }
  ];

  // Derive mentor status from selection
  const isMentor = role === "TEACHER";

  // Watch slot selection under student mode to automatically inject read-only variables
  useEffect(() => {
    if (role === "STUDENT") {
      const selectedPreset = presetSlots.find(s => s.id === selectedSlotId);
      if (selectedPreset) {
        if (selectedPreset.id !== "bypass-security") {
          setDate(selectedPreset.date);
          setTime(selectedPreset.time);
          setDuration(selectedPreset.duration);
          setValidationError("");
        }
      }
    } else {
      setValidationError("");
    }
  }, [role, selectedSlotId]);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const pullData = async () => {
    if (!token) return;
    try {
      const sessRes = await fetch("/api/sessions", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const peerRes = await fetch("/api/users", {
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (sessRes.ok && peerRes.ok) {
        const sessData = await sessRes.json();
        const peerData = await peerRes.json();
        setSessions(sessData.sessions);
        setPeers(peerData.users);
        if (peerData.users.length > 0) setTargetId(peerData.users[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    pullData();
  }, [token]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    // Prepare validation payload for secure checking
    const isCustomBookingAttempted = role === "STUDENT" && selectedSlotId === "bypass-security";
    const dataPayload = {
      role,
      targetId,
      topic,
      date,
      time,
      duration,
      isCustomBookingAttempted
    };

    // Strict validator for session initialization
    const validateSessionInitialization = (data: {
      role: "TEACHER" | "STUDENT";
      targetId: string;
      topic: string;
      date: string;
      time: string;
      duration: string;
      isCustomBookingAttempted: boolean;
    }) => {
      // 🛡️ SECURITY AND ROLE-BASED ACCESS CONTROL BOUNDARY:
      // Only mentors (role === 'TEACHER') are cleared to create and dictate scheduled coordinates.
      // Students (role === 'STUDENT') booking a class must choose from pre-cleared slots.
      // Bypassing preset slot verification triggers a simulated server/client exception block.
      if (data.role === "STUDENT" && data.isCustomBookingAttempted) {
        throw new Error("Security Access Denied: Students are unauthorized to initialize custom timetable slots. This administrative privilege is restricted to Teachers.");
      }

      if (!data.targetId) {
        throw new Error("Validation Error: Please select an active Peer Partner to participate in the learning swap.");
      }

      if (!data.topic || data.topic.trim().length < 5) {
        throw new Error("Validation Error: Topic Subject is required and must contain at least 5 characters.");
      }

      if (!data.date) {
        throw new Error("Validation Error: Scheduling Date coordinate cannot be empty.");
      }

      if (!data.time) {
        throw new Error("Validation Error: Scheduling Clock Time parameter must be defined.");
      }
    };

    try {
      validateSessionInitialization(dataPayload);
    } catch (err: any) {
      setValidationError(err.message);
      triggerToast(`⚠️ Blocked: ${err.message}`);
      return;
    }

    if (!token || !targetId || !topic || !date || !time) {
      triggerToast("Please fill in topic, date and times coordinates.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          targetId,
          topic,
          date,
          time,
          duration,
          locationType,
          notes,
          isMentorOfThisSession: isMentor
        })
      });

      if (res.ok) {
        triggerToast("🚀 Exchange session scheduled! AI has prepared preparation agendas.");
        setTopic("");
        setNotes("");
        setActiveTab("calendar");
        pullData();
      } else {
        const errJson = await res.json().catch(() => ({}));
        triggerToast(`Failed to book: ${errJson.error || "Server rejected transaction."}`);
      }
    } catch (err: any) {
      console.error(err);
      triggerToast("Failed to book session due to network stream coordinates.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#0c0a0f] min-h-screen text-gray-100 bg-grid-ambient pb-16">
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-5 right-5 z-50 bg-[#161225] border border-cyan-400/40 text-cyan-200 px-5 py-3 rounded-xl text-xs font-mono shadow-xl flex items-center space-x-2"
          >
            <CheckCircle className="w-4 h-4 text-cyan-400" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-left">
        {/* Toggle Panel tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display font-extrabold text-3xl text-white tracking-tight">Interactive Swap Calendar</h1>
            <p className="text-xs text-gray-400">Organize and manage structured student exchange meetups</p>
          </div>

          <div className="flex bg-[#161225] p-1 rounded-xl border border-purple-500/10">
            <button
              onClick={() => setActiveTab("calendar")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold font-mono tracking-wide transition-all ${
                activeTab === "calendar" ? "bg-purple-900/50 text-cyan-400 border border-purple-500/20" : "text-gray-400 hover:text-white"
              }`}
            >
              Active Calendar
            </button>
            <button
              onClick={() => setActiveTab("schedule")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold font-mono tracking-wide transition-all ${
                activeTab === "schedule" ? "bg-purple-900/50 text-cyan-400 border border-purple-500/20" : "text-gray-400 hover:text-white"
              }`}
            >
              Book 1-on-1 Class
            </button>
          </div>
        </div>

        {activeTab === "calendar" ? (
          /* LIST / CALENDAR VIEW */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-purple-500/10 space-y-6">
                <h3 className="font-display font-bold text-lg text-white">Your Scheduled Swaps</h3>

                {loading ? (
                  <div className="space-y-4 animate-pulse">
                    {[1, 2].map(n => <div key={n} className="h-28 bg-white/5 rounded-2xl border border-white/5" />)}
                  </div>
                ) : sessions.length === 0 ? (
                  <div className="text-center py-14 bg-[#0c0a0f]/55 border border-white/5 rounded-2xl">
                    <AlertCircle className="w-8 h-8 text-purple-400/30 mx-auto mb-2" />
                    <p className="text-gray-400 text-xs">No swap classes scheduled on your calendar at the moment.</p>
                    <button
                      onClick={() => setActiveTab("schedule")}
                      className="text-xs text-cyan-400 mt-2 font-mono hover:underline uppercase"
                    >
                      Initialize first bookings →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sessions.map((sess) => {
                      const amITeacher = sess.teacherId === user?.id;
                      const peer = amITeacher ? sess.learner : sess.teacher;

                      return (
                        <div
                          key={sess.id}
                          className="bg-[#100d1c] border border-purple-500/15 rounded-2xl p-5 space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                            <div className="space-y-1">
                              <span className={`inline-block text-[9px] uppercase tracking-wider font-mono font-semibold px-2 py-0.5 rounded ${
                                amITeacher ? "bg-purple-950 text-purple-300" : "bg-cyan-950 text-cyan-300"
                              }`}>
                                {amITeacher ? "I am Mentoring" : "I am Learning"}
                              </span>
                              <h4 className="font-display font-bold text-white text-base leading-snug">{sess.topic}</h4>
                              <div className="flex items-center space-x-2">
                                <img
                                  src={peer?.profilePhoto}
                                  alt={peer?.name}
                                  className="w-5 h-5 rounded-full"
                                />
                                <span className="text-xs text-gray-400">Peer Partner: <b className="text-white">{peer?.name}</b></span>
                              </div>
                            </div>

                            <div className="text-xs font-mono text-cyan-400 bg-white/5 px-3.5 py-2 rounded-xl text-left border border-white/5">
                              <p className="flex items-center space-x-1">
                                <Calendar className="w-3.5 h-3.5 text-purple-400" />
                                <span>{sess.date}</span>
                              </p>
                              <p className="flex items-center space-x-1 mt-0.5">
                                <Clock className="w-3.5 h-3.5 text-purple-400" />
                                <span>{sess.time} • {sess.duration}</span>
                              </p>
                            </div>
                          </div>

                          {/* Meeting indicators */}
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-[#0c0a0f] p-3.5 rounded-xl border border-white/5 text-xs">
                            <span className="flex items-center space-x-1.5 text-gray-300">
                              {sess.locationType === "online" ? (
                                <Video className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <MapPin className="w-4 h-4 text-cyan-400" />
                              )}
                              <span>Meetup: <b>{sess.locationType === "online" ? "Google Meet Audio/Video" : "Offline Campus"}</b></span>
                            </span>

                            <a
                              href={sess.meetingLink}
                              target="_blank"
                              className="text-cyan-400 hover:underline flex items-center space-x-1 font-mono text-[11px]"
                            >
                              <span>{sess.locationType === "online" ? "Join Meet Room" : "View Coordinates Location"}</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </a>
                          </div>

                          {/* Post session breakdown notes generated by Google Gemini */}
                          {(sess.aiAgenda || sess.aiSummary) && (
                            <div className="border-t border-purple-500/10 pt-4 space-y-4 font-sans text-xs">
                              {sess.aiAgenda && (
                                <div className="space-y-1 bg-purple-950/10 border border-purple-500/10 rounded-xl p-3.5">
                                  <h5 className="font-mono font-bold text-[9px] uppercase text-purple-300 tracking-wider flex items-center space-x-1.5">
                                    <FileText className="w-3.5 h-3.5 text-cyan-400" />
                                    <span>AI Session Agenda Checklist</span>
                                  </h5>
                                  <ul className="list-disc pl-3.5 text-gray-400 text-[11px] space-y-1 pt-1.5">
                                    {sess.aiAgenda.agenda?.map((a, idx) => <li key={idx}>{a}</li>)}
                                  </ul>
                                </div>
                              )}

                              {sess.aiSummary && (
                                <div className="space-y-1 bg-indigo-950/10 border border-indigo-500/10 rounded-xl p-3.5 mt-2">
                                  <h5 className="font-mono font-bold text-[9px] uppercase text-indigo-300 tracking-wider flex items-center space-x-1.5">
                                    <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                                    <span>AI Final Completion Summary</span>
                                  </h5>
                                  <p className="text-gray-300 italic">"{sess.aiSummary.summary}"</p>
                                  <p className="text-[10.5px] text-gray-400 font-mono mt-2 uppercase text-cyan-500">Key Learnings:</p>
                                  <ul className="list-disc pl-3.5 text-gray-400 text-[11px] space-y-0.5">
                                    {sess.aiSummary.learnings?.map((l, idx) => <li key={idx}>{l}</li>)}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar guides */}
            <div className="space-y-6">
              <div className="glass-panel p-6 rounded-3xl border border-purple-500/10 space-y-4">
                <h4 className="font-display font-black text-white text-base">How Classes Work</h4>
                <div className="space-y-3.5 text-xs text-gray-300 leading-relaxed font-sans">
                  <p>1. <b>Negotiate topics</b> with your match candidate inside explore, sending an active request.</p>
                  <p>2. Once accepted, use the Booking scheduler on this view to <b>schedule a class</b>.</p>
                  <p>3. Gemini Automatically analyzes your scheduled topics to construct preparation <b>checklists & checklists agendas</b> on your class card.</p>
                  <p>4. After class, execute "Summarize Class" representing the completion review notes. Gemini compiles an actionable <b>takeaway log</b>.</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* FORM SCHEDULER BLOCK - SECURE TIMETABLE INITIALIZATION ENGINE */
          <div className="max-w-xl mx-auto bg-[#0d0b13] border border-purple-500/15 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden transition-all duration-300 hover:border-cyan-500/25">
            {/* Top decorative accent line */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-400" />

            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-extrabold text-xl text-white tracking-tight">Initialize Learning Block Booking</h3>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold font-mono tracking-wider uppercase ${
                role === "TEACHER" ? "bg-purple-950/80 border border-purple-500/30 text-purple-300" : "bg-cyan-950/80 border border-cyan-500/30 text-cyan-300"
              }`}>
                {role === "TEACHER" ? (
                  <>
                    <Sparkles className="w-3 h-3 text-yellow-400 animate-pulse" />
                    <span>Teacher Authorized</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3 text-cyan-400" />
                    <span>Student Restricted</span>
                  </>
                )}
              </span>
            </div>

            {/* Validation Error Banner */}
            {validationError && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-xl p-4 font-mono mb-5 flex items-start gap-2.5 shadow-md text-left"
              >
                <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[10px] uppercase text-red-400 tracking-wider">Access Control Boundary Blocked</h4>
                  <p className="mt-1 leading-relaxed text-gray-300">{validationError}</p>
                </div>
              </motion.div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-5 text-sm font-sans">
              
              {/* SELECT PEER PARTNER */}
              <div className="space-y-1.5 text-left">
                <label className="block text-xs uppercase font-mono font-semibold tracking-wider text-purple-300">
                  Select Peer Partner
                </label>
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full bg-[#07050a] border border-purple-500/20 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/10 rounded-xl py-3 px-3.5 text-xs text-gray-200 outline-none transition-all"
                >
                  {peers.length === 0 ? (
                    <option value="">No Active peer swap matches detected</option>
                  ) : (
                    peers.map(p => <option key={p.id} value={p.id}>{p.name} ({p.college.split(",")[0]})</option>)
                  )}
                </select>
              </div>

              {/* ROLE SELECTOR & DURATION SELECTOR */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-left">
                <div className="space-y-1.5">
                  <label className="block text-xs uppercase font-mono font-semibold tracking-wider text-purple-300">
                    My Role This Session
                  </label>
                  <select
                    value={role}
                    onChange={(e) => {
                      const newRole = e.target.value as "TEACHER" | "STUDENT";
                      setRole(newRole);
                      setValidationError(""); // clear on switch
                    }}
                    className="w-full bg-[#07050a] border border-purple-500/20 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/10 rounded-xl py-2.5 px-3 text-xs text-white outline-none transition-all"
                  >
                    <option value="TEACHER">I am Mentoring (Teacher)</option>
                    <option value="STUDENT">I am Learning (Student)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <span className="flex items-center justify-between">
                    <label className="block text-xs uppercase font-mono font-semibold tracking-wider text-purple-300">
                      Duration Picker
                    </label>
                    {role === "STUDENT" && selectedSlotId !== "bypass-security" && (
                      <Lock className="w-3 h-3 text-gray-500" />
                    )}
                  </span>
                  <select
                    value={duration}
                    disabled={role === "STUDENT" && selectedSlotId !== "bypass-security"}
                    onChange={(e) => setDuration(e.target.value)}
                    className={`w-full bg-[#07050a] border rounded-xl py-2.5 px-3 text-xs text-white outline-none transition-all ${
                      role === "STUDENT" && selectedSlotId !== "bypass-security"
                        ? "border-gray-800 text-gray-500 cursor-not-allowed bg-black/40"
                        : "border-purple-500/20 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/10"
                    }`}
                  >
                    <option value="30 mins">30 mins sprint</option>
                    <option value="60 mins">60 mins standard class</option>
                    <option value="90 mins">90 mins intense masterclass</option>
                  </select>
                </div>
              </div>

              {/* STUDENT ROLE WARNING / APPROVED SLOTS DROPDOWN */}
              {role === "STUDENT" && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4 bg-[#141d27]/40 border border-cyan-500/15 p-4 rounded-2xl relative text-left"
                >
                  {/* Student Mode Warning Toast Alert */}
                  <div className="flex items-start gap-2 text-cyan-300 text-xs font-mono leading-relaxed">
                    <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-white uppercase text-[10px] bg-cyan-950 px-1.5 py-0.5 rounded mr-1">Student Mode</span>
                      <span>Booking request will require mentor approval and utilizes locked timetable slots.</span>
                    </div>
                  </div>

                  {/* Predefined Approved Slots select */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] uppercase font-mono font-bold tracking-wider text-cyan-400">
                      Select Approved Mentor Slot
                    </label>
                    <div className="relative">
                      <select
                        value={selectedSlotId}
                        onChange={(e) => {
                          setSelectedSlotId(e.target.value);
                          setValidationError("");
                        }}
                        className="w-full bg-[#071018] border border-cyan-500/25 focus:border-cyan-400 rounded-xl py-2 px-3 text-[11px] text-gray-200 outline-none transition-all"
                      >
                        {presetSlots.map(s => (
                          <option key={s.id} value={s.id}>{s.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TOPIC SUBJECT */}
              <div className="space-y-1.5 text-left">
                <label className="block text-xs uppercase font-mono font-semibold tracking-wider text-purple-300">
                  Topic Subject
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Figma auto-layout and prototyping grid guides"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-[#07050a] border border-purple-500/20 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/10 rounded-xl py-3 px-3.5 text-xs font-semibold text-white outline-none transition-all"
                />
              </div>

              {/* SCHEDULE DATE & HOURS TIMES */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                <div className="space-y-1.5">
                  <span className="flex items-center justify-between">
                    <label className="block text-xs uppercase font-mono font-semibold tracking-wider text-purple-300">
                      Schedules Date
                    </label>
                    {role === "STUDENT" && (
                      <span className="flex items-center gap-1 text-[10px] text-gray-500 uppercase font-mono">
                        {selectedSlotId === "bypass-security" ? (
                          <>
                            <Unlock className="w-3 h-3 text-red-400 animate-pulse" />
                            <span>Bypassed</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3 text-cyan-500" />
                            <span>Read-Only</span>
                          </>
                        )}
                      </span>
                    )}
                  </span>
                  <input
                    type="date"
                    required
                    value={date}
                    disabled={role === "STUDENT" && selectedSlotId !== "bypass-security"}
                    onChange={(e) => setDate(e.target.value)}
                    className={`w-full bg-[#07050a] border rounded-xl py-2.5 px-3 text-xs text-white outline-none transition-all ${
                      role === "STUDENT" && selectedSlotId !== "bypass-security"
                        ? "border-gray-800 text-gray-500 cursor-not-allowed bg-black/40"
                        : "border-purple-500/20 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/10"
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="flex items-center justify-between">
                    <label className="block text-xs uppercase font-mono font-semibold tracking-wider text-purple-300">
                      Clock Times (HH:MM)
                    </label>
                    {role === "STUDENT" && (
                      <span className="flex items-center gap-1 text-[10px] text-gray-500 uppercase font-mono">
                        {selectedSlotId === "bypass-security" ? (
                          <>
                            <Unlock className="w-3 h-3 text-red-400 animate-pulse" />
                            <span>Bypassed</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3 text-cyan-500" />
                            <span>Read-Only</span>
                          </>
                        )}
                      </span>
                    )}
                  </span>
                  <input
                    type="time"
                    required
                    value={time}
                    disabled={role === "STUDENT" && selectedSlotId !== "bypass-security"}
                    onChange={(e) => setTime(e.target.value)}
                    className={`w-full bg-[#07050a] border rounded-xl py-2.5 px-3 text-xs text-white outline-none transition-all ${
                      role === "STUDENT" && selectedSlotId !== "bypass-security"
                        ? "border-gray-800 text-gray-500 cursor-not-allowed bg-black/40"
                        : "border-purple-500/20 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/10"
                    }`}
                  />
                </div>
              </div>

              {/* STUDY LOCATION MODE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                <div className="space-y-1.5">
                  <label className="block text-xs uppercase font-mono font-semibold tracking-wider text-purple-300">
                    Study Location Mode
                  </label>
                  <select
                    value={locationType}
                    onChange={(e) => setLocationType(e.target.value as "online" | "offline")}
                    className="w-full bg-[#07050a] border border-purple-500/20 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/10 rounded-xl py-3 px-3 text-xs text-white outline-none transition-all"
                  >
                    <option value="online">Online audio / video spaces</option>
                    <option value="offline">Offline coordinates (on campus)</option>
                  </select>
                </div>

                <div className="space-y-1.5 select-none opacity-40">
                  <label className="block text-xs uppercase font-mono font-semibold tracking-wider text-gray-500">
                    Meeting Space
                  </label>
                  <div className="w-full bg-black/40 p-3 rounded-xl border border-white/5 text-[11px] text-emerald-400 font-mono">
                    {locationType === "online" ? "Auto generates Meet room link" : "Type location inside guidelines info below"}
                  </div>
                </div>
              </div>

              {/* GUIDELINE INFO / OBJECTIVES */}
              <div className="space-y-1.5 text-left">
                <label className="block text-xs uppercase font-mono font-semibold tracking-wider text-purple-300">
                  Guideline Info / Objectives
                </label>
                <textarea
                  placeholder="Explain any prerequisites or preparation briefs..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#07050a] border border-purple-500/20 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/10 rounded-xl p-3 text-xs h-20 resize-none text-white outline-none transition-all"
                />
              </div>

              {/* ACTION BUTTON */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg hover:shadow-cyan-400/20 disabled:opacity-40 text-xs uppercase tracking-wide font-mono relative group overflow-hidden"
              >
                <span className="absolute inset-x-0 h-full w-full bg-white/10 left-full group-hover:left-0 transition-all duration-300" />
                {submitting ? "Initiating Session Planning..." : "Lock & Confirm Class Booking"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
