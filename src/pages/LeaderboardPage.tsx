import React, { useEffect, useState } from "react";
import { User } from "../types.js";
import { Award, Star, Zap, Users, AlertCircle, Medal, Trophy, Sparkles } from "lucide-react";

export const LeaderboardPage: React.FC = () => {
  const [rankedUsers, setRankedUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const pullRankings = async () => {
    try {
      const res = await fetch("/api/leaderboard");
      if (res.ok) {
        const data = await res.json();
        setRankedUsers(data.leaderboard);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    pullRankings();
  }, []);

  // Top 3 Podium Users
  const podiumTop = rankedUsers.slice(0, 3);
  const remainingRows = rankedUsers.slice(3);

  return (
    <div className="bg-[#0c0a0f] min-h-screen text-gray-100 bg-grid-ambient pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Header Title */}
        <div className="text-center mb-10 space-y-2">
          <div className="inline-flex items-center space-x-1.5 bg-purple-950/40 px-3 py-1 rounded-full border border-purple-500/20 text-xs font-mono font-semibold text-purple-300">
            <Trophy className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>EXCHANGE RANK SYSTEM ACTIVE</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">Student Leaderboard</h1>
          <p className="text-xs sm:text-sm text-gray-400 max-w-xl mx-auto leading-relaxed font-sans">
            Weekly gamification tracking total learning swaps completed and review sentiment. Maximize help hours, achieve badges, and gather XP elements!
          </p>
        </div>

        {/* Loading skeletons */}
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-40 bg-white/5 border border-white/5 rounded-3xl" />
            <div className="h-64 bg-white/5 border border-white/5 rounded-3xl" />
          </div>
        ) : (
          <div className="space-y-8 text-left font-sans">
            {/* TOP PODIUM LAYOUT */}
            {podiumTop.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {podiumTop.map((usr, index) => {
                  const place = index + 1;
                  const xp = (usr.totalSessions || 0) * 120 + 200;

                  const podiumColors =
                    place === 1
                      ? { bg: "from-yellow-500/25 to-amber-950/20", border: "border-yellow-400/40", text: "text-yellow-400" }
                      : place === 2
                      ? { bg: "from-slate-400/20 to-slate-950/20", border: "border-slate-400/30", text: "text-slate-300" }
                      : { bg: "from-amber-700/20 to-amber-950/15", border: "border-amber-600/35", text: "text-amber-500" };

                  return (
                    <div
                      key={usr.id}
                      className={`glass-panel p-6 rounded-3xl border ${podiumColors.border} bg-gradient-to-b ${podiumColors.bg} relative overflow-hidden flex flex-col justify-between items-center text-center`}
                    >
                      {/* Medals corner flag badge */}
                      <div className="absolute right-3.5 top-3.5">
                        {place === 1 ? (
                          <Trophy className="w-6 h-6 text-yellow-400 fill-yellow-400 animate-bounce" />
                        ) : (
                          <Medal className={`w-5 h-5 ${podiumColors.text}`} />
                        )}
                      </div>

                      <div className="space-y-3 flex flex-col items-center">
                        <div className="relative">
                          <img
                            src={usr.profilePhoto}
                            alt={usr.name}
                            className={`w-14 h-14 rounded-2xl object-cover border-2 shadow-inner ${
                              place === 1 ? "border-yellow-400" : "border-slate-500"
                            }`}
                          />
                          <span className={`absolute -bottom-1 -right-1 font-mono text-[11px] font-bold px-1.5 py-0.2 rounded-md ${
                            place === 1 ? "bg-yellow-400 text-black" : "bg-purple-900 text-white"
                          }`}>
                            #{place}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <h4 className="font-display font-bold text-white text-base leading-snug">{usr.name}</h4>
                          <p className="text-[10.5px] text-gray-400 font-mono truncate max-w-[190px]">{usr.college.split(",")[0]}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 w-full mt-6 pt-4 border-t border-white/5 font-mono text-xs">
                        <div>
                          <p className="text-gray-400 text-[9px] uppercase leading-none mb-1">XP Points</p>
                          <p className="text-sm font-bold text-white">{xp} XP</p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-[9px] uppercase leading-none mb-1">Swap Held</p>
                          <p className={`text-sm font-bold ${podiumColors.text}`}>{usr.totalSessions || 0} classes</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* REMAINING ROWS TABLE */}
            <div className="glass-panel rounded-3xl border border-purple-500/10 overflow-hidden">
              <div className="p-5 border-b border-purple-500/10 bg-[#161225]">
                <h3 className="font-display font-extrabold text-white text-base">Active Peer Rank Tables</h3>
              </div>

              {remainingRows.length === 0 && podiumTop.length === 0 ? (
                <div className="text-center py-10 bg-[#0c0a0f]/55">
                  <AlertCircle className="w-8 h-8 text-purple-400/30 mx-auto mb-2" />
                  <p className="text-xs text-gray-400 font-mono">Rank indexes catalog completely clean.</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5 font-mono text-xs text-gray-300">
                  {remainingRows.map((usr, id) => {
                    const rowRank = id + 4;
                    const xp = (usr.totalSessions || 0) * 120 + 150;

                    return (
                      <div
                        key={usr.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 px-6 gap-3 hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-center space-x-3.5">
                          <span className="text-gray-500 font-bold w-4 flex-shrink-0">#{rowRank}</span>
                          <img
                            src={usr.profilePhoto}
                            alt={usr.name}
                            className="w-8 h-8 rounded-full border border-purple-500/20 object-cover"
                          />
                          <div>
                            <h4 className="font-display font-semibold text-white leading-none">{usr.name}</h4>
                            <p className="text-[10px] text-gray-400 line-clamp-1 mt-0.5">{usr.college}</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-6 text-[11px] justify-between sm:justify-end">
                          <div className="text-left sm:text-right">
                            <span className="text-gray-400 text-[9px] block uppercase leading-none mb-0.5">Rating</span>
                            <span className="text-yellow-400 font-bold flex items-center gap-1">
                              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                              <span>{usr.rating}</span>
                            </span>
                          </div>

                          <div className="text-left sm:text-right">
                            <span className="text-gray-400 text-[9px] block uppercase leading-none mb-0.5">Level XP</span>
                            <span className="text-cyan-400 font-bold">{xp} XP</span>
                          </div>

                          <div className="text-left sm:text-right">
                            <span className="text-gray-400 text-[9px] block uppercase leading-none mb-0.5">Classes Held</span>
                            <span className="text-purple-300 font-bold">{usr.totalSessions || 0} swaps</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
