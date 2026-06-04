import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Sparkles, Users, Award, BookOpen, Clock, Brain, ArrowRight, Zap, Target, CheckCircle } from "lucide-react";

export const LandingPage: React.FC = () => {
  return (
    <div className="bg-[#0c0a0f] min-h-screen relative overflow-hidden bg-grid-ambient pb-12">
      {/* Decorative ambient blobs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-40 right-1/4 w-[500px] h-[500px] bg-cyan-600/10 blur-[150px] rounded-full pointer-events-none" />

      {/* Hero section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:py-24 py-16 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center space-x-2 bg-purple-950/40 px-3.5 py-1.5 rounded-full border border-purple-500/25 text-xs font-mono font-semibold text-purple-300 mb-6 shadow-inner tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 text-glow" />
            <span>AI-POWERED STUDENT NETWORK v1.0</span>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-tight text-white mb-6 leading-tight max-w-5xl mx-auto"
        >
          Learn. Teach. <br />
          <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">
            Grow Together.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-base sm:text-xl text-gray-300 max-w-3xl mx-auto mb-10 leading-relaxed font-sans"
        >
          Break down academic learning silos. Show your knowledge superpowers as a student mentor, request skills from matching peers, and generate personal learning roadmaps with Google Gemini AI.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-20"
        >
          <Link
            to="/auth?tab=register"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-bold px-8 py-4 rounded-xl transition-all shadow-xl shadow-purple-500/20 hover:shadow-cyan-400/30 hover:scale-[1.03] text-md"
          >
            <span>Register Free Profile</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/auth?tab=login"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-white/5 hover:bg-white/10 text-gray-200 border border-white/15 px-8 py-4 rounded-xl transition-all text-sm font-semibold"
          >
            <span>Sign In to Account</span>
          </Link>
        </motion.div>

        {/* Feature stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto mb-24">
          {[
            { metric: "99%", label: "Compatibility Match Rate" },
            { metric: "140+", label: "Verified Technical Skills" },
            { metric: "4.9★", label: "Peer Educator Satisfaction" },
            { metric: "Instant", label: "AI Roadmap Recommendations" }
          ].map((stat, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + idx * 0.1, duration: 0.5 }}
              key={idx}
              className="glass-panel p-5 rounded-2xl flex flex-col justify-center text-center py-6 border border-purple-500/10 shadow-lg shadow-purple-950/20"
            >
              <h3 className="font-display font-black text-3xl sm:text-4xl text-cyan-400 mb-1">{stat.metric}</h3>
              <p className="text-xs text-gray-400 uppercase tracking-widest font-mono">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* AI-Powered Feature Showcase */}
        <div className="py-12 border-t border-purple-500/10">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center mb-16"
          >
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-4">
              Spark Perfect Peer Swaps using <span className="text-cyan-400">Gemini AI</span>
            </h2>
            <p className="text-gray-400 text-sm sm:text-base">
              The exchange matching engine analyzes both what you teach and learn, identifying mutual opportunities instantly.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                title: "Decentralized Swapping",
                desc: "Swap Python programming for UI Design, or Guitar theory for Public Speaking. Zero course fees, 100% peer learning.",
                color: "from-purple-500 to-indigo-500",
                badge: "AI MATCH"
              },
              {
                icon: Zap,
                title: "Roadmap Generator",
                desc: "Tell Gemini your dream career, e.g. 'Data Scientist', and it prepares visual stages, checklists and peer recommendations instantly.",
                color: "from-cyan-500 to-blue-500",
                badge: "DEEP LEARNING"
              },
              {
                icon: Target,
                title: "Gap Audit Analysis",
                desc: "Find blindspots in your profile. Our AI assesses your skill tags versus market definitions, showing prioritized soft and hard skills.",
                color: "from-emerald-500 to-teal-500",
                badge: "GAP AUDIT"
              }
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15, duration: 0.6 }}
                  key={i}
                  className="glass-panel text-left p-6 sm:p-8 rounded-3xl relative overflow-hidden group border border-purple-500/10 shadow-inner hover:border-purple-500/35 transition-all"
                >
                  <div className="absolute -right-16 -top-16 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-cyan-400/20 transition-all duration-300" />
                  <span className="inline-block bg-[#161225] border border-cyan-500/20 text-cyan-400 font-mono text-[10px] px-2.5 py-1 rounded-full mb-6 tracking-wider">
                    {card.badge}
                  </span>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${card.color} p-0.5 flex items-center justify-center mb-6`}>
                    <div className="w-full h-full bg-[#0c0a0f] rounded-[10px] flex items-center justify-center">
                      <Icon className="w-5 h-5 text-white animate-pulse" />
                    </div>
                  </div>
                  <h3 className="font-display font-bold text-xl text-white mb-2 group-hover:text-cyan-300 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {card.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Dynamic visual demo card */}
        <section className="mt-24 max-w-5xl mx-auto text-left relative glass-panel p-6 sm:p-10 rounded-3xl border border-purple-500/20 bg-gradient-to-r from-[#141121] via-[#0d0a14] to-[#120f1f] shadow-2xl shadow-purple-500/5">
          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12 relative z-10">
            <div className="flex-1">
              <span className="inline-flex items-center space-x-1.5 text-xs text-cyan-400 font-mono mb-4">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>PREMIUM HACKATHON SOLUTION</span>
              </span>
              <h3 className="font-display font-extrabold text-3xl text-white mb-4">
                Integrated Feedback & Gamified Rankings
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed mb-6">
                Receive visual achievement badges like <b>Knowledge Champion</b> or <b>First Mentor</b> as you complete exchanges. Peer reviews feed into our sentiment analysis engine to rank users on the weekly Leaderboard.
              </p>
              <div className="space-y-3.5">
                {[
                  "Pristine dark UI styled with Glassmorphism variables",
                  "AI sentiment analysis determines review rating weights",
                  "Real-time feedback loops and session scheduling",
                  "Secure student-only verified swap profile indices"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-2 text-sm text-gray-400">
                    <CheckCircle className="w-4 h-4 text-purple-400 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="w-full md:w-1/2 flex items-center justify-center relative">
              {/* Visual preview of AI matching */}
              <div className="w-full bg-[#1b172a]/80 rounded-2xl relative p-5 border border-purple-500/20 shadow-xl overflow-hidden font-sans">
                <div className="flex justify-between items-center bg-[#0c0a0f] px-3.5 py-1.5 rounded-lg border border-purple-500/25 mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-xs font-mono text-cyan-400 font-semibold uppercase">GEMINI MATCH BOT</span>
                  </div>
                  <span className="text-glow text-[11px] font-mono text-purple-400">96% compatibility</span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 bg-white/5 p-2 rounded-xl border border-white/5">
                    <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center font-bold text-xs text-white">A</div>
                    <div>
                      <p className="text-xs font-bold text-white">Aarav Sharma</p>
                      <p className="text-[10px] text-purple-400">Offers: React  Wants: UI Design</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 bg-white/5 p-2 rounded-xl border border-white/5">
                    <div className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center font-bold text-xs text-white">A</div>
                    <div>
                      <p className="text-xs font-bold text-white">Ananya Iyer</p>
                      <p className="text-[10px] text-cyan-400">Offers: UI Design  Wants: React</p>
                    </div>
                  </div>
                  <div className="text-[11px] text-gray-400 leading-normal bg-purple-950/20 p-2.5 rounded-xl border border-purple-500/10 font-mono">
                    "Aarav and Ananya exhibit exact perfect complementary skills exchanges. Aarav can build the frontend, while Ananya coordinates Figma design. Highly aligned collaboration."
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
