import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, Brain, Flame, Award, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Landing = () => {
  const { isAuthenticated } = useAuth();

  const benefits = [
    {
      icon: Brain,
      title: "AI-Powered Coaching",
      desc: "Our model reviews your check-ins, evaluates progress, highlights your core strengths, and suggests adjustments for the following day.",
      color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
    },
    {
      icon: Flame,
      title: "Gamified Streaks",
      desc: "Stay motivated with interactive streak tracking. Build your streak flame and earn levels and experience points for completing check-ins.",
      color: "text-amber-500 bg-amber-50 dark:bg-amber-950/30",
    },
    {
      icon: Award,
      title: "Achievement Badges",
      desc: "Unlock milestone achievements (First Step, Consistency King) and showcase achievements on your profile page.",
      color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/30",
    },
    {
      icon: Zap,
      title: "Focus Areas Management",
      desc: "Define up to three primary domains (e.g. Coding, Fitness, Study) and track skill proficiencies via interactive ratings.",
      color: "text-rose-500 bg-rose-50 dark:bg-rose-950/30",
    },
  ];

  return (
    <div className="relative overflow-hidden min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background glowing decorations */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 dark:bg-emerald-400/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-indigo-500/10 dark:bg-indigo-400/5 rounded-full blur-[90px] pointer-events-none" />

      {/* Hero section */}
      <div className="max-w-4xl text-center space-y-6 animate-fade-in-up">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-emerald-100/60 dark:bg-emerald-900/30 border border-emerald-200/50 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-300 text-xs font-bold shadow-sm">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Supercharged Task Analytics</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-none">
          Achieve Flow State with{" "}
          <span className="shimmer-text">AI-Driven Consistency</span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-lg text-slate-500 dark:text-slate-400">
          Set custom goals, manage task priority tiers, submit daily logs, and receive actionable, positive AI-coaching insights to continuously improve your skill levels.
        </p>

        <div className="flex justify-center pt-2">
          <Link
            to={isAuthenticated ? "/dashboard" : "/auth"}
            className="flex items-center space-x-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-indigo-600 text-white font-bold text-base px-8 py-4 shadow-xl hover:shadow-indigo-500/10 hover:scale-105 active:scale-95 transition-all duration-300"
          >
            <span>{isAuthenticated ? "Enter Dashboard" : "Get Started Now"}</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="max-w-6xl mx-auto mt-16 w-full grid grid-cols-1 sm:grid-cols-3 gap-6 relative z-10 animate-fade-in-up text-center">
        <div className="p-6 rounded-3xl bg-white/30 dark:bg-slate-900/30 border border-slate-200/40 dark:border-slate-800/40 backdrop-blur-md">
          <h3 className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">10,000+</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Active Daily Planners</p>
        </div>
        <div className="p-6 rounded-3xl bg-white/30 dark:bg-slate-900/30 border border-slate-200/40 dark:border-slate-800/40 backdrop-blur-md">
          <h3 className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">1.2 Million+</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Focus Tasks Completed</p>
        </div>
        <div className="p-6 rounded-3xl bg-white/30 dark:bg-slate-900/30 border border-slate-200/40 dark:border-slate-800/40 backdrop-blur-md">
          <h3 className="text-3xl font-extrabold text-rose-600 dark:text-rose-400">94.8%</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">User Consistency Rate</p>
        </div>
      </div>

      {/* Benefits grid */}
      <div className="max-w-6xl mx-auto mt-20 w-full grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10 animate-fade-in-up">
        {benefits.map((benefit, i) => {
          const Icon = benefit.icon;
          return (
            <div
              key={i}
              className="glass-card rounded-3xl p-6 sm:p-8 hover:shadow-lg dark:hover:shadow-emerald-950/20 hover:scale-[1.01] transition-all duration-300 flex items-start space-x-4 border border-slate-200/50 dark:border-slate-800/50"
            >
              <div className={`p-3 rounded-2xl shrink-0 ${benefit.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                  {benefit.title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {benefit.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Testimonials Section */}
      <div className="max-w-6xl mx-auto mt-20 w-full space-y-8 relative z-10 animate-fade-in-up">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold">Loved by Professionals</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Hear from builders, creators, and students achieving their potential.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300 italic leading-relaxed">
              "OptimaAI completely rewired how I approach my coding milestones. The daily AI feedback is like having a premium coach checking in on me every single evening."
            </p>
            <div className="flex items-center space-x-3">
              <div className="h-9 w-9 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-sm">SJ</div>
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Sarah Jenkins</h4>
                <p className="text-[10px] text-slate-400">Software Engineer</p>
              </div>
            </div>
          </div>
          <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300 italic leading-relaxed">
              "As a content creator, consistency is everything. OptimaAI helps me prioritize scriptwriting and video edits while keeping my streaks alive."
            </p>
            <div className="flex items-center space-x-3">
              <div className="h-9 w-9 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-sm">MC</div>
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Marcus Chen</h4>
                <p className="text-[10px] text-slate-400">Content Creator & Founder</p>
              </div>
            </div>
          </div>
          <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300 italic leading-relaxed">
              "The gamification works. Leveling up and seeing my XP bar grow makes task completion fun again. The AI suggestions are incredibly actionable."
            </p>
            <div className="flex items-center space-x-3">
              <div className="h-9 w-9 rounded-full bg-rose-500 text-white flex items-center justify-center font-bold text-sm">ER</div>
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Elena Rostova</h4>
                <p className="text-[10px] text-slate-400">Digital Marketer</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trust Badge / Footer */}
      <div className="mt-16 text-center text-xs text-slate-400 flex items-center space-x-2 justify-center">
        <ShieldCheck className="h-4 w-4 text-emerald-500" />
        <span>No credit card required for 3-Day Trial. Cancel anytime.</span>
      </div>
    </div>
  );
};

export default Landing;
