import React from "react";
import { Sparkles, Heart } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="glass-panel border-t border-purple-500/10 mt-auto py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <span className="font-display font-bold text-md text-white">
            SkillSphere <span className="text-purple-400 text-xs font-mono ml-2 font-normal">Peer-to-Peer AI Ecosystem</span>
          </span>
        </div>
        <div className="flex items-center space-x-1.5 text-xs text-gray-400 font-mono">
          <span>Made for modern student swap networks</span>
          <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" />
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
};
