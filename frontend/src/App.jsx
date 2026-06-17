import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

// Pages
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Pricing from "./pages/Pricing";
import OnboardingGoals from "./pages/OnboardingGoals";
import OnboardingRating from "./pages/OnboardingRating";
import Dashboard from "./pages/Dashboard";
import CheckIn from "./pages/CheckIn";
import Profile from "./pages/Profile";
import History from "./pages/History";

// Components
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  // If user is authenticated but not onboarded, redirect to appropriate step
  if (user && !user.profile?.onboarded) {
    const isPricingPage = window.location.pathname === "/pricing";
    const isOnboardingGoals = window.location.pathname === "/onboarding-goals";
    const isOnboardingRatings = window.location.pathname === "/onboarding-ratings";

    if (!isPricingPage && !isOnboardingGoals && !isOnboardingRatings) {
      if (!user.subscription || user.subscription.status === "expired") {
        return <Navigate to="/pricing" replace />;
      }
      return <Navigate to="/onboarding-goals" replace />;
    }
  }

  return children;
};

// Layout for dashboard pages (includes Sidebar + padding)
const DashboardLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300">
      <Navbar />
      <div className="flex flex-1 flex-col md:flex-row">
        <Sidebar />
        <main className="flex-1 pb-24 md:pb-8">
          {children}
        </main>
      </div>
    </div>
  );
};

// Standard Layout (Landing, Auth, Pricing, Onboarding)
const StandardLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300 pb-10">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center">
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public/Standard Routes */}
            <Route
              path="/"
              element={
                <StandardLayout>
                  <Landing />
                </StandardLayout>
              }
            />
            <Route
              path="/auth"
              element={
                <StandardLayout>
                  <Auth />
                </StandardLayout>
              }
            />
            <Route
              path="/pricing"
              element={
                <ProtectedRoute>
                  <StandardLayout>
                    <Pricing />
                  </StandardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/onboarding-goals"
              element={
                <ProtectedRoute>
                  <StandardLayout>
                    <OnboardingGoals />
                  </StandardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/onboarding-ratings"
              element={
                <ProtectedRoute>
                  <StandardLayout>
                    <OnboardingRating />
                  </StandardLayout>
                </ProtectedRoute>
              }
            />

            {/* Dashboard Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <Dashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/checkin"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <CheckIn />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <Profile />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <History />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Catch-all fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
