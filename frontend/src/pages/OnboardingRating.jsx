import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Star, ArrowRight, ArrowLeft, Loader2, Sparkles } from "lucide-react";

const OnboardingRating = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { updateOnboarding, loading: authLoading } = useAuth();

  // Redirect if accessed directly without focus areas
  useEffect(() => {
    if (!location.state || !location.state.mainFocus) {
      navigate("/onboarding-goals");
    }
  }, [location.state, navigate]);

  const { firstName, lastName, mainFocus, secondaryFocus, tertiaryFocus } = location.state || {};

  const [ratingMain, setRatingMain] = useState(5);
  const [ratingSecondary, setRatingSecondary] = useState(5);
  const [ratingTertiary, setRatingTertiary] = useState(5);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getProficiencyLabel = (score) => {
    if (score <= 3) return { text: "Novice", desc: "Just starting out, looking to build basic discipline." };
    if (score <= 6) return { text: "Intermediate", desc: "Have some experience, looking to build consistent habits." };
    if (score <= 8) return { text: "Advanced", desc: "Good consistency, aiming for elite performance levels." };
    return { text: "Expert", desc: "Highly skilled, optimizing for maximum flow-state productivity." };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    const payload = {
      first_name: firstName || null,
      last_name: lastName || null,
      main_focus: mainFocus,
      secondary_focus: secondaryFocus || null,
      tertiary_focus: tertiaryFocus || null,
      rating_main: ratingMain,
      rating_secondary: secondaryFocus ? ratingSecondary : null,
      rating_tertiary: tertiaryFocus ? ratingTertiary : null,
    };

    try {
      await updateOnboarding(payload);
      navigate("/dashboard");
    } catch (err) {
      setErrorMsg(err.message || "Failed to submit onboarding ratings.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!mainFocus) return null;

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background decoration */}
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-emerald-500/10 dark:bg-emerald-400/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-xl w-full space-y-8 glass-card border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-8 shadow-2xl relative z-10 animate-fade-in-up">
        
        {/* Step Indicator */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">Onboarding: Step 3 of 3</span>
          <div className="flex space-x-1">
            <div className="w-6 h-1.5 rounded-full bg-emerald-500" />
            <div className="w-6 h-1.5 rounded-full bg-emerald-500" />
            <div className="w-6 h-1.5 rounded-full bg-emerald-500" />
          </div>
        </div>

        {/* Header */}
        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight">
            Rate Your <span className="shimmer-text">Current Skill Levels</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Rate your starting consistency or skill level on a scale from 1 to 10. This gives us a baseline to measure future growth.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-sm font-semibold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div className="space-y-6">
            {/* Primary Rating Slider */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 capitalize">{mainFocus} Consistency</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/40 text-xs font-bold text-emerald-800 dark:text-emerald-400">
                  {ratingMain} / 10
                </span>
              </div>
              
              <input
                type="range"
                min="1"
                max="10"
                value={ratingMain}
                onChange={(e) => setRatingMain(parseInt(e.target.value))}
                className="w-full h-2 rounded-lg bg-slate-200 dark:bg-slate-700 appearance-none cursor-pointer accent-emerald-500"
              />
              
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Level: <span className="text-emerald-600 dark:text-emerald-400">{getProficiencyLabel(ratingMain).text}</span>
                </p>
                <p className="text-[11px] text-slate-400">{getProficiencyLabel(ratingMain).desc}</p>
              </div>
            </div>

            {/* Secondary Rating Slider */}
            {secondaryFocus && (
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-4 animate-fade-in-up">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200 capitalize">{secondaryFocus} Consistency</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/40 text-xs font-bold text-emerald-800 dark:text-emerald-400">
                    {ratingSecondary} / 10
                  </span>
                </div>
                
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={ratingSecondary}
                  onChange={(e) => setRatingSecondary(parseInt(e.target.value))}
                  className="w-full h-2 rounded-lg bg-slate-200 dark:bg-slate-700 appearance-none cursor-pointer accent-emerald-500"
                />

                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Level: <span className="text-emerald-600 dark:text-emerald-400">{getProficiencyLabel(ratingSecondary).text}</span>
                  </p>
                  <p className="text-[11px] text-slate-400">{getProficiencyLabel(ratingSecondary).desc}</p>
                </div>
              </div>
            )}

            {/* Tertiary Rating Slider */}
            {tertiaryFocus && (
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-4 animate-fade-in-up">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200 capitalize">{tertiaryFocus} Consistency</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/40 text-xs font-bold text-emerald-800 dark:text-emerald-400">
                    {ratingTertiary} / 10
                  </span>
                </div>
                
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={ratingTertiary}
                  onChange={(e) => setRatingTertiary(parseInt(e.target.value))}
                  className="w-full h-2 rounded-lg bg-slate-200 dark:bg-slate-700 appearance-none cursor-pointer accent-emerald-500"
                />

                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Level: <span className="text-emerald-600 dark:text-emerald-400">{getProficiencyLabel(ratingTertiary).text}</span>
                  </p>
                  <p className="text-[11px] text-slate-400">{getProficiencyLabel(ratingTertiary).desc}</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => navigate("/onboarding-goals", { state: location.state })}
              className="flex-1 flex items-center justify-center space-x-2 py-3.5 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-2xl text-slate-600 dark:text-slate-300 text-sm font-bold transition-all active:scale-[0.98]"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
              <span>Back</span>
            </button>
            
            <button
              type="submit"
              disabled={isSubmitting || authLoading}
              className="flex-[2] flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-indigo-600 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
              ) : (
                <Sparkles className="h-4.5 w-4.5 text-white" />
              )}
              <span>{isSubmitting ? "Finalizing..." : "Complete Setup"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OnboardingRating;
