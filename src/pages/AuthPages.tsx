import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { motion } from "motion/react";
import { Sparkles, Mail, Lock, User, GraduationCap, MapPin, Tag, Plus, X, Globe, MessageSquare, Clock } from "lucide-react";

export const AuthPages: React.FC = () => {
  const navigate = useNavigate();
  const { login, register, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get("tab") || "login";

  // State
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Input states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [college, setCollege] = useState("Indian Institute of Technology, Bombay");
  const [branch, setBranch] = useState("Computer Science");
  const [year, setYear] = useState("3rd Year");
  const [bio, setBio] = useState("");
  const [availability, setAvailability] = useState("Weekends");

  // Skills setup chips states
  const [teachInput, setTeachInput] = useState("");
  const [skillsToTeach, setSkillsToTeach] = useState<string[]>(["React.js", "Tailwind CSS"]);
  const [learnInput, setLearnInput] = useState("");
  const [skillsToLearn, setSkillsToLearn] = useState<string[]>(["UI/UX Design", "Figma"]);

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const handleTabChange = (tab: "login" | "register") => {
    setSearchParams({ tab });
    setErrorMsg("");
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg("Please fill in email and password validation rules.");
      return;
    }
    setLoading(true);
    setErrorMsg("");
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed credentials match.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setErrorMsg("Name, email and password are required credentials.");
      return;
    }
    if (skillsToTeach.length === 0 || skillsToLearn.length === 0) {
      setErrorMsg("Please specify at least one skill to teach and one to learn.");
      return;
    }
    setLoading(true);
    setErrorMsg("");
    try {
      await register({
        name,
        email,
        password,
        college,
        branch,
        year,
        bio,
        availability,
        skillsToTeach,
        skillsToLearn
      });
      navigate("/dashboard");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed student configuration setup.");
    } finally {
      setLoading(false);
    }
  };

  // Teach Skills Adder
  const addTeachSkill = () => {
    const trimmed = teachInput.trim();
    if (trimmed && !skillsToTeach.includes(trimmed)) {
      setSkillsToTeach([...skillsToTeach, trimmed]);
      setTeachInput("");
    }
  };

  const removeTeachSkill = (index: number) => {
    setSkillsToTeach(skillsToTeach.filter((_, i) => i !== index));
  };

  // Learn Skills Adder
  const addLearnSkill = () => {
    const trimmed = learnInput.trim();
    if (trimmed && !skillsToLearn.includes(trimmed)) {
      setSkillsToLearn([...skillsToLearn, trimmed]);
      setLearnInput("");
    }
  };

  const removeLearnSkill = (index: number) => {
    setSkillsToLearn(skillsToLearn.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-[#0c0a0f] min-h-[calc(screen-16)] relative flex items-center justify-center p-4 py-16 bg-grid-ambient">
      <div className="absolute top-10 left-10 w-72 h-72 bg-purple-600/5 blur-[80px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-600/5 blur-[80px] rounded-full pointer-events-none" />

      <div className="w-full max-w-2xl relative z-10">
        {/* Toggle tabs */}
        <div className="flex bg-[#161225] p-1.5 rounded-2xl border border-purple-500/10 mb-8 max-w-xs mx-auto shadow-inner">
          <button
            onClick={() => handleTabChange("login")}
            className={`flex-1 text-center py-2.5 rounded-xl text-sm font-semibold transition-all ${
              currentTab === "login"
                ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/10"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => handleTabChange("register")}
            className={`flex-1 text-center py-2.5 rounded-xl text-sm font-semibold transition-all ${
              currentTab === "register"
                ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/10"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Join Exchange
          </button>
        </div>

        {/* Auth Forms */}
        <div className="glass-panel p-6 sm:p-10 rounded-3xl border border-purple-500/15 shadow-2xl">
          {/* Form Header */}
          <div className="text-center mb-8">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
              {currentTab === "login" ? "Welcome back to SkillSphere" : "Let’s build your learn profile"}
            </h2>
            <p className="text-sm text-gray-400 mt-2">
              {currentTab === "login"
                ? "Connect with study partners and access AI features"
                : "Connect with students offering and seeking expert lessons"}
            </p>
          </div>

          {errorMsg && (
            <div className="bg-red-950/20 border border-red-500/30 text-rose-300 text-xs sm:text-sm rounded-xl p-4 mb-6 font-mono">
              ⚠ {errorMsg}
            </div>
          )}

          {currentTab === "login" ? (
            /* LOGIN CARD */
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-purple-300">
                  Email Block
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    required
                    placeholder="student@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-purple-300">
                  Password Secret
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-purple-500/10 hover:shadow-purple-500/30 disabled:opacity-50 text-sm"
              >
                {loading ? "Verifying Credentials Schema..." : "Sign In & Enter"}
              </button>
            </form>
          ) : (
            /* REGISTER CARD */
            <form onSubmit={handleRegisterSubmit} className="space-y-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-400 border-b border-white/5 pb-2">
                1. Basic Student Info
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-purple-300">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-purple-300">
                    Academic Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      required
                      placeholder="jane@college.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-purple-300">
                  Password Setup
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    required
                    placeholder="Make it strong"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-purple-300">
                    College Block
                  </label>
                  <select
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    className="w-full glass-input rounded-xl py-3 px-3 text-sm"
                  >
                    <option value="Indian Institute of Technology, Bombay">IIT Bombay</option>
                    <option value="Delhi Technological University">Delhi Tech University</option>
                    <option value="BITS Pilani">BITS Pilani</option>
                    <option value="Indian Institute of Science">IISc Bangalore</option>
                    <option value="National Institute of Technology">NIT School</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-purple-300">
                    Branch / Major
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Design"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full glass-input rounded-xl py-3 px-3.5 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-purple-300">
                    Year State
                  </label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full glass-input rounded-xl py-3 px-3 text-sm"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-purple-300">
                    Intro Bio (Under 250 words)
                  </label>
                  <textarea
                    placeholder="Short bio explaining interests, learning styles..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full glass-input rounded-xl py-3 px-3.5 text-sm h-20 resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-purple-300">
                    Availability Layout
                  </label>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="w-full glass-input rounded-xl py-3 px-3 text-sm"
                  >
                    <option value="Weekends">Weekends Only</option>
                    <option value="Weekday evenings">Weekday evenings (after 6 PM)</option>
                    <option value="Tuesday & Thursday">Tuesday & Thursday Afternoon</option>
                    <option value="Flexible timings">Flexible Weekly hours</option>
                  </select>
                </div>
              </div>

              {/* Skills Setup */}
              <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-400 border-b border-white/5 pt-2 pb-2">
                2. Skills Mapping Hub
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Teach block */}
                <div className="space-y-3.5">
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-purple-300">
                    Superpowers I Can Teach
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="React, Java, Guitar, Figma"
                      value={teachInput}
                      onChange={(e) => setTeachInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTeachSkill())}
                      className="flex-1 glass-input rounded-xl py-2 px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={addTeachSkill}
                      className="bg-purple-900/40 border border-purple-500/30 text-white rounded-xl px-2.5 hover:bg-purple-800/60"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {/* Teach Chips Container */}
                  <div className="flex flex-wrap gap-1.5 min-h-[44px] bg-[#0c0a0f] p-2 rounded-xl border border-white/5">
                    {skillsToTeach.map((s, idx) => (
                      <span key={idx} className="inline-flex items-center space-x-1 bg-purple-950/40 border border-purple-500/20 text-purple-200 text-xs px-2.5 py-1 rounded-full">
                        <span>{s}</span>
                        <button type="button" onClick={() => removeTeachSkill(idx)} className="text-purple-400 hover:text-white">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                    {skillsToTeach.length === 0 && <span className="text-[10px] text-gray-500 p-1">No teach chips mapped</span>}
                  </div>
                </div>

                {/* Learn block */}
                <div className="space-y-3.5">
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-purple-300">
                    Skills I Want to Learn
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="UI/UX, Python, Video Editing"
                      value={learnInput}
                      onChange={(e) => setLearnInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLearnSkill())}
                      className="flex-1 glass-input rounded-xl py-2 px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={addLearnSkill}
                      className="bg-cyan-950/40 border border-cyan-500/30 text-white rounded-xl px-2.5 hover:bg-cyan-800/60"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {/* Learn Chips Container */}
                  <div className="flex flex-wrap gap-1.5 min-h-[44px] bg-[#0c0a0f] p-2 rounded-xl border border-white/5">
                    {skillsToLearn.map((s, idx) => (
                      <span key={idx} className="inline-flex items-center space-x-1 bg-cyan-950/40 border border-cyan-500/20 text-cyan-200 text-xs px-2.5 py-1 rounded-full">
                        <span>{s}</span>
                        <button type="button" onClick={() => removeLearnSkill(idx)} className="text-cyan-400 hover:text-white">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                    {skillsToLearn.length === 0 && <span className="text-[10px] text-gray-500 p-1">No learn chips mapped</span>}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg hover:shadow-cyan-400/20 disabled:opacity-50 text-sm"
              >
                {loading ? "Constructing Portfolio Sandbox..." : "Complete Setup & Launch Dashboard"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
