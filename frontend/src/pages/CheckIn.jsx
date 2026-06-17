import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";
import {
  ClipboardCheck,
  Brain,
  MessageSquare,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  Loader2,
  Calendar,
  ChevronRight,
  Flame,
  Award,
} from "lucide-react";
import confetti from "canvas-confetti";

const CheckIn = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [todayCheckedIn, setTodayCheckedIn] = useState(false);
  
  // Form input state
  const [selfRating, setSelfRating] = useState(7);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  // Results state
  const [checkinResult, setCheckinResult] = useState(null);

  const checkTodayStatus = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().split("T")[0];
      
      // Check if already checked in today
      const existing = await api.get("/api/checkin/today");
      if (existing) {
        setTodayCheckedIn(true);
        setCheckinResult(existing);
      } else {
        // Fetch tasks to display summary
        const tasksList = await api.get("/api/tasks");
        setTasks(tasksList);
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to load check-in data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      checkTodayStatus();
    }
  }, [user]);

  const handleSubmitCheckin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    const todayStr = new Date().toISOString().split("T")[0];

    try {
      const result = await api.post("/api/checkin", {
        date: todayStr,
        self_rating: selfRating,
        note: note.trim() || null,
      });

      setCheckinResult(result);
      setTodayCheckedIn(true);

      // Celebration confetti if productivity score is decent
      if (result.productivity_score >= 70) {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#10b981", "#3b82f6", "#f472b6"],
        });
      }
    } catch (err) {
      setErrorMsg(err.message || "Could not submit check-in.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Filter tasks completed today
  const todayStr = new Date().toISOString().split("T")[0];
  const completedToday = tasks.filter(
    (t) => t.completed && t.completed_at && t.completed_at.startsWith(todayStr)
  );
  const missedToday = tasks.filter(
    (t) => !t.completed && t.due_date && t.due_date <= todayStr
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in-up">
      {/* Title */}
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Daily <span className="shimmer-text">AI Performance Check-In</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Reflect on your achievements, log self-assessments, and receive personalized AI productivity audits.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-sm font-semibold">
          {errorMsg}
        </div>
      )}

      {!todayCheckedIn ? (
        /* PHASE 1: Submission Form */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Left Column: Form Controls */}
          <div className="md:col-span-2 space-y-6">
            <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/50">
              
              <form onSubmit={handleSubmitCheckin} className="space-y-6">
                
                {/* Discipline Slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                      Rate your discipline today
                    </label>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/40 text-xs font-bold text-emerald-800 dark:text-emerald-400">
                      {selfRating} / 10
                    </span>
                  </div>
                  
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={selfRating}
                    onChange={(e) => setSelfRating(parseInt(e.target.value))}
                    className="w-full h-2 rounded-lg bg-slate-200 dark:bg-slate-700 appearance-none cursor-pointer accent-emerald-500"
                  />
                  <p className="text-[11px] text-slate-400">
                    Be honest! Lower scores help the AI coach customize realistic workflows for tomorrow.
                  </p>
                </div>

                {/* Reflection Notes */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                    Daily Reflection Notes (Optional)
                  </label>
                  <textarea
                    rows="4"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="What went well today? Did you face any bottlenecks or distractions?"
                    className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 dark:focus:ring-emerald-400/30 transition-all text-slate-800 dark:text-slate-100"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-indigo-600 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>AI Coaching Bot is evaluating...</span>
                    </>
                  ) : (
                    <>
                      <Brain className="h-5 w-5 text-white" />
                      <span>Submit Check-In & Query AI</span>
                    </>
                  )}
                </button>
              </form>

            </div>
          </div>

          {/* Right Column: Today's Summary */}
          <div className="space-y-6">
            <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 space-y-4">
              <h3 className="text-base font-bold flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <ClipboardCheck className="h-5 w-5 text-emerald-500" />
                <span>Today's Task Log</span>
              </h3>

              {/* Completed Tasks Box */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">Completed ({completedToday.length})</span>
                {completedToday.length === 0 ? (
                  <p className="text-xs text-slate-400">No tasks completed today.</p>
                ) : (
                  <ul className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                    {completedToday.map((t) => (
                      <li key={t.id} className="text-xs text-slate-600 dark:text-slate-300 flex items-center space-x-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        <span className="truncate">{t.title}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Missed Tasks Box */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider block">Overdue/Missed ({missedToday.length})</span>
                {missedToday.length === 0 ? (
                  <p className="text-xs text-slate-400">No overdue tasks due today.</p>
                ) : (
                  <ul className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                    {missedToday.map((t) => (
                      <li key={t.id} className="text-xs text-slate-600 dark:text-slate-300 flex items-center space-x-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                        <span className="truncate">{t.title}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

        </div>
      ) : (
        /* PHASE 2: AI Result Display Card */
        <div className="space-y-6">
          <div className="glass-card rounded-3xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden shadow-xl animate-fade-in-up">
            
            {/* Header Score Banner */}
            <div className="bg-gradient-to-r from-emerald-500/10 via-indigo-500/10 to-purple-500/10 p-6 border-b border-slate-200/50 dark:border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3.5">
                <div className="p-3 bg-emerald-500 text-white rounded-2xl shadow-md">
                  <Brain className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">AI Coach Productivity Score</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Generated on {checkinResult.date}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <div className="text-center">
                  <span className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">{checkinResult.productivity_score}</span>
                  <span className="text-sm font-bold text-slate-400">/100</span>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              
              {/* Note indicator if written */}
              {checkinResult.note && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 text-xs italic text-slate-500 dark:text-slate-400">
                  " {checkinResult.note} "
                </div>
              )}

              {/* Feedback Description */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <MessageSquare className="h-4.5 w-4.5 text-emerald-500" />
                  <span>Evaluation & Analysis</span>
                </h4>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                  {checkinResult.ai_feedback}
                </p>
              </div>

              {/* Grid: Strengths & Improvements */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                {/* Strengths */}
                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center space-x-1">
                    <TrendingUp className="h-4 w-4" />
                    <span>Key Strengths Today</span>
                  </h5>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {checkinResult.ai_strengths}
                  </p>
                </div>

                {/* Improvements */}
                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center space-x-1">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Areas of Focus</span>
                  </h5>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {checkinResult.ai_improvements}
                  </p>
                </div>
              </div>

              {/* Suggestions */}
              <div className="p-5 rounded-2xl bg-indigo-50/30 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/30 space-y-2">
                <h5 className="text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <Lightbulb className="h-4 w-4 text-indigo-500" />
                  <span>Actionable Tips for Tomorrow</span>
                </h5>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {checkinResult.ai_suggestions}
                </p>
              </div>

              {/* Motivational Message */}
              {checkinResult.ai_motivational_message && (
                <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/5 via-indigo-500/5 to-purple-500/5 border border-emerald-200/30 dark:border-emerald-800/30 text-center space-y-2">
                  <Flame className="h-6 w-6 text-amber-500 mx-auto animate-pulse" />
                  <p className="text-base font-bold text-slate-700 dark:text-slate-200 italic leading-relaxed">
                    "{checkinResult.ai_motivational_message}"
                  </p>
                </div>
              )}

            </div>
          </div>

          {/* Action to Dashboard */}
          <div className="text-center pt-4">
            <button
              onClick={() => navigate("/dashboard")}
              className="rounded-2xl bg-gradient-to-r from-emerald-500 to-indigo-600 text-white font-bold text-sm px-8 py-3.5 shadow-md hover:brightness-105 active:scale-[0.98] transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckIn;
