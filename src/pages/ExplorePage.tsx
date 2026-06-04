import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.js";
import { User, SparkMatchAnalysis } from "../types.js";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Filter,
  Star,
  Sparkles,
  Award,
  Video,
  MapPin,
  Clock,
  Send,
  Linkedin,
  Github,
  X,
  Bookmark,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  SlidersHorizontal
} from "lucide-react";

export const ExplorePage: React.FC = () => {
  const { user, token, toggleBookmark } = useAuth();

  // Profiles data states
  const [users, setUsers] = useState<User[]>([]);
  const [fetching, setFetching] = useState(true);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");
  const [selectedCollege, setSelectedCollege] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [minRating, setMinRating] = useState(0);

  // Display detail floating modal
  const [selectedProfile, setSelectedProfile] = useState<User | null>(null);

  // Gemini Matching analytical states
  const [matchAnalysis, setMatchAnalysis] = useState<SparkMatchAnalysis | null>(null);
  const [matchAnalyzing, setMatchAnalyzing] = useState(false);

  // Sending Exchange Request modal states
  const [requestOpening, setRequestOpening] = useState(false);
  const [reqTeach, setReqTeach] = useState("");
  const [reqLearn, setReqLearn] = useState("");
  const [reqNotes, setReqNotes] = useState("");
  const [reqSending, setReqSending] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const loadProfiles = async () => {
    setFetching(true);
    try {
      const url = new URL("/api/users", window.location.origin);
      if (searchQuery) url.searchParams.set("query", searchQuery);
      if (selectedSkill) url.searchParams.set("skill", selectedSkill);
      if (selectedCollege) url.searchParams.set("college", selectedCollege);
      if (selectedYear) url.searchParams.set("year", selectedYear);
      if (selectedBranch) url.searchParams.set("branch", selectedBranch);
      if (minRating > 0) url.searchParams.set("rating", String(minRating));

      const res = await fetch(url.toString(), {
        headers: token ? { "Authorization": `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);

        // Auto-select peer relative to URL search parameter
        const searchParams = new URLSearchParams(window.location.search);
        const peerId = searchParams.get("peer") || searchParams.get("id");
        if (peerId && data.users) {
          const matchPeer = data.users.find((u: any) => u.id === peerId);
          if (matchPeer) {
            setSelectedProfile(matchPeer);
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    loadProfiles();
  }, [selectedSkill, selectedCollege, selectedYear, selectedBranch, minRating, token]);

  const handleSearchKeyPress = (e: React.FormEvent) => {
    e.preventDefault();
    loadProfiles();
  };

  const handleAnalyzeMatch = async (candidateId: string) => {
    if (!token) {
      triggerToast("🔐 Authenticated account required to trigger AI computations.");
      return;
    }
    setMatchAnalyzing(true);
    setMatchAnalysis(null);
    try {
      const res = await fetch(`/api/users/${candidateId}/match`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMatchAnalysis(data.match);
      } else {
        triggerToast("Failed to compute matching factors.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setMatchAnalyzing(false);
    }
  };

  const handleSendSwapRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedProfile) return;
    setReqSending(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          receiverId: selectedProfile.id,
          teachSkill: reqTeach,
          learnSkill: reqLearn,
          notes: reqNotes
        })
      });
      if (res.ok) {
        triggerToast(`🚀 Study swap request successfully transmitted to ${selectedProfile.name}!`);
        setRequestOpening(false);
        setReqNotes("");
        setSelectedProfile(null);
      } else {
        triggerToast("Could not send invite.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReqSending(false);
    }
  };

  // Pre-fill selection filters
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedSkill("");
    setSelectedCollege("");
    setSelectedYear("");
    setSelectedBranch("");
    setMinRating(0);
    // Reload users with clean params
    setTimeout(() => loadProfiles(), 50);
  };

  const isBookmarked = (id: string) => user?.bookmarkedUsers?.includes(id);

  return (
    <div className="bg-[#0c0a0f] min-h-screen text-gray-100 bg-grid-ambient pb-16">
      {/* Dynamic Toast feedback */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-5 right-5 z-50 bg-[#161225] border border-cyan-400/40 text-cyan-200 px-5 py-3 rounded-xl text-xs font-mono shadow-xl flex items-center space-x-2"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Header summary info */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="text-left">
            <h1 className="font-display font-extrabold text-3xl text-white tracking-tight">Discover Learning Peer Swapping</h1>
            <p className="text-xs text-gray-400">Expand boundaries: connect with students around academic skillsets</p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-mono">
            <span className="bg-purple-950/20 text-purple-300 border border-purple-500/10 rounded-lg px-2.5 py-1 flex items-center space-x-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Trending: UI/UX, React, Rust, Python, Video Splicing</span>
            </span>
          </div>
        </div>

        {/* Filter Workspace Control Deck */}
        <div className="glass-panel p-5 rounded-3xl border border-purple-500/15 mb-8">
          <form onSubmit={handleSearchKeyPress} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by topic, branch name, college, tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full glass-input rounded-xl py-3 pl-10 pr-4 text-xs font-medium"
              />
            </div>

            <div>
              <select
                value={selectedCollege}
                onChange={(e) => setSelectedCollege(e.target.value)}
                className="w-full glass-input rounded-xl py-3 px-3 text-xs"
              >
                <option value="">Select College</option>
                <option value="IIT Bombay">IIT Bombay</option>
                <option value="Delhi Technological University">Delhi Tech University</option>
                <option value="BITS Pilani">BITS Pilani</option>
                <option value="IISc Bangalore">IISc Bangalore</option>
              </select>
            </div>

            <div className="flex space-x-2 font-mono text-xs">
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl"
              >
                Filter Index
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="bg-white/5 border border-white/10 text-gray-300 px-3.5 rounded-xl hover:bg-white/10"
                title="Reset Parameters"
              >
                Clear
              </button>
            </div>
          </form>

          {/* Advanced granular filters */}
          <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-white/5 text-xs text-gray-400">
            <div className="flex items-center space-x-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-semibold uppercase tracking-wider font-mono text-[9px]">Granular Options:</span>
            </div>

            {/* Year selector */}
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-[#0c0a0f] border border-white/5 text-[10.5px] px-2.5 py-1 rounded"
            >
              <option value="">Year Level</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
            </select>

            {/* Skills tag shortcuts */}
            {["React.js", "UI/UX Design", "Python", "Video Editing", "Figma", "Guitar"].map((sk) => (
              <button
                key={sk}
                onClick={() => setSelectedSkill(selectedSkill === sk ? "" : sk)}
                className={`px-2 py-1 rounded transition-colors text-[10.5px] font-mono ${
                  selectedSkill === sk
                    ? "bg-purple-900 border border-purple-500 text-purple-200"
                    : "bg-[#0c0a0f] border border-white/5 hover:bg-purple-950/20 text-gray-400"
                }`}
              >
                #{sk}
              </button>
            ))}
          </div>
        </div>

        {/* Directory Listings Grid */}
        {fetching ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="glass-panel h-80 rounded-3xl animate-pulse border border-white/5 bg-white/5" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-20 glass-panel border border-purple-500/10 rounded-3xl">
            <HelpCircle className="w-12 h-12 text-purple-500/40 mx-auto mb-4" />
            <h3 className="font-display font-extrabold text-white text-lg">No Matching Student Swaps Found</h3>
            <p className="text-xs text-gray-400 max-w-md mx-auto mt-1">
              Adjust search filters or search queries to map wider peers availability structures.
            </p>
            <button
              onClick={resetFilters}
              className="bg-white/5 border border-white/10 hover:bg-white/10 px-4 py-2 text-xs rounded-xl mt-4 font-mono text-cyan-400"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {users.map((profile) => (
              <motion.div
                layout
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                key={profile.id}
                className="glass-panel text-left rounded-3xl relative overflow-hidden group border border-purple-500/10 shadow-lg flex flex-col h-full"
              >
                {/* Visual Top Highlight banner */}
                <div className="h-14 bg-gradient-to-r from-purple-600/20 via-indigo-600/10 to-cyan-400/20 relative" />

                {/* Profile detail card */}
                <div className="p-5 flex-1 flex flex-col -mt-7">
                  <div className="flex justify-between items-end mb-4">
                    <img
                      src={profile.profilePhoto}
                      alt={profile.name}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-[#161225] shadow-md bg-[#0c0a0f]"
                    />
                    <div className="flex space-x-1">
                      {token && (
                        <button
                          onClick={() => toggleBookmark(profile.id)}
                          className="p-1.5 sm:p-2 rounded-xl bg-[#161225] border border-white/5 hover:border-purple-500/25 transition-colors text-purple-300"
                          title="Bookmark Profile"
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isBookmarked(profile.id) ? "fill-purple-400 text-purple-400" : ""}`} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5">
                      <h3 className="font-display font-bold text-lg text-white group-hover:text-cyan-400 transition-colors">
                        {profile.name}
                      </h3>
                      {profile.rating >= 4.8 && (
                        <span className="bg-purple-950 px-1.5 py-0.5 border border-purple-500/30 text-[9px] uppercase font-mono text-purple-300 rounded font-semibold">
                          VERIFIED
                        </span>
                      )}
                    </div>
                    <p className="text-[10.5px] text-gray-400 font-mono line-clamp-1">📍 {profile.college}</p>
                    <p className="text-[10.5px] text-cyan-400 font-mono">{profile.branch} • {profile.year}</p>
                  </div>

                  {/* Bio brief */}
                  <p className="text-xs text-gray-300 leading-normal line-clamp-3 mt-3 mb-5 font-sans">
                    {profile.bio}
                  </p>

                  <div className="mt-auto space-y-3.5 border-t border-white/5 pt-4">
                    {/* Skills labels lists */}
                    <div className="space-y-2">
                      <div className="flex items-start text-[10.5px]">
                        <span className="font-mono text-purple-300 font-semibold w-14 flex-shrink-0 uppercase tracking-wide">Teach:</span>
                        <div className="flex flex-wrap gap-1 font-mono">
                          {profile.skillsToTeach?.slice(0, 3).map((s) => (
                            <span key={s} className="bg-purple-950/40 border border-purple-500/20 text-purple-200 text-[10px] px-2 py-0.5 rounded-lg">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-start text-[10.5px]">
                        <span className="font-mono text-cyan-300 font-semibold w-14 flex-shrink-0 uppercase tracking-wide">Learn:</span>
                        <div className="flex flex-wrap gap-1 font-mono">
                          {profile.skillsToLearn?.slice(0, 3).map((s) => (
                            <span key={s} className="bg-cyan-950/40 border border-cyan-500/20 text-cyan-200 text-[10px] px-2 py-0.5 rounded-lg">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Stats metrics */}
                    <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 pt-1">
                      <div className="flex items-center space-x-1">
                        <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                        <span className="text-white font-bold">{profile.rating}</span>
                        <span>({profile.totalSessions || 0} swaps)</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <Clock className="w-3 h-3 text-cyan-400" />
                        <span className="truncate max-w-[120px]">{profile.availability}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Primary Card action footer */}
                <div className="border-t border-purple-500/10 p-3 bg-purple-950/5 relative z-10 font-mono">
                  <button
                    onClick={() => {
                      setSelectedProfile(profile);
                      setMatchAnalysis(null);
                      setReqTeach(profile.skillsToTeach[0] || "");
                      setReqLearn(profile.skillsToLearn[0] || "");
                    }}
                    className="w-full text-center text-xs py-2 bg-[#161225] hover:bg-purple-900/30 text-cyan-400 rounded-xl transition-all border border-purple-500/20 font-bold"
                  >
                    View Swap Profile
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* FLOATING DETAIL MODAL DIALOG */}
      <AnimatePresence>
        {selectedProfile && (
          <div className="fixed inset-0 z-50 bg-black/85 overflow-y-auto p-4 flex items-center justify-center">
            {/* Backdrop cancel trigger */}
            <div className="absolute inset-0" onClick={() => setSelectedProfile(null)} />

            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-[#130f21] border border-purple-500/25 rounded-3xl overflow-hidden relative z-10 text-left my-8"
            >
              {/* Profile card topper */}
              <div className="h-28 bg-gradient-to-r from-purple-600/30 via-indigo-600/20 to-cyan-500/30 p-6 flex justify-between items-start">
                <span className="bg-purple-950/70 text-purple-300 font-mono text-[10px] uppercase font-semibold px-2.5 py-1 rounded border border-purple-500/20">
                  {selectedProfile.year} level student
                </span>
                <button
                  onClick={() => setSelectedProfile(null)}
                  className="p-1.5 rounded-full bg-black/40 text-gray-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Core Content */}
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 -mt-16 relative z-20">
                  <img
                    src={selectedProfile.profilePhoto}
                    alt={selectedProfile.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-4 border-[#130f21] shadow-xl bg-[#0c0a0f]"
                  />
                  <div className="text-center sm:text-left pt-2 space-y-1">
                    <h2 className="font-display font-black text-2xl text-white">{selectedProfile.name}</h2>
                    <p className="text-xs sm:text-sm text-cyan-400 font-mono">📍 {selectedProfile.college}</p>
                    <p className="text-xs text-purple-300 font-mono">{selectedProfile.branch}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-3">
                  {/* Left Column stats details */}
                  <div className="space-y-4">
                    <div className="bg-[#0c0a0f] p-4 rounded-2xl border border-white/5 space-y-2 font-mono text-xs">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider">Exchange Rating</p>
                      <div className="flex items-center space-x-1 text-base text-white font-bold">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span>{selectedProfile.rating} score</span>
                      </div>
                      <p className="text-[10px] text-purple-400">{selectedProfile.totalSessions || 0} completed swaps</p>
                    </div>

                    <div className="bg-[#0c0a0f] p-4 rounded-2xl border border-white/5 space-y-1 font-mono text-xs">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider">Availability</p>
                      <p className="text-white font-semibold">{selectedProfile.availability}</p>
                    </div>

                    {/* Links */}
                    <div className="flex gap-2">
                      <a
                        href={selectedProfile.linkedin ? `https://${selectedProfile.linkedin}` : "#"}
                        target="_blank"
                        className="flex-1 bg-white/5 border border-white/10 hover:border-purple-500/30 p-2.5 rounded-xl flex items-center justify-center text-gray-400 hover:text-white"
                      >
                        <Linkedin className="w-4 h-4 text-[#0077b5]" />
                      </a>
                      <a
                        href={selectedProfile.github ? `https://${selectedProfile.github}` : "#"}
                        target="_blank"
                        className="flex-1 bg-white/5 border border-white/10 hover:border-purple-500/30 p-2.5 rounded-xl flex items-center justify-center text-gray-400 hover:text-white"
                      >
                        <Github className="w-4 h-4" />
                      </a>
                    </div>
                  </div>

                  {/* Right Column Skills breakdown */}
                  <div className="md:col-span-2 space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-purple-300 font-semibold">Short Student Bio</h3>
                      <p className="text-xs text-gray-300 leading-normal font-sans">{selectedProfile.bio}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2 font-mono text-xs">
                      <div className="space-y-1.5">
                        <h4 className="text-purple-300 uppercase tracking-widest text-[9px] font-bold">Offer Teach Skills</h4>
                        <div className="flex flex-wrap gap-1">
                          {selectedProfile.skillsToTeach?.map((s) => (
                            <span key={s} className="bg-purple-950/40 border border-purple-500/20 text-purple-200 px-2 py-0.5 rounded text-[10px]">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <h4 className="text-cyan-300 uppercase tracking-widest text-[9px] font-bold">Wants Learn Skills</h4>
                        <div className="flex flex-wrap gap-1">
                          {selectedProfile.skillsToLearn?.map((s) => (
                            <span key={s} className="bg-cyan-950/40 border border-cyan-500/20 text-cyan-200 px-2 py-0.5 rounded text-[10px]">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* HIGHLIGHT: Gemini Powered Matching Section on detail modal */}
                <div className="bg-[#0c0a0f] border border-purple-500/20 rounded-2xl p-4 sm:p-5 text-xs text-left relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl" />
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 pb-3 border-b border-purple-500/10">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-4.5 h-4.5 text-glow text-cyan-400 animate-pulse fill-cyan-400" />
                      <div>
                        <h4 className="text-white font-bold font-display text-sm">Gemini Matching Analytics</h4>
                        <p className="text-[10px] text-gray-400">Calculate student study synergy coefficients</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleAnalyzeMatch(selectedProfile.id)}
                      disabled={matchAnalyzing}
                      className="bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 font-mono text-[10.5px] font-bold border border-purple-500/30 rounded-xl px-3.5 py-2 transition-all shadow-inner"
                    >
                      {matchAnalyzing ? "AI Calculating Matrices..." : "Compute Match Compatibility"}
                    </button>
                  </div>

                  {matchAnalysis ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-2 gap-4 font-mono">
                        <div className="flex items-center space-x-2 bg-purple-950/20 p-2.5 rounded-xl border border-purple-500/10 text-center">
                          <TrendingUp className="w-4 h-4 text-purple-400 flex-shrink-0" />
                          <div>
                            <p className="text-[9px] text-gray-400 uppercase leading-none mb-1">Compatibility</p>
                            <p className="text-base font-extrabold text-glow text-white">{matchAnalysis.matchPercentage}%</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 bg-cyan-950/20 p-2.5 rounded-xl border border-cyan-500/10 text-center">
                          <CheckCircle className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                          <div>
                            <p className="text-[9px] text-gray-400 uppercase leading-none mb-1">Collaboration Synergy</p>
                            <p className="text-base font-extrabold text-glow-cyan text-white">{matchAnalysis.collaborationScore}/100</p>
                          </div>
                        </div>
                      </div>

                      <div className="text-gray-300 leading-normal bg-purple-950/10 border border-purple-500/10 p-3 rounded-xl font-sans text-xs">
                        {matchAnalysis.explanation}
                      </div>

                      <div className="space-y-1.5 font-sans">
                        <p className="text-[10.5px] uppercase font-mono tracking-wider text-cyan-400 font-semibold">Suggested Co-Working Projects:</p>
                        <ul className="space-y-1 pl-3.5 list-disc text-gray-400 text-xs">
                          {matchAnalysis.suggestedOpportunities?.map((op, idx) => (
                            <li key={idx} className="leading-snug">{op}</li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="text-center py-6 border border-dashed border-purple-500/10 bg-[#0c0a0f]/50 rounded-xl">
                      <HelpCircle className="w-8 h-8 text-purple-500/20 mx-auto mb-1.5" />
                      <p className="text-[11px] font-mono text-gray-400">Press the button above to query Gemini AI analysis.</p>
                    </div>
                  )}
                </div>

                {/* Modal footer requests tools trigger */}
                {requestOpening ? (
                  <motion.form
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    onSubmit={handleSendSwapRequest}
                    className="bg-[#1c1830] p-4 rounded-2xl border border-purple-500/20 space-y-4 text-xs font-mono"
                  >
                    <h4 className="text-white font-bold">Propose Exchange Program parameters</h4>
                    <div className="grid grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label className="text-[10px] text-purple-300">Skill I teach Jane</label>
                        <select
                          value={reqTeach}
                          onChange={(e) => setReqTeach(e.target.value)}
                          className="w-full glass-input rounded-xl p-2.5 text-xs"
                        >
                          {user.skillsToTeach?.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-cyan-300 font-mono">Skill Jane teaches me</label>
                        <select
                          value={reqLearn}
                          onChange={(e) => setReqLearn(e.target.value)}
                          className="w-full glass-input rounded-xl p-2.5 text-xs"
                        >
                          {selectedProfile.skillsToTeach?.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400">Intro pitch notes</label>
                      <textarea
                        required
                        placeholder="Write a warm peer welcome notes... explaining when you want to learn!"
                        value={reqNotes}
                        onChange={(e) => setReqNotes(e.target.value)}
                        className="w-full glass-input p-3 rounded-xl h-16 resize-none"
                      />
                    </div>

                    <div className="flex space-x-2">
                      <button
                        type="submit"
                        disabled={reqSending}
                        className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 rounded-xl disabled:opacity-40"
                      >
                        {reqSending ? "Transmitting Swap Proposal..." : "Transmit Invitation"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRequestOpening(false)}
                        className="bg-white/5 border border-white/10 px-4 py-2 text-gray-300 rounded-xl"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.form>
                ) : (
                  <button
                    onClick={() => {
                      if (!token) {
                        triggerToast("🔐 Register/Login to initiate requests swaps!");
                        return;
                      }
                      setRequestOpening(true);
                    }}
                    className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:scale-[1.01] transition-transform text-white font-bold py-3.5 rounded-2xl text-center text-xs tracking-wider"
                  >
                    Send Swap Connection Proposal
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
