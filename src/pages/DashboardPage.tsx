import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { LearningSession, SwapRequest, CommunityPostResponse } from "../types.js";
import { motion, AnimatePresence } from "motion/react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import {
  Sparkles,
  Calendar,
  Layers,
  Award,
  Video,
  ExternalLink,
  CheckCircle,
  Inbox,
  Send,
  Star,
  Users,
  Compass,
  FileCheck,
  TrendingUp,
  MessageSquare,
  AlertCircle,
  ThumbsUp,
  ChevronRight,
  BookOpen,
  Camera,
  Edit2,
  Loader2,
  X
} from "lucide-react";

export const DashboardPage: React.FC = () => {
  const { user, token, updateProfile } = useAuth();

  // Dashboard stats
  const [sessions, setSessions] = useState<LearningSession[]>([]);
  const [requests, setRequests] = useState<SwapRequest[]>([]);
  const [feedResponses, setFeedResponses] = useState<CommunityPostResponse[]>([]);
  const [fetching, setFetching] = useState(true);

  // Completion modal state
  const [completingSession, setCompletingSession] = useState<LearningSession | null>(null);
  const [completionNotes, setCompletionNotes] = useState("");
  const [completingSubmitting, setCompletingSubmitting] = useState(false);

  // Review modal state
  const [reviewingSession, setReviewingSession] = useState<LearningSession | null>(null);
  const [commRating, setCommRating] = useState(5);
  const [knowRating, setKnowRating] = useState(5);
  const [helpRating, setHelpRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Active success message
  const [toastMessage, setToastMessage] = useState("");

  // Refs & States for interactive avatar + profile editing
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editCollege, setEditCollege] = useState("");
  const [editBranch, setEditBranch] = useState("");
  const [editYear, setEditYear] = useState("");
  const [editAvailability, setEditAvailability] = useState("");
  const [editSkillsToTeach, setEditSkillsToTeach] = useState("");
  const [editSkillsToLearn, setEditSkillsToLearn] = useState("");
  const [editLinkedin, setEditLinkedin] = useState("");
  const [editGithub, setEditGithub] = useState("");

  const openEditProfileModal = () => {
    if (!user) return;
    setEditName(user.name || "");
    setEditBio(user.bio || "");
    setEditCollege(user.college || "");
    setEditBranch(user.branch || "");
    setEditYear(user.year || "");
    setEditAvailability(user.availability || "");
    setEditSkillsToTeach((user.skillsToTeach || []).join(", "));
    setEditSkillsToLearn((user.skillsToLearn || []).join(", "));
    setEditLinkedin(user.linkedin || "");
    setEditGithub(user.github || "");
    setIsEditProfileOpen(true);
  };

  const handleAvatarClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast("❌ Image size must be under 5MB.");
      return;
    }

    setIsUploadingPhoto(true);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      setAvatarPreview(base64String);

      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            filename: file.name,
            fileData: base64String
          })
        });

        if (response.ok) {
          const resJson = await response.json();
          await updateProfile({ profilePhoto: resJson.fileUrl });
          showToast("📸 Profile photo updated successfully!");
        } else {
          const errRes = await response.json();
          showToast(`❌ Photo upload error: ${errRes.error || "Server failed."}`);
        }
      } catch (uploadErr) {
        console.error("Failed to commit avatar base64 payload:", uploadErr);
        showToast("❌ File stream upload failed.");
      } finally {
        setIsUploadingPhoto(false);
      }
    };

    reader.onerror = () => {
      showToast("❌ Failed to read photo file.");
      setIsUploadingPhoto(false);
    };

    reader.readAsDataURL(file);
  };

  const handleEditProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      await updateProfile({
        name: editName,
        bio: editBio,
        college: editCollege,
        branch: editBranch,
        year: editYear,
        availability: editAvailability,
        skillsToTeach: editSkillsToTeach.split(",").map(s => s.trim()).filter(Boolean),
        skillsToLearn: editSkillsToLearn.split(",").map(s => s.trim()).filter(Boolean),
        linkedin: editLinkedin,
        github: editGithub
      });
      showToast("✅ Profile updated successfully!");
      setIsEditProfileOpen(false);
    } catch (saveErr: any) {
      console.error(saveErr);
      showToast(`❌ Update failed: ${saveErr.message || "Please try again."}`);
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const pullData = async () => {
    if (!token) return;
    try {
      const sessRes = await fetch("/api/sessions", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const reqRes = await fetch("/api/requests", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const responsesRes = await fetch("/api/feed-responses", {
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (sessRes.ok && reqRes.ok) {
        const sessData = await sessRes.json();
        const reqData = await reqRes.json();
        setSessions(sessData.sessions);
        setRequests(reqData.requests);
      }

      if (responsesRes.ok) {
        const responsesData = await responsesRes.json();
        setFeedResponses(responsesData.responses || []);
      }
    } catch (err) {
      console.error("Dashboard pull failed", err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    pullData();
  }, [token]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 4000);
  };

  // Connection Request controllers
  const handleRequestStatus = async (reqId: string, nextStatus: "accepted" | "rejected" | "completed") => {
    if (!token) return;
    try {
      const res = await fetch(`/api/requests/${reqId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        showToast(`Skill request successfully finalized.`);
        pullData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Session completion controllers
  const submitSessionComplete = async () => {
    if (!token || !completingSession) return;
    setCompletingSubmitting(true);
    try {
      const res = await fetch(`/api/sessions/${completingSession.id}/complete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ notes: completionNotes })
      });
      if (res.ok) {
        showToast("Gemini compiled a summary and closed the session!");
        setCompletingSession(null);
        setCompletionNotes("");
        pullData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCompletingSubmitting(false);
    }
  };

  // Feedback Submission controllers
  const submitReviewFeedback = async () => {
    if (!token || !reviewingSession) return;
    setReviewSubmitting(true);
    try {
      const res = await fetch(`/api/sessions/${reviewingSession.id}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          communication: commRating,
          knowledge: knowRating,
          helpfulness: helpRating,
          comment: reviewComment
        })
      });
      if (res.ok) {
        showToast("Feedback submitted! AI analysed sentiment and rewards applied.");
        setReviewingSession(null);
        setReviewComment("");
        pullData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (!user) return null;

  // Split sessions
  const pendingRequests = requests.filter(r => r.status === "pending" && r.receiverId === user.id);
  const mySentRequests = requests.filter(r => r.senderId === user.id);
  const upcomingSessions = sessions.filter(s => s.status === "scheduled");
  const completedSessions = sessions.filter(s => s.status === "completed");

  // Recharts Seed Data representing skills swaps completed per month
  const chartData = [
    { name: "Jan", Swaps: 1, LearnHours: 2, Ratings: 4.8 },
    { name: "Feb", Swaps: 3, LearnHours: 6, Ratings: 4.9 },
    { name: "Mar", Swaps: 5, LearnHours: 9, Ratings: 4.9 },
    { name: "Apr", Swaps: 8, LearnHours: 15, Ratings: 4.7 },
    { name: "May", Swaps: 12, LearnHours: 22, Ratings: 4.95 },
    { name: "Jun", Swaps: sessions.length + 5, LearnHours: (sessions.length * 1.5) + 25, Ratings: user.rating },
  ];

  return (
    <div className="bg-[#0c0a0f] min-h-screen text-gray-100 bg-grid-ambient pb-16">
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-5 right-5 z-50 bg-cyan-950/90 border border-cyan-400/40 text-cyan-200 px-5 py-3.5 rounded-xl text-xs font-mono shadow-xl flex items-center space-x-2.5"
          >
            <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Profile overview banner */}
        <div className="rounded-3xl p-6 sm:p-8 border border-purple-500/15 mb-8 bg-gradient-to-r from-[#161225]/95 via-[#0e0c15]/95 to-[#121824]/95 shadow-2xl shadow-black/80 transition-all duration-300 hover:border-cyan-500/20">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
              <div className="relative">
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                <div
                  onClick={handleAvatarClick}
                  className="relative group cursor-pointer w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-cyan-400/80 shadow-lg shadow-cyan-400/20 transition-all duration-350 hover:border-purple-500 hover:shadow-purple-500/40"
                  title="Click to update developer avatar photo"
                >
                  {isUploadingPhoto ? (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-center p-1">
                      <Loader2 className="w-5 h-5 text-cyan-400 animate-spin mb-1" />
                      <span className="text-[9px] font-mono text-cyan-300 uppercase leading-none">Saving...</span>
                    </div>
                  ) : (
                    <>
                      <img
                        src={avatarPreview || user.profilePhoto}
                        alt={user.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-center p-1 transition-opacity duration-300">
                        <Camera className="w-4 h-4 text-cyan-400 mb-1" />
                        <span className="text-[9px] font-mono text-white font-bold uppercase leading-none text-center">Update Photo</span>
                      </div>
                    </>
                  )}
                  {/* Status indicator badge */}
                  <span className="absolute bottom-1 right-1 bg-cyan-400 text-black text-[8px] font-bold font-mono px-1 py-0.5 rounded shadow-sm leading-none uppercase">
                    ACTIVE
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">{user.name}</h1>
                  <span className="inline-flex items-center space-x-1 bg-purple-950/60 border border-purple-500/30 text-purple-200 text-[10px] uppercase font-mono px-2 py-0.5 rounded-lg">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    <span>{user.rating} Score</span>
                  </span>
                  
                  <button
                    onClick={openEditProfileModal}
                    className="inline-flex items-center space-x-1 border border-cyan-400/30 hover:border-cyan-400 bg-cyan-950/10 hover:bg-cyan-950/30 text-cyan-300 hover:text-cyan-200 text-[10px] font-mono px-2.5 py-1 rounded-lg transition-all duration-300 shadow-md"
                  >
                    <Edit2 className="w-3 h-3 text-cyan-400" />
                    <span>Edit Profile</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm font-mono text-cyan-400">{user.college} • {user.branch} ({user.year})</p>
                <p className="text-xs text-gray-300 max-w-xl line-clamp-2 mt-2 leading-relaxed">{user.bio}</p>
 
                {/* Tags lists */}
                <div className="flex flex-wrap gap-2 pt-3">
                  <div className="flex items-center space-x-1 border border-purple-500/20 bg-purple-950/20 py-0.5 px-2 rounded-lg text-[10px] text-purple-300">
                    <span className="font-semibold uppercase tracking-wider">Teaches:</span>
                    <span className="font-mono">{user.skillsToTeach?.join(", ")}</span>
                  </div>
                  <div className="flex items-center space-x-1 border border-cyan-500/20 bg-cyan-950/20 py-0.5 px-2 rounded-lg text-[10px] text-cyan-300">
                    <span className="font-semibold uppercase tracking-wider">Learns:</span>
                    <span className="font-mono">{user.skillsToLearn?.join(", ")}</span>
                  </div>
                </div>
              </div>
            </div>
 
            <div className="grid grid-cols-3 gap-3 w-full md:w-auto text-center font-mono">
              <div className="bg-[#161225]/80 border border-white/5 p-4 rounded-2xl min-w-[90px] hover:border-purple-500/20 transition-all duration-300">
                <h4 className="text-gray-400 text-[10px] uppercase tracking-widest leading-none mb-1">Sessions</h4>
                <p className="text-2xl font-bold font-display text-white">{user.totalSessions || 0}</p>
              </div>
              <div className="bg-[#161225]/80 border border-white/5 p-4 rounded-2xl min-w-[90px] hover:border-cyan-400/20 transition-all duration-300">
                <h4 className="text-gray-400 text-[10px] uppercase tracking-widest leading-none mb-1">XP Points</h4>
                <p className="text-2xl font-bold font-display text-cyan-400">{(user.totalSessions || 0) * 120 + 200}</p>
              </div>
              <div className="bg-[#161225]/80 border border-white/5 p-4 rounded-2xl min-w-[90px] hover:border-purple-500/20 transition-all duration-300">
                <h4 className="text-gray-400 text-[10px] uppercase tracking-widest leading-none mb-1">Badges</h4>
                <p className="text-2xl font-bold font-display text-purple-400">{user.badges?.length || 1}</p>
              </div>
            </div>
          </div>
        </div>

        {/* HUD Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main workspace (Spans 2 columns) */}
          <div className="lg:col-span-2 space-y-8 text-left">
            {/* Upcoming swap calendar sessions list */}
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-purple-500/10">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 bg-purple-950/50 border border-purple-500/30 rounded-xl">
                    <Calendar className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-lg text-white">Upcoming Exchange Sessions</h2>
                    <p className="text-[11px] text-gray-400">Class schedule & active meetings indicators</p>
                  </div>
                </div>
                <Link
                  to="/sessions?panel=add"
                  className="bg-purple-900/40 hover:bg-purple-800/60 text-purple-300 font-mono text-[10px] border border-purple-500/20 rounded-lg px-2.5 py-1.5 transition-colors"
                >
                  Create Schedule
                </Link>
              </div>

              {upcomingSessions.length === 0 ? (
                <div className="text-center py-10 bg-[#0c0a0f]/55 border border-white/5 rounded-2xl">
                  <AlertCircle className="w-8 h-8 text-purple-500/40 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm">No scheduled swaps detected on your calendar yet.</p>
                  <p className="text-xs text-purple-400 mt-1">Visit the "Explore Peers" feed to coordinate matches!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingSessions.map((sess) => {
                    const amITeacher = sess.teacherId === user.id;
                    const counterpart = amITeacher ? sess.learner : sess.teacher;

                    return (
                      <div
                        key={sess.id}
                        className="bg-[#100d1c] border border-purple-500/15 p-5 rounded-2xl space-y-4 shadow-sm"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <span className={`inline-block text-[9px] tracking-wider uppercase font-mono px-2 py-0.5 rounded ${
                              amITeacher
                                ? "bg-purple-950 text-purple-300 border border-purple-500/20"
                                : "bg-cyan-950 text-cyan-300 border border-cyan-500/20"
                            }`}>
                              {amITeacher ? "I am Mentoring" : "I am Learning"}
                            </span>
                            <h3 className="font-display font-medium text-white text-base leading-snug">{sess.topic}</h3>
                            <p className="text-xs text-gray-400">
                              With: <span className="font-semibold text-white">{counterpart?.name}</span>
                            </p>
                          </div>

                          <div className="text-left sm:text-right text-[11px] font-mono text-cyan-400 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                            <p>📆 {sess.date}</p>
                            <p>⏰ {sess.time} ({sess.duration})</p>
                          </div>
                        </div>

                        {/* Gemini-generated study roadmap / agenda brief snippet */}
                        {sess.aiAgenda && (
                          <div className="bg-[#0c0a0f] text-xs p-3.5 rounded-xl border border-white/5 font-mono text-left">
                            <h4 className="text-[10px] text-purple-300 font-bold tracking-wider uppercase mb-1 flex items-center space-x-1">
                              <Sparkles className="w-3 h-3 text-cyan-400 fill-cyan-400" />
                              <span>AI-Generated Prep Guide</span>
                            </h4>
                            <p className="text-[11px] text-gray-300 mb-2">Checklist: {sess.aiAgenda.checklist?.slice(0, 2).join(", ")}</p>
                            <div className="text-[10px] text-gray-400">
                              Objective: {sess.aiAgenda.objectives?.[0]}
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2.5 pt-2 border-t border-white/5 justify-between items-center">
                          <a
                            href={sess.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1.5 text-xs text-cyan-400 font-semibold hover:underline"
                          >
                            <Video className="w-4 h-4 text-emerald-400" />
                            <span>Launch Google Meet</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>

                          <button
                            onClick={() => {
                              setCompletingSession(sess);
                              setCompletionNotes("");
                            }}
                            className="bg-emerald-950/60 hover:bg-emerald-800/80 text-emerald-300 text-xs px-4 py-2 rounded-xl border border-emerald-500/30 transition-all font-semibold"
                          >
                            Mark Completed & Summarize
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recharts Analytics Dashboard */}
            <div className="glass-panel p-6 rounded-3xl border border-purple-500/10">
              <div className="flex items-center space-x-2 mb-6">
                <div className="p-1.5 bg-cyan-950/50 rounded-lg">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base text-white">Your Skills Growth Growth Index</h3>
                  <p className="text-[10px] text-gray-400 font-mono">Academic exchange metrics tracking monthly loop completions</p>
                </div>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSwaps" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} tickLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#161225", borderColor: "rgba(124, 58, 237, 0.2)", borderRadius: "12px", fontSize: "11px" }} />
                    <CartesianGrid stroke="#1e1b29" strokeDasharray="3 3" />
                    <Area type="monotone" dataKey="Swaps" stroke="#7c3aed" fillOpacity={1} fill="url(#colorSwaps)" />
                    <Area type="monotone" dataKey="LearnHours" stroke="#06b6d4" fillOpacity={1} fill="url(#colorHours)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-purple-500/10 text-center font-mono text-[10px] text-gray-400">
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-purple-500" />
                  <span>Purple: Swap Milestones Completed</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span>Cyan: Total Swapped Study Hours</span>
                </div>
              </div>
            </div>

            {/* Recent closed sessions requiring review trigger */}
            <div className="glass-panel p-6 rounded-3xl border border-purple-500/10">
              <h3 className="font-display font-bold text-base text-white mb-4">Completed Swap Archives</h3>
              {completedSessions.length === 0 ? (
                <p className="text-gray-400 text-xs py-2">No completed swap coordinates recorded. Complete current sessions to unlock!</p>
              ) : (
                <div className="space-y-3">
                  {completedSessions.map((sess) => (
                    <div
                      key={sess.id}
                      className="bg-[#0c0a0f] border border-white/5 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-white font-display text-sm leading-none">{sess.topic}</p>
                        {sess.aiSummary && <p className="text-gray-400 leading-normal">{sess.aiSummary.summary}</p>}
                      </div>

                      <button
                        onClick={() => {
                          setReviewingSession(sess);
                        }}
                        className="bg-indigo-950 hover:bg-indigo-900 border border-indigo-500/30 px-3.5 py-1.5 rounded-lg text-indigo-300 font-mono text-[10px] flex-shrink-0"
                      >
                        Submit Peer Review
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Area (Spans 1 column) */}
          <div className="space-y-8 text-left">
            {/* Connection Swap Inbound request widget box */}
            <div className="glass-panel p-6 rounded-3xl border border-purple-500/10 text-left">
              <div className="flex items-center space-x-2 mb-4">
                <Inbox className="w-5 h-5 text-cyan-400" />
                <h3 className="font-display font-black text-white text-base">Inbound Requests</h3>
              </div>

              {pendingRequests.length === 0 ? (
                <div className="bg-[#0c0a0f]/50 p-6 rounded-2xl border border-white/5 text-center">
                  <p className="text-xs text-gray-400">No incoming swap requests at the moment.</p>
                  <Link
                    to="/explore"
                    className="text-[10px] text-cyan-400 uppercase tracking-wider font-mono hover:underline mt-2 inline-block"
                  >
                    Find peers to invite →
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="bg-[#161225] p-4 rounded-2xl border border-purple-500/15 space-y-3"
                    >
                      <div className="flex items-center space-x-2.5">
                        <img
                          src={req.sender?.profilePhoto}
                          alt={req.sender?.name}
                          className="w-9 h-9 rounded-full border border-purple-500/30 object-cover"
                        />
                        <div className="text-xs">
                          <p className="font-bold text-white">{req.sender?.name}</p>
                          <p className="text-[10px] text-purple-300 max-w-[155px] truncate font-mono">{req.sender?.college}</p>
                        </div>
                      </div>

                      <div className="text-xs bg-[#0c0a0f] p-2.5 rounded-xl border border-white/5 text-gray-300 font-sans">
                        <p className="mb-1"><span className="text-purple-300 font-mono text-[10px]">Offers:</span> {req.teachSkill}</p>
                        <p className="mb-2"><span className="text-cyan-300 font-mono text-[10px]">Wants:</span> {req.learnSkill}</p>
                        <p className="text-[11px] text-gray-400 line-clamp-2 italic font-serif">"{req.notes}"</p>
                      </div>

                      <div className="flex space-x-1.5 text-xs font-mono">
                        <button
                          onClick={() => handleRequestStatus(req.id, "accepted")}
                          className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white py-1.5 rounded-lg font-bold"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleRequestStatus(req.id, "rejected")}
                          className="flex-1 bg-red-950/30 text-rose-300 hover:bg-red-900/30 border border-red-500/20 py-1.5 rounded-lg"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Community Feed Responses Inbox */}
            <div className="glass-panel p-6 rounded-3xl border border-purple-500/10 text-left">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="w-5 h-5 text-purple-300" />
                  <h3 className="font-display font-black text-white text-base">Post Responses</h3>
                </div>
                {feedResponses.length > 0 && (
                  <span className="bg-purple-950 border border-purple-500/40 text-purple-300 font-mono text-[10px] px-2 py-0.5 rounded-full font-bold">
                    {feedResponses.length} total
                  </span>
                )}
              </div>

              {feedResponses.length === 0 ? (
                <div className="bg-[#0c0a0f]/50 p-6 rounded-2xl border border-white/5 text-center">
                  <p className="text-[11px] text-gray-400 font-sans">No message responses received on your posts.</p>
                  <Link
                    to="/feed"
                    className="text-[10px] text-purple-300 uppercase tracking-wider font-mono hover:underline mt-2 inline-block font-bold text-glow"
                  >
                    Share a post to start chatting →
                  </Link>
                </div>
              ) : (
                <div className="space-y-4 max-h-[355px] overflow-y-auto pr-1">
                  {feedResponses.map((res) => (
                    <div
                      key={res.id}
                      className="bg-[#120f1e]/80 p-3 rounded-2xl border border-purple-500/10 space-y-2 font-sans"
                    >
                      <div className="flex items-center space-x-2">
                        <img
                          src={res.senderPhoto}
                          alt={res.senderName}
                          className="w-7 h-7 rounded-full border border-purple-500/25 object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <p className="text-xs font-bold text-white leading-tight">{res.senderName}</p>
                          <span className="text-[9px] text-gray-400 font-mono block mt-0.5">
                            {new Date(res.createdAt).toLocaleDateString()} at {new Date(res.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>

                      <div className="text-[11px] bg-[#07050a] p-2.5 rounded-xl border border-purple-500/5 text-gray-300">
                        <p className="text-[9px] text-purple-300 font-mono mb-1 truncate">
                          Thread: "{res.postTitle}"
                        </p>
                        <p className="font-sans text-white text-[11px] leading-relaxed italic">
                          "{res.content}"
                        </p>
                      </div>

                      <div className="text-right">
                        <Link
                          to={`/explore?id=${res.senderId}`}
                          className="inline-flex items-center space-x-1 text-[10px] text-cyan-400 font-mono hover:underline hover:text-cyan-300"
                        >
                          <span>Coordinate / View Profile</span>
                          <ChevronRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Badges and achievements cabinet */}
            <div className="glass-panel p-6 rounded-3xl border border-purple-500/10">
              <div className="flex items-center space-x-2 mb-4">
                <Award className="w-5 h-5 text-purple-400 text-glow" />
                <h3 className="font-display font-black text-white text-base">Student Cabin Badges</h3>
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {[
                  { id: "First Mentor", name: "Mentor Icon", desc: "Successfully scheduled first class exchange", color: "from-amber-600 to-yellow-500" },
                  { id: "First Learner", name: "Learner Shield", desc: "First connection made seeking wisdom", color: "from-cyan-600 to-teal-500" },
                  { id: "Top Teacher", name: "Knowledge Master", desc: "Delivered premium sessions consistently", color: "from-purple-600 to-indigo-500" },
                  { id: "Knowledge Champion", name: "Insight Crown", desc: "Held over 5 peer-to-peer swaps", color: "from-rose-600 to-pink-500" },
                ].map((badge) => {
                  const unlocked = user.badges?.includes(badge.id);
                  return (
                    <div
                      key={badge.id}
                      title={badge.id + ": " + badge.desc}
                      className={`relative flex flex-col items-center justify-center p-2 rounded-xl border text-center group cursor-pointer ${
                        unlocked
                          ? "bg-purple-950/20 border-purple-500/30"
                          : "bg-black/40 border-white/5 opacity-30"
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${badge.color} p-0.5 flex items-center justify-center mb-1`}>
                        <div className="w-full h-full bg-[#0c0a0f] rounded-full flex items-center justify-center">
                          <Award className="w-3.5 h-3.5 text-white" />
                        </div>
                      </div>
                      <span className="text-[9px] font-mono tracking-tighter text-gray-300 capitalize truncate max-w-full">
                        {badge.id.split(" ")[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Action Navigation links */}
            <div className="glass-panel p-6 rounded-3xl border border-purple-500/10 space-y-3 text-xs">
              <h3 className="font-display font-bold text-white text-sm">Quick Actions</h3>
              <Link
                to="/explore"
                className="flex items-center justify-between p-3 rounded-2xl bg-[#161225] hover:bg-[#1f1935] border border-white/5 transition-all text-gray-300 hover:text-white"
              >
                <span>Browse Student Swaps Directory</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/ai-hub"
                className="flex items-center justify-between p-3 rounded-2xl bg-[#161225] hover:bg-[#1f1935] border border-white/5 transition-all text-gray-300 hover:text-white"
              >
                <span>Generate Career Learning Roadmaps</span>
                <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL 1: Completion notes summary generator */}
      {completingSession && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-[#161225] border border-purple-500/20 rounded-3xl p-6 sm:p-8 space-y-5 text-left"
          >
            <div>
              <h3 className="font-display font-extrabold text-xl text-white">Consolidate Swapping Session</h3>
              <p className="text-xs text-gray-400 mt-1">
                Enter study notes. Google Gemini AI will compile agenda checklists and summaries files.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase font-mono text-purple-300 font-semibold">Active Session Notes</label>
              <textarea
                required
                placeholder="What objectives did we complete? e.g. We practiced premiere clips timeline splicing and cut key-frames."
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                className="w-full glass-input rounded-xl p-3 text-xs h-28 resize-none"
              />
            </div>

            <div className="flex space-x-2 font-mono text-xs">
              <button
                onClick={submitSessionComplete}
                disabled={completingSubmitting || !completionNotes}
                className="flex-1 bg-cyan-600 text-white font-bold py-2.5 rounded-xl disabled:opacity-40"
              >
                {completingSubmitting ? "Gemini Compiling Files..." : "Generate AI Summary"}
              </button>
              <button
                onClick={() => setCompletingSession(null)}
                className="bg-white/5 text-gray-300 py-2.5 px-4 rounded-xl border border-white/10"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL 2: Submit Review Feedback Modal */}
      {reviewingSession && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-[#161225] border border-purple-500/20 rounded-3xl p-6 sm:p-8 space-y-6 text-left animate-fade-in"
          >
            <div>
              <h3 className="font-display font-extrabold text-xl text-white">Rate Study Subsid</h3>
              <p className="text-xs text-secondary text-gray-400 mt-1">
                Your rating helps generate weekly leaderboards and verifies peer expertise.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-purple-300 font-mono">
                  <span>Communication (Rating: {commRating}/5)</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={commRating}
                  onChange={(e) => setCommRating(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-purple-300 font-mono">
                  <span>Knowledge (Rating: {knowRating}/5)</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={knowRating}
                  onChange={(e) => setKnowRating(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-purple-300 font-mono">
                  <span>Helpfulness (Rating: {helpRating}/5)</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={helpRating}
                  onChange={(e) => setHelpRating(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase font-mono text-purple-300 font-semibold">Written Comment</label>
                <textarea
                  required
                  placeholder="Tell us what went exceptionally well. Gemini will extract sentiment."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full glass-input rounded-xl p-3 text-xs h-20 resize-none animate-fade-in"
                />
              </div>
            </div>

            <div className="flex space-x-2 font-mono text-xs">
              <button
                onClick={submitReviewFeedback}
                disabled={reviewSubmitting || !reviewComment}
                className="flex-1 bg-cyan-600 text-white font-bold py-2.5 rounded-xl disabled:opacity-40"
              >
                {reviewSubmitting ? "Analyzing Sentiment..." : "Submit Peer Review"}
              </button>
              <button
                onClick={() => setReviewingSession(null)}
                className="bg-white/5 text-gray-300 py-2.5 px-4 rounded-xl border border-white/10"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL 3: Edit Profile Detail Settings */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-2xl bg-[#110f1c] border border-cyan-400/20 rounded-3xl p-6 sm:p-8 space-y-6 text-left shadow-2xl my-8 animate-fade-in"
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-display font-extrabold text-xl text-white tracking-tight flex items-center gap-2">
                  <Edit2 className="w-5 h-5 text-cyan-400" />
                  <span>Update Developer Profile</span>
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Adjust your student card coordinates. This updates your public explore identity.
                </p>
              </div>
              <button
                onClick={() => setIsEditProfileOpen(false)}
                className="p-1 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-purple-300 font-semibold">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-[#0c0a14] border border-purple-500/20 rounded-xl p-3 text-xs text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-all animate-fade-in"
                    placeholder="e.g. Alexis Carter"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-purple-300 font-semibold">Academic Year</label>
                  <input
                    type="text"
                    required
                    value={editYear}
                    onChange={(e) => setEditYear(e.target.value)}
                    className="w-full bg-[#0c0a14] border border-purple-500/20 rounded-xl p-3 text-xs text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-all animate-fade-in"
                    placeholder="e.g. 3rd Year, Sophomore"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-purple-300 font-semibold">College / University</label>
                  <input
                    type="text"
                    required
                    value={editCollege}
                    onChange={(e) => setEditCollege(e.target.value)}
                    className="w-full bg-[#0c0a14] border border-purple-500/20 rounded-xl p-3 text-xs text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-all animate-fade-in"
                    placeholder="e.g. MIT, Stanford"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-purple-300 font-semibold">Department / Branch</label>
                  <input
                    type="text"
                    required
                    value={editBranch}
                    onChange={(e) => setEditBranch(e.target.value)}
                    className="w-full bg-[#0c0a14] border border-purple-500/20 rounded-xl p-3 text-xs text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-all animate-fade-in"
                    placeholder="e.g. Computer Science"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-mono text-purple-300 font-semibold">Developer Bio</label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full bg-[#0c0a14] border border-purple-500/20 rounded-xl p-3 text-xs text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/20 outline-none h-16 resize-none transition-all animate-fade-in"
                  placeholder="Tell peers what languages and tech stacks you specialize in..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-purple-300 font-semibold flex items-center justify-between">
                    <span>Teaches (comma separated)</span>
                    <span className="text-[9px] text-gray-400 lowercase font-normal font-mono">divided by commas</span>
                  </label>
                  <input
                    type="text"
                    value={editSkillsToTeach}
                    onChange={(e) => setEditSkillsToTeach(e.target.value)}
                    className="w-full bg-[#0c0a14] border border-purple-500/20 rounded-xl p-3 text-xs text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-all text-purple-300 font-mono animate-fade-in"
                    placeholder="Python, React, Figma"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono text-purple-300 font-semibold flex items-center justify-between">
                    <span>Learns (comma separated)</span>
                    <span className="text-[9px] text-gray-400 lowercase font-normal font-mono">divided by commas</span>
                  </label>
                  <input
                    type="text"
                    value={editSkillsToLearn}
                    onChange={(e) => setEditSkillsToLearn(e.target.value)}
                    className="w-full bg-[#0c0a14] border border-purple-500/20 rounded-xl p-3 text-xs text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-all text-cyan-300 font-mono animate-fade-in"
                    placeholder="Rust, Solidity, UX Research"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5 col-span-1">
                  <label className="text-[10px] uppercase font-mono text-purple-300 font-semibold">Weekly Availability</label>
                  <input
                    type="text"
                    value={editAvailability}
                    onChange={(e) => setEditAvailability(e.target.value)}
                    className="w-full bg-[#0c0a14] border border-purple-500/20 rounded-xl p-3 text-xs text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-all animate-fade-in"
                    placeholder="e.g. Weekends, 4 hrs/week"
                  />
                </div>

                <div className="space-y-1.5 col-span-1">
                  <label className="text-[10px] uppercase font-mono text-purple-300 font-semibold">GitHub URL</label>
                  <input
                    type="url"
                    value={editGithub}
                    onChange={(e) => setEditGithub(e.target.value)}
                    className="w-full bg-[#0c0a14] border border-purple-500/20 rounded-xl p-3 text-xs text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-all animate-fade-in"
                    placeholder="e.g. https://github.com/alexis"
                  />
                </div>

                <div className="space-y-1.5 col-span-1">
                  <label className="text-[10px] uppercase font-mono text-purple-300 font-semibold">LinkedIn URL</label>
                  <input
                    type="url"
                    value={editLinkedin}
                    onChange={(e) => setEditLinkedin(e.target.value)}
                    className="w-full bg-[#0c0a14] border border-purple-500/20 rounded-xl p-3 text-xs text-white focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-all animate-fade-in"
                    placeholder="e.g. https://linkedin.com/in/alexis"
                  />
                </div>
              </div>

              <div className="flex space-x-3 font-mono text-xs pt-4 border-t border-purple-500/10">
                <button
                  type="submit"
                  disabled={isUpdatingProfile}
                  className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 rounded-xl disabled:opacity-40 transition-all flex items-center justify-center gap-2"
                >
                  {isUpdatingProfile ? (
                    <>
                      <Loader2 className="w-4 h-4 text-white animate-spin" />
                      <span>Updating Coordinates...</span>
                    </>
                  ) : (
                    <span>Save Coordinates</span>
                  )}
                </button>
                <button
                  onClick={() => setIsEditProfileOpen(false)}
                  type="button"
                  className="bg-[#0e0c15] hover:bg-white/5 text-gray-300 py-3 px-5 rounded-xl border border-white/10 transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
