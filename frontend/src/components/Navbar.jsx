import React from "react";
import { useAuth } from "../context/AuthContext";
import DarkModeToggle from "./DarkModeToggle";
import { Flame, LogOut, Award, Sparkles, User as UserIcon } from "lucide-react";
import { Link } from "react-router-dom";

const Navbar = () => {
  const { user, logout } = useAuth();
  const profile = user?.profile;
  const subscription = user?.subscription;

  // Percentage of XP for progress bar
  const xpPercentage = profile
    ? Math.min(Math.max((profile.xp / (profile.level * 150)) * 100, 0), 100)
    : 0;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-indigo-600 shadow-md transition-transform duration-300 group-hover:scale-105">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-emerald-600 to-indigo-600 bg-clip-text text-transparent dark:from-emerald-400 dark:to-indigo-400">
            OptimaAI
          </span>
        </Link>

        {/* Authenticated user stats & controls */}
        {user ? (
          <div className="flex items-center space-x-3 sm:space-x-6">
            {/* Gamified indicators: XP and Level */}
            {profile?.onboarded && (
              <div className="hidden md:flex flex-col items-end space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Level {profile.level}
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {profile.xp} / {profile.level * 150} XP
                  </span>
                </div>
                <div className="h-1.5 w-32 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden shadow-inner">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-500"
                    style={{ width: `${xpPercentage}%` }}
                  />
                </div>
              </div>
            )}

            {/* Streak count */}
            {profile?.onboarded && (
              <div
                className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40"
                title={`Streak: ${profile.streak_count} Days (Highest: ${profile.highest_streak})`}
              >
                <Flame className="h-5 w-5 text-amber-500 fill-amber-500 animate-pulse animate-float-slow" />
                <span className="text-sm font-bold text-amber-700 dark:text-amber-400">
                  {profile.streak_count}d
                </span>
              </div>
            )}

            {/* User profile / sub info */}
            <div className="flex items-center space-x-2">
              <Link
                to="/profile"
                className="flex items-center justify-center h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 transition-colors"
                title="Profile"
              >
                <UserIcon className="h-4 w-4" />
              </Link>
            </div>

            <DarkModeToggle />

            {/* Logout */}
            <button
              onClick={logout}
              className="flex items-center space-x-1.5 text-sm font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80"
              title="Logout"
            >
              <LogOut className="h-4.5 w-4.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-4">
            <DarkModeToggle />
            <Link
              to="/auth"
              className="rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-4 py-2 text-sm font-semibold shadow-md hover:from-emerald-600 hover:to-emerald-700 transition-all hover:shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98]"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
