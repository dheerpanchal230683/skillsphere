import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { Sparkles, Calendar, Users, Award, LogOut, LogIn, Menu, X, BookOpen, Bookmark, BrainCircuit } from "lucide-react";

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { name: "Explore Peers", path: "/explore", icon: Users },
    { name: "Calendar Swaps", path: "/sessions", icon: Calendar },
    { name: "Community Feed", path: "/feed", icon: BookOpen },
    { name: "Leaderboard", path: "/leaderboard", icon: Award },
    { name: "AI Career Hub", path: "/ai-hub", icon: BrainCircuit },
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
    setMobileOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 glass-panel border-b border-purple-500/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={user ? "/dashboard" : "/"} className="flex items-center space-x-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-400 p-0.5 shadow-lg shadow-purple-500/10 group-hover:shadow-cyan-400/20 transition-all duration-300">
              <div className="w-full h-full bg-[#0c0a0f] rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-indigo-200 to-cyan-300 bg-clip-text text-transparent group-hover:text-glow-cyan">
              Skill<span className="text-cyan-400 font-medium">Sphere</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          {user && (
            <div className="hidden md:flex items-center space-x-1 lg:space-x-3">
              <Link
                to="/dashboard"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive("/dashboard")
                    ? "bg-purple-900/40 text-cyan-400 border border-purple-500/30 shadow-inner"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                Dashboard
              </Link>
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive(link.path)
                        ? "bg-purple-900/40 text-cyan-400 border border-purple-500/30 shadow-inner"
                        : "text-gray-300 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Auth Controllers */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <img
                    src={user.profilePhoto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100"}
                    alt={user.name}
                    className="w-8 h-8 rounded-full border border-purple-400/50"
                  />
                  <div className="hidden lg:block text-left">
                    <p className="text-xs font-semibold text-white truncate max-w-[120px]">{user.name}</p>
                    <p className="text-[10px] text-cyan-400 font-mono truncate max-w-[120px]">{user.college}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-gray-400 hover:text-red-400 transition-colors text-sm font-medium bg-red-950/20 hover:bg-red-950/40 px-3 py-1.5 rounded-lg border border-red-500/10 hover:border-red-500/30"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden lg:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/auth?tab=login"
                  className="text-gray-300 hover:text-white text-sm font-medium px-4 py-2"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth?tab=register"
                  className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 hover:scale-105"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Join Exchange</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white bg-white/5 border border-white/10"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu block */}
      {mobileOpen && (
        <div className="md:hidden glass-panel border-t border-purple-500/10 px-4 pt-2 pb-4 space-y-2">
          {user ? (
            <>
              {/* User overview */}
              <div className="flex items-center space-x-3 py-2 border-b border-white/5 pb-3">
                <img
                  src={user.profilePhoto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100"}
                  alt={user.name}
                  className="w-10 h-10 rounded-full border border-purple-500/30"
                />
                <div>
                  <h4 className="text-sm font-bold text-white">{user.name}</h4>
                  <p className="text-xs text-cyan-400 max-w-[200px] truncate">{user.college}</p>
                </div>
              </div>
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-lg text-base font-medium ${
                  isActive("/dashboard") ? "bg-purple-900/50 text-cyan-400" : "text-gray-300"
                }`}
              >
                Dashboard
              </Link>
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-base font-medium ${
                      isActive(link.path) ? "bg-purple-900/50 text-cyan-400" : "text-gray-300 hover:bg-white/5"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-2 px-3 py-2.5 rounded-lg text-red-400 hover:text-red-300 bg-red-950/20 border border-red-500/15"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </>
          ) : (
            <div className="flex flex-col space-y-2 pt-2">
              <Link
                to="/auth?tab=login"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2 text-gray-300 hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/auth?tab=register"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-medium"
              >
                Join Exchange
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
