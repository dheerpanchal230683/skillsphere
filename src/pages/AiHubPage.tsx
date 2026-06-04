import React, { useState } from "react";
import { useAuth } from "../context/AuthContext.js";
import { CareerRoadmap, SkillGapResponse } from "../types.js";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Brain, Compass, Flag, Lightbulb, Target, AlertCircle, BookOpen, Clock, Layers, Star, Plus, CheckCircle } from "lucide-react";

export const AiHubPage: React.FC = () => {
  const { user, token } = useAuth();

  // Active view hub
  const [activeTab, setActiveTab] = useState<"roadmap" | "gap">("roadmap");

  // State: Roadmap Generator
  const [targetGoal, setTargetGoal] = useState("Full Stack Developer");
  const [roadmapOutput, setRoadmapOutput] = useState<CareerRoadmap | null>(null);
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);

  // State: Skill Gap Analyst
  const [desiredCareer, setDesiredCareer] = useState("AI Product Manager");
  const [gapOutput, setSkillGapResponse] = useState<SkillGapResponse | null>(null);
  const [analyzingGaps, setAnalyzingGaps] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg("");
    }, 4000);
  };

 const handleGenerateRoadmap = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!targetGoal) {
    setErrorMsg("Please enter a target goal.");
    return;
  }

  if (!token) {
    setErrorMsg("You must be logged in.");
    return;
  }

  setGeneratingRoadmap(true);
  setRoadmapOutput(null);
  setErrorMsg("");

  try {
    console.log("🚀 Calling /api/ai/roadmap");
    console.log("Token Present:", !!token);

    const res = await fetch("/api/ai/roadmap", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        goal: targetGoal,
      }),
    });

    console.log("Status:", res.status);
    console.log(
      "Content-Type:",
      res.headers.get("content-type")
    );

    const responseText = await res.text();

    console.log("Raw Response:", responseText);

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(
        "Server returned HTML instead of JSON. Check vite proxy or backend route."
      );
    }

    if (!res.ok) {
      throw new Error(
        data.error || "Roadmap generation failed."
      );
    }

    if (data.success) {
      setRoadmapOutput(data.roadmap);
      triggerToast("🎉 Roadmap created successfully!");
    } else {
      throw new Error(
        data.error || "Roadmap generation failed."
      );
    }
  } catch (err: any) {
    console.error(err);

    const errMsg =
      err.message || "Unable to generate roadmap.";

    setErrorMsg(errMsg);
    triggerToast(`⚠️ ${errMsg}`);
  } finally {
    setGeneratingRoadmap(false);
  }
};

 const handleAnalyzeGaps = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!desiredCareer) {
    setErrorMsg("Please enter a career.");
    return;
  }

  if (!token) {
    setErrorMsg("You must be logged in.");
    return;
  }

  setAnalyzingGaps(true);
  setSkillGapResponse(null);
  setErrorMsg("");

  try {
    console.log("🚀 Calling /api/ai/gap-analysis");

    const res = await fetch("/api/ai/gap-analysis", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        career: desiredCareer,
      }),
    });

    console.log("Status:", res.status);
    console.log(
      "Content-Type:",
      res.headers.get("content-type")
    );

    const responseText = await res.text();

    console.log("Raw Response:", responseText);

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(
        "Server returned HTML instead of JSON."
      );
    }

    if (!res.ok) {
      throw new Error(
        data.error || "Gap analysis failed."
      );
    }

    if (data.success) {
      setSkillGapResponse(data.analysis);
      triggerToast("🎉 Skill gap assessment complete!");
    } else {
      throw new Error(
        data.error || "Gap analysis failed."
      );
    }
  } catch (err: any) {
    console.error(err);

    const errMsg =
      err.message || "Unable to analyze gaps.";

    setErrorMsg(errMsg);
    triggerToast(`⚠️ ${errMsg}`);
  } finally {
    setAnalyzingGaps(false);
  }
};
  return (
    <div className="bg-[#0c0a0f] min-h-screen text-gray-100 bg-grid-ambient pb-16 relative">
      {/* Toast Alert Box */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.95 }}
            className="fixed top-6 right-6 z-50 bg-[#161225] border border-cyan-400/30 text-cyan-200 px-5 py-3 rounded-2xl text-xs font-mono shadow-2xl flex items-center space-x-3 max-w-sm"
          >
            <CheckCircle className="w-5 h-5 text-cyan-400 flex-shrink-0" />
            <span className="font-semibold">{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-left">
        {/* Hub Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="font-display font-extrabold text-3xl text-white tracking-tight flex items-center space-x-2">
              <Brain className="w-8 h-8 text-cyan-400 text-glow" />
              <span>SkillSphere AI Career Hub</span>
            </h1>
            <p className="text-xs text-gray-400">Map out professional roadmaps, audit skill gaps, and explore targeted study tracks</p>
          </div>

          {/* Tab selector */}
          <div className="flex bg-[#161225] p-1 rounded-xl border border-purple-500/10">
            <button
              onClick={() => {
                setActiveTab("roadmap");
                setErrorMsg("");
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold font-mono tracking-wide transition-all ${
                activeTab === "roadmap" ? "bg-purple-900/50 text-cyan-400 border border-purple-500/20" : "text-gray-400 hover:text-white"
              }`}
            >
              Phased Roadmap Generator
            </button>
            <button
              onClick={() => {
                setActiveTab("gap");
                setErrorMsg("");
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold font-mono tracking-wide transition-all ${
                activeTab === "gap" ? "bg-purple-900/50 text-cyan-400 border border-purple-500/20" : "text-gray-400 hover:text-white"
              }`}
            >
              Skill Gap Auditor
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-950/20 border border-red-500/30 text-rose-300 rounded-2xl p-4 mb-6 font-mono text-xs flex items-center space-x-2.5 max-w-xl">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {activeTab === "roadmap" ? (
          /* ROADMAP BLOCK GENERATOR */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-6">
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-purple-500/10">
                <div className="flex items-center space-x-2.5 mb-4">
                  <Compass className="w-5 h-5 text-purple-400" />
                  <h3 className="font-display font-black text-white text-base">Generate Phased Roadmap</h3>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed mb-6 font-sans">
                  Input your professional career target goal. Google Gemini AI compiles a structured timeline curriculum, topics lists, and mini milestone projects.
                </p>

                <form onSubmit={handleGenerateRoadmap} className="space-y-4 font-sans text-xs">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-purple-300 uppercase tracking-widest font-semibold">Desired Target Role</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Next.js Developer, AI Engineer..."
                      value={targetGoal}
                      onChange={(e) => setTargetGoal(e.target.value)}
                      className="w-full glass-input rounded-xl py-3 px-3.5 text-xs font-semibold"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={generatingRoadmap}
                    className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-bold py-3 rounded-xl transition-all font-mono uppercase tracking-wider text-[11px]"
                  >
                    {generatingRoadmap ? "Calculating Synergies Guide..." : "Generate AI Journey Map"}
                  </button>
                </form>
              </div>

              {/* Sample prompts */}
              <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-3">
                <h4 className="text-[10.5px] uppercase font-mono text-purple-300 font-bold tracking-wider">Example Templates:</h4>
                {["Blockchain Programmer", "AR Interface Designer", "Data Analyst Architect"].map((role) => (
                  <button
                    key={role}
                    onClick={() => setTargetGoal(role)}
                    className="w-full text-left bg-white/5 hover:bg-purple-950/20 border border-white/5 py-2 px-3 rounded-xl text-xs text-gray-300 transition-colors font-sans"
                  >
                    💡 Find path for "{role}"
                  </button>
                ))}
              </div>
            </div>

            {/* Display Roadmap Outputs */}
            <div className="lg:col-span-2">
              <AnimatePresence mode="wait">
                {generatingRoadmap ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="glass-panel p-10 rounded-3xl border border-purple-500/10 text-center space-y-4"
                  >
                    <div className="w-12 h-12 rounded-full border-2 border-dashed border-cyan-400 border-t-transparent animate-spin mx-auto" />
                    <div>
                      <h4 className="font-display font-bold text-white">Gemini AI Preparing Training Matrices</h4>
                      <p className="text-xs text-gray-400 mt-1 font-mono">Formulating curricula phases schedules and milestone project parameters...</p>
                    </div>
                  </motion.div>
                ) : roadmapOutput ? (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6 text-left"
                  >
                    {/* Header info card */}
                    <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-purple-500/15 bg-gradient-to-r from-[#18112e] to-black/40">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                        <div>
                          <span className="bg-purple-950 px-2 py-0.5 border border-purple-500/25 text-[9px] uppercase tracking-wider text-purple-300 font-mono">
                            COMPUTED AI CURRICULUM ROADMAP
                          </span>
                          <h2 className="font-display font-extrabold text-2xl text-white mt-1.5">{roadmapOutput.careerGoal}</h2>
                          <p className="text-xs text-gray-400 font-mono mt-0.5">Estimated timeline checklist: <b className="text-cyan-400">{roadmapOutput.timeline}</b></p>
                        </div>
                        <div className="p-3 bg-white/5 border border-white/5 rounded-2xl flex items-center space-x-1">
                          <Clock className="w-5 h-5 text-cyan-400" />
                          <span className="text-xs font-mono font-bold text-white">{roadmapOutput.timeline}</span>
                        </div>
                      </div>

                      {/* Expert tip banner */}
                      <p className="text-xs text-gray-300 leading-normal bg-purple-950/20 border border-purple-500/10 p-3.5 rounded-xl mt-4 font-sans italic">
                        💡 <b>Expert Advice:</b> "{roadmapOutput.expertTip}"
                      </p>
                    </div>

                    {/* Missing skills cabinet */}
                    <div className="bg-[#0c0a0f] border border-white/5 p-5 rounded-2xl font-mono text-xs space-y-2">
                      <h4 className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Lacking skills to teach / acquire:</h4>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {roadmapOutput.missingSkills?.map((sk, id) => (
                          <span key={id} className="bg-red-950/30 border border-red-500/20 text-rose-300 px-2.5 py-1 rounded text-[10.5px]">
                            ❌ {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Phased cards listings */}
                    <div className="space-y-4">
                      {roadmapOutput.phases?.map((ph, index) => (
                        <div
                          key={index}
                          className="bg-[#100d1c] border border-purple-500/10 p-6 rounded-2xl font-sans relative overflow-hidden flex flex-col sm:flex-row items-start gap-4 sm:gap-6"
                        >
                          <div className="w-10 h-10 rounded-full bg-cyan-950/80 border border-cyan-400/40 font-mono text-cyan-300 font-bold flex items-center justify-center flex-shrink-0 text-sm">
                            {index + 1}
                          </div>
                          <div className="space-y-3 flex-1 text-left">
                            <div className="flex justify-between items-start flex-wrap gap-2">
                              <div>
                                <h3 className="font-display font-medium text-white text-base leading-none">{ph.phaseName}</h3>
                                <p className="text-xs text-purple-400 font-mono mt-1">⌛ Period of Study: {ph.duration}</p>
                              </div>
                            </div>

                            <div className="pt-1.5">
                              <p className="text-[10.5px] font-mono tracking-widest uppercase font-bold text-gray-400 mb-1">Topics Core Checklist:</p>
                              <div className="flex flex-wrap gap-1">
                                {ph.topics?.map((topic, id) => (
                                  <span key={id} className="bg-white/5 px-2 py-0.5 rounded text-[10.5px] text-gray-300">
                                    {topic}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <p className="text-xs text-gray-300 bg-[#0c0a0f] p-2.5 rounded-xl border border-white/5 font-mono">
                              🎯 <b>Project Milestone:</b> {ph.practicalMilestone}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-center py-24 glass-panel border border-dashed border-purple-500/10 rounded-3xl">
                    <Target className="w-12 h-12 text-purple-500/20 mx-auto mb-3" />
                    <h3 className="font-display font-extrabold text-white text-lg">Phased Roadmap Sandbox Empty</h3>
                    <p className="text-xs text-gray-400 max-w-sm mx-auto mt-1">
                      Input your professional target career on the dashboard checklist planner above, and Gemini AI will parse complete custom coordinates.
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          /* SKILL GAP ANALYST DECK */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-6">
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-purple-500/10">
                <div className="flex items-center space-x-2.5 mb-4">
                  <Target className="w-5 h-5 text-cyan-400 text-glow-cyan" />
                  <h3 className="font-display font-black text-white text-base">Audit Profile Skill Gaps</h3>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed mb-6 font-sans">
                  Evaluate your current teach skillsets matching against professional desired roles. Compiles priority learning guides and aligns scoring coefficients.
                </p>

                <form onSubmit={handleAnalyzeGaps} className="space-y-4 font-sans text-xs">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-cyan-300 uppercase tracking-widest font-semibold">Desired Target Career</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. AI Product Manager, UI Architect..."
                      value={desiredCareer}
                      onChange={(e) => setDesiredCareer(e.target.value)}
                      className="w-full glass-input rounded-xl py-3 px-3.5 text-xs font-semibold"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={analyzingGaps}
                    className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-bold py-3 rounded-xl transition-all font-mono uppercase tracking-wider text-[11px]"
                  >
                    {analyzingGaps ? "Auditing profile gaps..." : "Audit Skill Gaps"}
                  </button>
                </form>
              </div>

              {/* Sample prompts */}
              <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-3">
                <h4 className="text-[10.5px] uppercase font-mono text-cyan-400 font-bold tracking-wider">Example Careers:</h4>
                {["Video Director", "Cybersecurity Analyst", "Quantitative Analytics"].map((car) => (
                  <button
                    key={car}
                    onClick={() => setDesiredCareer(car)}
                    className="w-full text-left bg-white/5 hover:bg-cyan-950/20 border border-white/5 py-2 px-3 rounded-xl text-xs text-gray-300 transition-colors font-sans"
                  >
                    💡 Analyze gaps for "{car}"
                  </button>
                ))}
              </div>
            </div>

            {/* Display Gap analysis outputs */}
            <div className="lg:col-span-2">
              <AnimatePresence mode="wait">
                {analyzingGaps ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="glass-panel p-10 rounded-3xl border border-purple-500/10 text-center space-y-4"
                  >
                    <div className="w-12 h-12 rounded-full border-2 border-dashed border-cyan-400 border-t-transparent animate-spin mx-auto" />
                    <div>
                      <h4 className="font-display font-bold text-white">Gemini Auditor Parsing Coordinates</h4>
                      <p className="text-xs text-gray-400 mt-1 font-mono">Assessing matching technical matrices and soft skills align guidelines...</p>
                    </div>
                  </motion.div>
                ) : gapOutput ? (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6 text-left font-sans text-xs"
                  >
                    <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-purple-500/15 bg-gradient-to-r from-[#18112e] to-black/40">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <span className="bg-purple-950 px-2 py-0.5 border border-purple-500/25 text-[9px] uppercase tracking-wider text-purple-300 font-mono">
                            AI SKILL GAP DEVIATION CERTIFICATE
                          </span>
                          <h2 className="font-display font-extrabold text-2xl text-white mt-1.5">{desiredCareer} Analysis</h2>
                        </div>
                        <div className="text-center font-mono py-1.5 px-4 bg-white/5 rounded-2xl">
                          <p className="text-gray-400 text-[9px] uppercase">Alignment Coefficient</p>
                          <p className="text-xl font-bold font-display text-cyan-400">{gapOutput.alignmentPercentage}%</p>
                        </div>
                      </div>

                      <p className="text-xs text-gray-300 leading-normal bg-purple-950/20 border border-purple-500/10 p-3.5 rounded-xl mt-4 italic font-sans">
                        🚩 <b>Expert Guidance:</b> "{gapOutput.briefAdvice}"
                      </p>
                    </div>

                    {/* Technical Gaps grids */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-[#100d1c] border border-purple-500/15 p-5 rounded-2xl space-y-3">
                        <h4 className="text-[10px] font-mono uppercase font-bold text-purple-300 tracking-wider">Lacking Hard Technical areas</h4>
                        <div className="space-y-1.5 font-mono">
                          {gapOutput.missingTechnical?.map((h, i) => (
                            <div key={i} className="flex items-center space-x-2 text-[11px] text-gray-300">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                              <span>{h}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-[#100d1c] border border-purple-500/15 p-5 rounded-2xl space-y-3">
                        <h4 className="text-[10px] font-mono uppercase font-bold text-cyan-300 tracking-wider">Soft skill gaps recommendations</h4>
                        <div className="space-y-1.5 font-mono">
                          {gapOutput.missingSoftSkills?.map((s, i) => (
                            <div key={i} className="flex items-center space-x-2 text-[11px] text-gray-300">
                              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                              <span>{s}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Learn priorities */}
                    <div className="bg-[#0c0a0f] border border-white/5 p-5 rounded-2xl space-y-3">
                      <h4 className="text-[10.5px] uppercase font-mono tracking-widest font-bold text-cyan-400 flex items-center space-x-1.5">
                        <Lightbulb className="w-4 h-4 text-yellow-400" />
                        <span>High Priority learning Recommendations</span>
                      </h4>
                      <div className="space-y-2 pl-2">
                        {gapOutput.highPrioritySuggestions?.map((sug, i) => (
                          <div key={i} className="text-xs text-gray-300 leading-normal flex items-start space-x-2">
                            <span className="text-cyan-400 font-bold"># {i + 1}</span>
                            <span>{sug}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-center py-24 glass-panel border border-dashed border-cyan-400/10 rounded-3xl">
                    <Target className="w-12 h-12 text-cyan-400/20 mx-auto mb-3" />
                    <h3 className="font-display font-extrabold text-white text-lg">Skill Gap Auditor Sandbox Empty</h3>
                    <p className="text-xs text-gray-400 max-w-sm mx-auto mt-1">
                      Input your professional career target goal on the dashboard checklist planner above, and Gemini AI will audit alignment factors instantly.
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
