import React, { useState, useEffect } from "react";
import { api } from "../utils/api";
import {
  Calendar,
  Sparkles,
  TrendingUp,
  Award,
  ChevronDown,
  ChevronUp,
  Brain,
  MessageSquare,
  AlertTriangle,
  Lightbulb,
  Clock,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Link } from "react-router-dom";

const History = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedCheckinId, setExpandedCheckinId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchHistoryMetrics = async () => {
    try {
      setLoading(true);
      const data = await api.get("/api/metrics/summary");
      setMetrics(data);
      if (data.recent_checkins && data.recent_checkins.length > 0) {
        // Expand the first checkin by default
        setExpandedCheckinId(data.recent_checkins[0].date);
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to load history metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoryMetrics();
  }, []);

  const toggleExpandCheckin = (date) => {
    setExpandedCheckinId((prev) => (prev === date ? null : date));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Preprocess chart data for Recharts, default to mock if empty
  const chartData = metrics?.chart_data && metrics.chart_data.length > 0 
    ? metrics.chart_data 
    : [
        { date: "Day 1", score: 40 },
        { date: "Day 2", score: 55 },
        { date: "Day 3", score: 70 },
        { date: "Day 4", score: 65 },
        { date: "Day 5", score: 85 },
      ];

  const recentLogs = metrics?.recent_checkins || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in-up">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Performance <span className="shimmer-text">History & Insights</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Audit your weekly productivity trends and read previous AI performance evaluations.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-sm font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Grid: Chart Widget + Task Stats summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recharts Area Chart Widget */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 space-y-4">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-base font-bold flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-emerald-500" />
              <span>Productivity Score Trajectory</span>
            </h3>
            <span className="text-xs text-slate-400">Past 7 days</span>
          </div>

          <div className="h-[260px] w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" className="hidden dark:block" />
                <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(30, 41, 59, 0.9)",
                    border: "none",
                    borderRadius: "12px",
                    color: "#f8fafc",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorScore)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Overall Completion statistics info panel */}
        <div className="lg:col-span-1 glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="text-base font-bold flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <Award className="h-5 w-5 text-indigo-500" />
              <span>Productivity Audit</span>
            </h3>
            
            <div className="space-y-3.5">
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wide">Tasks Completed Overall</p>
                <h4 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mt-1">
                  {metrics?.completed_tasks || 0} / {metrics?.total_tasks || 0}
                </h4>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wide">Average Check-In Score</p>
                <h4 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mt-1">
                  {metrics?.avg_weekly_score || 0}%
                </h4>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400 leading-normal">
            Keep completing daily evaluations to draw high-fidelity correlation charts.
          </div>
        </div>

      </div>

      {/* AI Journal log feed list */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 space-y-6">
        <h3 className="text-lg font-bold flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Brain className="h-5.5 w-5.5 text-emerald-500" />
          <span>AI Coaching Journal Feed</span>
        </h3>

        {recentLogs.length === 0 ? (
          <div className="text-center py-12 text-slate-400 space-y-2">
            <Calendar className="h-10 w-10 mx-auto text-slate-300 dark:text-slate-700" />
            <p className="text-sm">No historical check-ins found.</p>
            <Link
              to="/checkin"
              className="inline-flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline pt-2"
            >
              Go submit your first daily check-in now
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentLogs.map((log) => {
              const isExpanded = expandedCheckinId === log.date;
              return (
                <div
                  key={log.date}
                  className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 overflow-hidden transition-all duration-200"
                >
                  {/* Summary Bar */}
                  <div
                    onClick={() => toggleExpandCheckin(log.date)}
                    className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex items-center space-x-3.5">
                      <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                        <Calendar className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                          Check-In: {log.date}
                        </h4>
                        <p className="text-xs text-slate-400 truncate max-w-[200px] sm:max-w-[400px]">
                          {log.note || "No notes written today."}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      {/* Productivity score preview */}
                      <div className="text-right">
                        <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">{log.score}</span>
                        <span className="text-[10px] font-bold text-slate-400">/100</span>
                      </div>
                      
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                  </div>

                  {/* Expanded AI details */}
                  {isExpanded && (
                    <div className="p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/20 space-y-4 animate-fade-in-up">
                      
                      {/* Evaluation Text */}
                      <div className="space-y-1">
                        <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                          <MessageSquare className="h-4 w-4 text-emerald-500" />
                          <span>AI Coach feedback</span>
                        </h5>
                        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {log.ai_feedback || "No feedback logged."}
                        </p>
                      </div>

                      {/* Strengths & Improvements */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <div>
                          <h6 className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center space-x-1">
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Strengths</span>
                          </h6>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                            {log.ai_strengths || (log.self_rating ? `Self-rating of ${log.self_rating}/10.` : "No strengths listed.")}
                          </p>
                        </div>
                        <div>
                          <h6 className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center space-x-1">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            <span>Pacing advice</span>
                          </h6>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                            {log.ai_improvements || "Review priority configurations. Focus on consistency."}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};

export default History;
