import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight, Target, Dumbbell, Code, GraduationCap, Briefcase, Heart, PenTool } from "lucide-react";

const OnboardingGoals = () => {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  
  const [mainFocus, setMainFocus] = useState("");
  const [secondaryFocus, setSecondaryFocus] = useState("");
  const [tertiaryFocus, setTertiaryFocus] = useState("");

  const [validationError, setValidationError] = useState("");

  const popularTags = [
    { name: "Coding", icon: Code, color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20" },
    { name: "Fitness", icon: Dumbbell, color: "text-amber-500 bg-amber-50 dark:bg-amber-950/20" },
    { name: "Study", icon: GraduationCap, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20" },
    { name: "Business", icon: Briefcase, color: "text-sky-500 bg-sky-50 dark:bg-sky-950/20" },
    { name: "Content Creation", icon: PenTool, color: "text-fuchsia-500 bg-fuchsia-50 dark:bg-fuchsia-950/20" },
    { name: "Personal Dev", icon: Heart, color: "text-rose-500 bg-rose-50 dark:bg-rose-950/20" },
  ];

  const handleSelectPredefined = (name) => {
    if (!mainFocus) {
      setMainFocus(name);
    } else if (!secondaryFocus && mainFocus !== name) {
      setSecondaryFocus(name);
    } else if (!tertiaryFocus && mainFocus !== name && secondaryFocus !== name) {
      setTertiaryFocus(name);
    }
  };

  const handleContinue = (e) => {
    e.preventDefault();
    setValidationError("");

    if (!mainFocus.trim()) {
      setValidationError("A primary area of focus is required.");
      return;
    }

    // Direct to rating step, passing goals in Router State
    navigate("/onboarding-ratings", {
      state: {
        firstName,
        lastName,
        mainFocus: mainFocus.trim(),
        secondaryFocus: secondaryFocus.trim() || null,
        tertiaryFocus: tertiaryFocus.trim() || null,
      },
    });
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background circles */}
      <div className="absolute top-10 left-10 w-80 h-80 bg-indigo-500/10 dark:bg-indigo-400/5 rounded-full blur-[90px] pointer-events-none" />
      
      <div className="max-w-xl w-full space-y-8 glass-card border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-8 shadow-2xl relative z-10 animate-fade-in-up">
        
        {/* Step Indicator */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">Onboarding: Step 2 of 3</span>
          <div className="flex space-x-1">
            <div className="w-6 h-1.5 rounded-full bg-emerald-500" />
            <div className="w-6 h-1.5 rounded-full bg-emerald-500" />
            <div className="w-6 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700" />
          </div>
        </div>

        {/* Header */}
        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight">
            Define Your <span className="shimmer-text">Core Focus Areas</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Tell us which disciplines you are working on. This customizes your task categories and AI performance coach evaluations.
          </p>
        </div>

        {validationError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-sm font-semibold">
            {validationError}
          </div>
        )}

        <form onSubmit={handleContinue} className="space-y-6">
          {/* User Name (Personalization) */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5 ml-1">
                First Name
              </label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="John"
                className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 dark:focus:ring-emerald-400/30 transition-all text-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5 ml-1">
                Last Name
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Doe"
                className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 dark:focus:ring-emerald-400/30 transition-all text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <hr className="border-slate-200/80 dark:border-slate-800" />

          {/* Goals Setup */}
          <div className="space-y-4">
            {/* Primary Focus Area */}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5 ml-1">
                Primary Focus Area <span className="text-rose-500">* Required</span>
              </label>
              <div className="relative">
                <div className="absolute top-3.5 left-3.5 text-slate-400">
                  <Target className="h-5 w-5" />
                </div>
                <input
                  type="text"
                  required
                  value={mainFocus}
                  onChange={(e) => setMainFocus(e.target.value)}
                  placeholder="e.g. Study, Coding, Fitness"
                  className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 dark:focus:ring-emerald-400/30 transition-all text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Popular tags grid */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block ml-1">Quick Select Predefined Focus Areas:</span>
              <div className="flex flex-wrap gap-2">
                {popularTags.map((tag) => {
                  const Icon = tag.icon;
                  return (
                    <button
                      key={tag.name}
                      type="button"
                      onClick={() => handleSelectPredefined(tag.name)}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white/40 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tag.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Secondary Focus Area */}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5 ml-1">
                Secondary Focus Area (Optional)
              </label>
              <input
                type="text"
                value={secondaryFocus}
                onChange={(e) => setSecondaryFocus(e.target.value)}
                placeholder="e.g. Photography, Writing"
                className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 dark:focus:ring-emerald-400/30 transition-all text-slate-800 dark:text-slate-100"
              />
            </div>

            {/* Tertiary Focus Area */}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5 ml-1">
                Third Focus Area (Optional)
              </label>
              <input
                type="text"
                value={tertiaryFocus}
                onChange={(e) => setTertiaryFocus(e.target.value)}
                placeholder="e.g. Spanish Learning, Meditation"
                className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 dark:focus:ring-emerald-400/30 transition-all text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Continue Button */}
          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-indigo-600 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg hover:brightness-105 active:scale-[0.98] transition-all"
          >
            <span>Continue to Ratings</span>
            <ArrowRight className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default OnboardingGoals;
