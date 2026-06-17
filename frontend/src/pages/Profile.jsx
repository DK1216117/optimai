import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";
import { Award, ShieldCheck, Flame, Star, Crown, Zap, Sparkles, LogOut, CheckCircle, CreditCard } from "lucide-react";

const Profile = () => {
  const { user, simulateSubscription, logout } = useAuth();
  const profile = user?.profile;
  const subscription = user?.subscription;

  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  const fetchAchievements = async () => {
    try {
      setLoading(true);
      const data = await api.get("/api/achievements");
      setAchievements(data);
    } catch (err) {
      console.error("Failed to load achievements", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAchievements();
    }
  }, [user]);

  const handleSimulateSubscription = async (plan) => {
    setSubscribing(true);
    setFeedbackMsg("");
    try {
      const result = await simulateSubscription(plan, "active");
      setFeedbackMsg(result.message || `Upgraded to ${plan} successfully!`);
    } catch (err) {
      setFeedbackMsg(err.message || "Failed to update subscription.");
    } finally {
      setSubscribing(false);
    }
  };

  const handleCancelSubscription = async () => {
    setSubscribing(true);
    setFeedbackMsg("");
    try {
      // Set to expired or cancel trial
      await simulateSubscription("Free Trial", "expired");
      setFeedbackMsg("Subscription cancelled. Your tier has expired.");
    } catch (err) {
      setFeedbackMsg("Failed to cancel subscription.");
    } finally {
      setSubscribing(false);
    }
  };

  // Predefined list of badges to show unlock status
  const badgesList = [
    {
      name: "First Step",
      type: "tasks",
      desc: "Completed your first task!",
      icon: CheckCircle,
      color: "from-emerald-400 to-teal-500",
    },
    {
      name: "Consistency King",
      type: "streak",
      desc: "Maintained a 7-day productivity streak!",
      icon: Flame,
      color: "from-amber-400 to-orange-500",
    },
    {
      name: "Unstoppable Force",
      type: "streak",
      desc: "Maintained a 30-day productivity streak!",
      icon: Crown,
      color: "from-purple-500 to-indigo-600",
    },
    {
      name: "Goal Gladiator",
      type: "tasks",
      desc: "Completed 10 focus tasks in total!",
      icon: Award,
      color: "from-sky-400 to-blue-600",
    },
    {
      name: "Perfect Harmony",
      type: "completion",
      desc: "Achieved a 100% perfect daily check-in score!",
      icon: Sparkles,
      color: "from-fuchsia-400 to-pink-600",
    },
    {
      name: "Level 2 Master",
      type: "level",
      desc: "Reached Level 2! Keep crushing your goals.",
      icon: Zap,
      color: "from-yellow-400 to-amber-500",
    },
  ];

  // Helper to determine if badge is unlocked
  const isUnlocked = (badgeName) => {
    return achievements.some((a) => a.badge_name === badgeName);
  };

  // Helper to retrieve unlock time
  const getUnlockTime = (badgeName) => {
    const ach = achievements.find((a) => a.badge_name === badgeName);
    if (!ach) return null;
    return new Date(ach.unlocked_at).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const xpPercentage = profile
    ? Math.min(Math.max((profile.xp / (profile.level * 150)) * 100, 0), 100)
    : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in-up">
      {/* Title */}
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">
          My <span className="shimmer-text">Profile & Achievements</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage subscriptions, inspect level rankings, and track unlocked streak rewards.
        </p>
      </div>

      {feedbackMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-sm font-semibold">
          {feedbackMsg}
        </div>
      )}

      {/* Grid: User Rank / Level + Subscription Console */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: XP and Level Card */}
        <div className="md:col-span-1 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-3.5">
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold shadow-md">
                L{profile?.level || 1}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 truncate max-w-[150px]">
                  {profile?.first_name ? `${profile.first_name} ${profile.last_name || ""}` : user?.email}
                </h3>
                <p className="text-xs text-slate-400">Streak Level Rank</p>
              </div>
            </div>

            {/* XP progress bars */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>XP Progress</span>
                <span className="text-emerald-600 dark:text-emerald-400">{profile?.xp || 0} / {profile ? profile.level * 150 : 150} XP</span>
              </div>
              <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-500"
                  style={{ width: `${xpPercentage}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Current Streak:</span>
              <span className="font-bold text-amber-600 dark:text-amber-400">{profile?.streak_count || 0} days</span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>All-Time Record:</span>
              <span className="font-bold text-slate-700 dark:text-slate-300">{profile?.highest_streak || 0} days</span>
            </div>
          </div>
        </div>

        {/* Right Columns: Subscription Management */}
        <div className="md:col-span-2 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 space-y-6">
          <h3 className="text-lg font-bold flex items-center space-x-2">
            <ShieldCheck className="h-5.5 w-5.5 text-emerald-500" />
            <span>Subscription Management</span>
          </h3>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Plan Name</p>
              <h4 className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-0.5">{subscription?.plan_name || "Free Trial"}</h4>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status</p>
              <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold mt-1 ${
                subscription?.status === "active"
                  ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400"
                  : subscription?.status === "trial"
                  ? "bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400"
                  : "bg-rose-100 dark:bg-rose-950/40 text-rose-800 dark:text-rose-400"
              }`}>
                {subscription?.status?.toUpperCase() || "TRIAL"}
              </span>
            </div>
            <div className="sm:col-span-2 border-t border-slate-200/40 dark:border-slate-800/40 pt-3">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Billing Period Ends</p>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                {subscription ? new Date(subscription.end_date).toLocaleDateString(undefined, {
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                }) : "N/A"}
              </p>
            </div>
          </div>

          {/* Action upgrade tools */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Change / Test Subscriptions (Sandbox)</h4>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => handleSimulateSubscription("Monthly Plan")}
                disabled={subscribing}
                className="flex items-center space-x-1 px-4 py-2 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all active:scale-[0.98]"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>Simulate Monthly (₹99)</span>
              </button>
              <button
                onClick={() => handleSimulateSubscription("Yearly Plan")}
                disabled={subscribing}
                className="flex items-center space-x-1 px-4 py-2 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all active:scale-[0.98]"
              >
                <Star className="h-3.5 w-3.5" />
                <span>Simulate Yearly (₹599)</span>
              </button>
              <button
                onClick={handleCancelSubscription}
                disabled={subscribing}
                className="px-4 py-2 border border-rose-200/50 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 transition-all active:scale-[0.98]"
              >
                Simulate Expiration
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Badges Grid Panel */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 space-y-6">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex justify-between items-center">
          <h3 className="text-lg font-bold flex items-center space-x-2">
            <Award className="h-5.5 w-5.5 text-indigo-500" />
            <span>Unlocked Accomplishments ({achievements.length})</span>
          </h3>
          <span className="text-xs text-slate-400">Total badges available: {badgesList.length}</span>
        </div>

        {loading ? (
          <div className="text-center py-6">
            <div className="h-6 w-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {badgesList.map((badge) => {
              const unlocked = isUnlocked(badge.name);
              const BadgeIcon = badge.icon;
              const unlockTime = getUnlockTime(badge.name);

              return (
                <div
                  key={badge.name}
                  className={`flex items-start space-x-4 p-4 rounded-2xl border transition-all duration-300 ${
                    unlocked
                      ? "bg-slate-50 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 hover:shadow-sm"
                      : "bg-slate-100/55 dark:bg-slate-900/10 border-slate-100 dark:border-slate-900/50 opacity-40 select-none"
                  }`}
                >
                  <div className={`p-3 rounded-2xl shrink-0 text-white bg-gradient-to-tr ${
                    unlocked ? badge.color : "from-slate-400 to-slate-500"
                  } shadow-md`}>
                    <BadgeIcon className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className={`text-sm font-bold ${unlocked ? "text-slate-800 dark:text-slate-100" : "text-slate-400 dark:text-slate-500"}`}>
                      {badge.name}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">{badge.desc}</p>
                    {unlocked && unlockTime && (
                      <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold pt-1">
                        Unlocked on {unlockTime}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Logout Section */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Sign Out</h3>
          <p className="text-xs text-slate-400">Log out of your account on this device.</p>
        </div>
        <button
          onClick={logout}
          className="flex items-center space-x-2 px-6 py-3 border border-rose-200/60 dark:border-rose-900/40 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-2xl text-sm font-bold text-rose-600 dark:text-rose-400 transition-all active:scale-[0.98]"
        >
          <LogOut className="h-4.5 w-4.5" />
          <span>Logout</span>
        </button>
      </div>

    </div>
  );
};

export default Profile;
