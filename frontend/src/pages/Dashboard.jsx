import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  AlertTriangle,
  Flame,
  Award,
  BookOpen,
  Calendar,
  Sparkles,
  ClipboardList,
  CheckCircle2,
  Clock,
  ArrowRight,
  Target,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import confetti from "canvas-confetti";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const profile = user?.profile;

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState(null);
  
  // Task form state
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newCategory, setNewCategory] = useState("General");
  const [newPriority, setNewPriority] = useState("Medium");
  const [newDueDate, setNewDueDate] = useState(() => new Date().toISOString().split("T")[0]);
  
  // Filter states
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [errorMessage, setErrorMessage] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [todayCheckedIn, setTodayCheckedIn] = useState(false);

  const fetchTasksAndMetrics = async () => {
    try {
      setLoading(true);
      const tasksList = await api.get("/api/tasks");
      setTasks(tasksList);
      
      const metricsSummary = await api.get("/api/metrics/summary");
      setMetrics(metricsSummary);

      // Check if user already checked in today
      const todayCheckin = await api.get("/api/checkin/today");
      setTodayCheckedIn(!!todayCheckin);
      
      setErrorMessage("");
    } catch (err) {
      setErrorMessage(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      // Guard check: redirect if not onboarded
      if (!user.profile?.onboarded) {
        if (!user.subscription || user.subscription.status === "expired") {
          navigate("/pricing");
        } else {
          navigate("/onboarding-goals");
        }
        return;
      }
      fetchTasksAndMetrics();
    }
  }, [user, navigate]);

  // Handle task submission
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setIsAdding(true);
    setErrorMessage("");

    try {
      const added = await api.post("/api/tasks", {
        title: newTitle.trim(),
        description: newDescription.trim() || null,
        category: newCategory,
        priority: newPriority,
        due_date: newDueDate || null,
      });

      setTasks((prev) => [added, ...prev]);
      setNewTitle("");
      setNewDescription("");
      
      // Update metrics
      const metricsSummary = await api.get("/api/metrics/summary");
      setMetrics(metricsSummary);
    } catch (err) {
      setErrorMessage(err.message || "Could not add task. Please check subscription.");
    } finally {
      setIsAdding(false);
    }
  };

  // Toggle task completion
  const handleToggleTask = async (id, currentCompleted) => {
    try {
      const updated = await api.put(`/api/tasks/${id}`, {
        completed: !currentCompleted,
      });

      // Update state
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));

      // If completing, launch canvas confetti!
      if (!currentCompleted) {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.8 },
          colors: ["#10b981", "#3b82f6", "#8b5cf6"],
        });
        // Sync user XP/level from navbar
        refreshProfile();
      }

      // Sync metrics
      const metricsSummary = await api.get("/api/metrics/summary");
      setMetrics(metricsSummary);
    } catch (err) {
      setErrorMessage(err.message || "Could not update task.");
    }
  };

  // Delete task
  const handleDeleteTask = async (id) => {
    try {
      await api.delete(`/api/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      
      const metricsSummary = await api.get("/api/metrics/summary");
      setMetrics(metricsSummary);
    } catch (err) {
      setErrorMessage(err.message || "Could not delete task.");
    }
  };

  // List of focus areas for task categories
  const categoriesList = ["General"];
  if (profile?.main_focus) categoriesList.push(profile.main_focus);
  if (profile?.secondary_focus) categoriesList.push(profile.secondary_focus);
  if (profile?.tertiary_focus) categoriesList.push(profile.tertiary_focus);

  // Filter tasks based on selected categories
  const filteredTasks = tasks.filter((t) => {
    const matchCat = filterCategory === "All" || t.category === filterCategory;
    const matchPrior = filterPriority === "All" || t.priority === filterPriority;
    return matchCat && matchPrior;
  });

  const getPriorityColor = (prior) => {
    switch (prior) {
      case "High": return "text-rose-600 bg-rose-50 dark:bg-rose-950/20 border-rose-200/50 dark:border-rose-900/30";
      case "Medium": return "text-amber-600 bg-amber-50 dark:bg-amber-950/20 border-amber-200/50 dark:border-amber-900/30";
      default: return "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200/50 dark:border-emerald-900/30";
    }
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Active tasks for circular progress bar
  const activeTasksToday = tasks.filter((t) => {
    const todayStr = new Date().toISOString().split("T")[0];
    return !t.completed || (t.completed_at && t.completed_at.startsWith(todayStr));
  });
  const completedTodayCount = activeTasksToday.filter((t) => t.completed).length;
  const todayCompletionRate = activeTasksToday.length > 0
    ? Math.round((completedTodayCount / activeTasksToday.length) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in-up">
      
      {/* Welcome & Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Hello, <span className="text-emerald-600 dark:text-emerald-400 capitalize">{profile?.first_name || "Focus User"}</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Build habits day by day. Track items, rate metrics, and review evaluations.
          </p>
        </div>

        {/* Dashboard Banner Action */}
        {!todayCheckedIn ? (
          <Link
            to="/checkin"
            className="inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold px-6 py-3 rounded-2xl shadow-lg hover:shadow-emerald-500/10 hover:scale-[1.02] transition-all"
          >
            <ClipboardList className="h-4.5 w-4.5" />
            <span>Complete Daily Check-In</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <div className="inline-flex items-center justify-center space-x-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 font-bold px-6 py-3 rounded-2xl">
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
            <span>Today's Check-In Logged!</span>
          </div>
        )}
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-sm font-semibold">
          {errorMessage}
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1: Streak */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 text-amber-500">
            <Flame className="h-6 w-6 fill-amber-500 animate-pulse" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Streak</p>
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{metrics?.streak || 0} Days</h3>
            <p className="text-[10px] text-slate-400">Record: {metrics?.highest_streak || 0} days</p>
          </div>
        </div>

        {/* Metric 2: Today Progress Ring */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 flex items-center space-x-4">
          <div className="relative h-14 w-14 shrink-0 flex items-center justify-center">
            {/* SVG Progress Circle */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="28" cy="28" r="24"
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="4"
                fill="transparent"
              />
              <circle
                cx="28" cy="28" r="24"
                className="stroke-emerald-500 dark:stroke-emerald-400 transition-all duration-500"
                strokeWidth="4"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 24}
                strokeDashoffset={2 * Math.PI * 24 * (1 - todayCompletionRate / 100)}
              />
            </svg>
            <span className="absolute text-xs font-bold">{todayCompletionRate}%</span>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Today's Progress</p>
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">
              {completedTodayCount} / {activeTasksToday.length}
            </h3>
            <p className="text-[10px] text-slate-400">Tasks completed today</p>
          </div>
        </div>

        {/* Metric 3: Weekly Productivity Score */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-500">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Weekly Score</p>
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{metrics?.avg_weekly_score || 0}/100</h3>
            <p className="text-[10px] text-slate-400">Based on task checkins</p>
          </div>
        </div>

        {/* Metric 4: Gamification Level */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 text-rose-500">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Productivity Level</p>
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">Lvl {metrics?.level || 1}</h3>
            <div className="w-24 h-1 bg-slate-200 dark:bg-slate-700 rounded-full mt-1.5 overflow-hidden">
              <div
                className="h-full bg-rose-500"
                style={{ width: `${metrics ? (metrics.xp / metrics.next_level_xp) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Tasks, Right Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Column 1 & 2: Task Manager */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h2 className="text-xl font-bold flex items-center space-x-2">
                <BookOpen className="h-5 w-5 text-emerald-500" />
                <span>Focus Tasks</span>
              </h2>

              {/* Filters */}
              <div className="flex flex-wrap gap-2">
                {/* Category Filter */}
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs rounded-xl py-1.5 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-600 dark:text-slate-300"
                >
                  <option value="All">All Categories</option>
                  {categoriesList.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>

                {/* Priority Filter */}
                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs rounded-xl py-1.5 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-600 dark:text-slate-300"
                >
                  <option value="All">All Priorities</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            {/* Task Add Form */}
            <form onSubmit={handleAddTask} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Create a new task..."
                  className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 text-slate-800 dark:text-slate-100"
                />
                
                <button
                  type="submit"
                  disabled={isAdding}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white p-2 rounded-xl shadow-md transition-all active:scale-[0.98]"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>

              {/* Advanced Fields Toggle Panel */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Category picker */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-xl py-1.5 px-2 focus:outline-none text-slate-600 dark:text-slate-300"
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Priority picker */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-xl py-1.5 px-2 focus:outline-none text-slate-600 dark:text-slate-300"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                {/* Due Date picker */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Due Date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-xl py-1 px-2 focus:outline-none text-slate-600 dark:text-slate-300"
                  />
                </div>
              </div>
            </form>

            {/* Tasks List */}
            <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
              {filteredTasks.length === 0 ? (
                <div className="text-center py-12 text-slate-400 space-y-2">
                  <CheckCircle2 className="h-10 w-10 text-slate-300 dark:text-slate-700 mx-auto" />
                  <p className="text-sm">No tasks found. Create one above to start tracking!</p>
                </div>
              ) : (
                filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 ${
                      task.completed
                        ? "bg-slate-50/50 dark:bg-slate-800/10 border-slate-100 dark:border-slate-900 opacity-60"
                        : "bg-white dark:bg-slate-800/40 border-slate-200/50 dark:border-slate-800/50 hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-center space-x-3.5 flex-1 min-w-0 mr-4">
                      {/* Checkbox Trigger */}
                      <button
                        onClick={() => handleToggleTask(task.id, task.completed)}
                        className="text-slate-400 hover:text-emerald-500 transition-colors shrink-0"
                      >
                        {task.completed ? (
                          <CheckSquare className="h-5.5 w-5.5 text-emerald-500 fill-emerald-500/10" />
                        ) : (
                          <Square className="h-5.5 w-5.5 text-slate-300 dark:text-slate-600" />
                        )}
                      </button>

                      {/* Info details */}
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold truncate text-slate-800 dark:text-slate-200 ${task.completed ? "line-through text-slate-400 dark:text-slate-500" : ""}`}>
                          {task.title}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          {/* Category Badge */}
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                            {task.category}
                          </span>
                          
                          {/* Priority Badge */}
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>

                          {/* Due Date Indicator */}
                          {task.due_date && (
                            <span className="flex items-center text-[10px] text-slate-400 font-medium">
                              <Clock className="h-3 w-3 mr-0.5" />
                              {task.due_date}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Delete Trigger */}
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all"
                      title="Delete task"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Column 3: Focus area proficiencies & check-in triggers */}
        <div className="space-y-6">
          {/* Focus Areas card */}
          <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 space-y-4">
            <h2 className="text-xl font-bold flex items-center space-x-2">
              <Target className="h-5 w-5 text-emerald-500" />
              <span>Skill Focus Baseline</span>
            </h2>

            <div className="space-y-4">
              {/* Primary Focus */}
              {profile?.main_focus && (
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300 capitalize">{profile.main_focus} (Primary)</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{profile.rating_main}/10</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${profile.rating_main * 10}%` }} />
                  </div>
                </div>
              )}

              {/* Secondary Focus */}
              {profile?.secondary_focus && (
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300 capitalize">{profile.secondary_focus}</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{profile.rating_secondary}/10</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full animate-pulse-slow" style={{ width: `${profile.rating_secondary * 10}%` }} />
                  </div>
                </div>
              )}

              {/* Tertiary Focus */}
              {profile?.tertiary_focus && (
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300 capitalize">{profile.tertiary_focus}</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{profile.rating_tertiary}/10</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${profile.rating_tertiary * 10}%` }} />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Gamified Achievements Box */}
          <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 space-y-4">
            <h2 className="text-xl font-bold flex items-center space-x-2">
              <Award className="h-5 w-5 text-indigo-500" />
              <span>Streak Milestones</span>
            </h2>
            
            <div className="grid grid-cols-3 gap-3">
              {/* Flame Badge */}
              <div className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center space-y-1 ${metrics?.streak >= 1 ? "bg-amber-500/5 border-amber-500/30 text-amber-500" : "bg-slate-50 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-600"}`}>
                <Flame className="h-5 w-5" />
                <span className="text-[10px] font-bold">1d Flame</span>
              </div>

              {/* Consistency King */}
              <div className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center space-y-1 ${metrics?.streak >= 7 ? "bg-indigo-500/5 border-indigo-500/30 text-indigo-500" : "bg-slate-50 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-600"}`}>
                <Award className="h-5 w-5" />
                <span className="text-[10px] font-bold">7d King</span>
              </div>

              {/* Goal Gladiator */}
              <div className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center space-y-1 ${metrics?.completed_tasks >= 10 ? "bg-emerald-500/5 border-emerald-500/30 text-emerald-500" : "bg-slate-50 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-600"}`}>
                <Sparkles className="h-5 w-5" />
                <span className="text-[10px] font-bold">Gladiator</span>
              </div>
            </div>

            <div className="text-center">
              <Link to="/profile" className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
                View All Unlocked Achievements
              </Link>
            </div>
          </div>
        </div>

      </div>

      {/* Weekly & Monthly Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Weekly Summary */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 space-y-4">
          <h2 className="text-xl font-bold flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-emerald-500" />
            <span>Weekly Summary</span>
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Avg Score</p>
              <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{metrics?.avg_weekly_score || 0}<span className="text-sm text-slate-400">/100</span></h4>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tasks Done</p>
              <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{metrics?.completed_tasks || 0}</h4>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current Streak</p>
              <h4 className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">{metrics?.streak || 0}d</h4>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completion Rate</p>
              <h4 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{metrics?.completion_rate || 0}%</h4>
            </div>
          </div>
          <p className="text-xs text-slate-400">Performance metrics from the past 7 days of check-ins.</p>
        </div>

        {/* Monthly Summary */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 space-y-4">
          <h2 className="text-xl font-bold flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-indigo-500" />
            <span>Monthly Overview</span>
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Tasks</p>
              <h4 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{metrics?.total_tasks || 0}</h4>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completed</p>
              <h4 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{metrics?.completed_tasks || 0}</h4>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Highest Streak</p>
              <h4 className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">{metrics?.highest_streak || 0}d</h4>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Level</p>
              <h4 className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">Lvl {metrics?.level || 1}</h4>
            </div>
          </div>
          {/* Monthly Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-500 dark:text-slate-400">Monthly Completion</span>
              <span className="text-emerald-600 dark:text-emerald-400">{metrics?.completion_rate || 0}%</span>
            </div>
            <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-indigo-500 to-purple-500 transition-all duration-700"
                style={{ width: `${metrics?.completion_rate || 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
