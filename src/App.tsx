import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.js";
import { Navbar } from "./components/Navbar.js";
import { Footer } from "./components/Footer.js";

// Page Views
import { LandingPage } from "./pages/LandingPage.js";
import { AuthPages } from "./pages/AuthPages.js";
import { DashboardPage } from "./pages/DashboardPage.js";
import { ExplorePage } from "./pages/ExplorePage.js";
import { SessionsPage } from "./pages/SessionsPage.js";
import { AiHubPage } from "./pages/AiHubPage.js";
import { FeedPage } from "./pages/FeedPage.js";
import { LeaderboardPage } from "./pages/LeaderboardPage.js";

// Clean Route Guard component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="bg-[#0c0a0f] min-h-screen text-gray-400 flex items-center justify-center font-mono text-xs">
        <div className="space-y-4 text-center">
          <div className="w-10 h-10 border-2 border-dashed border-purple-500 border-t-transparent animate-spin mx-auto rounded-full" />
          <p>Decrypting exchange sandbox variables...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth?tab=login" replace />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="bg-[#0c0a0f] min-h-screen text-gray-100 flex flex-col selection:bg-purple-600/30 selection:text-white">
          <Navbar />

          {/* Core content view screen layout with subtle fade elements */}
          <main className="flex-grow">
            <Routes>
              {/* Public Views */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPages />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />

              {/* Private or Guarded Views */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/explore"
                element={
                  <ProtectedRoute>
                    <ExplorePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/sessions"
                element={
                  <ProtectedRoute>
                    <SessionsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ai-hub"
                element={
                  <ProtectedRoute>
                    <AiHubPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/feed"
                element={
                  <ProtectedRoute>
                    <FeedPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
