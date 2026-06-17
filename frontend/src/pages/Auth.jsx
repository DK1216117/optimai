import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Mail, Lock, ArrowRight, UserPlus, LogIn, KeyRound, AlertCircle, CheckCircle } from "lucide-react";
import { api } from "../utils/api";

const Auth = () => {
  const navigate = useNavigate();
  const { login, signup, isAuthenticated, user } = useAuth();

  const [activeTab, setActiveTab] = useState("login"); // login, signup, forgot
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Forgot password state
  const [newPassword, setNewPassword] = useState("");
  
  // Validation and Feedback UI state
  const [uiError, setUiError] = useState("");
  const [uiSuccess, setUiSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Redirection guard
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.profile?.onboarded) {
        navigate("/dashboard");
      } else {
        navigate("/pricing");
      }
    }
  }, [isAuthenticated, user, navigate]);

  // Client-side validations
  const validateEmail = (val) => {
    return /\S+@\S+\.\S+/.test(val);
  };

  const validatePassword = (val) => {
    return val.length >= 6;
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setUiError("");
    setUiSuccess("");

    if (!validateEmail(email)) {
      setUiError("Please enter a valid email address.");
      return;
    }

    if (activeTab !== "forgot" && !validatePassword(password)) {
      setUiError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);

    try {
      if (activeTab === "login") {
        await login(email, password);
        // On success, useEffect handles navigation
      } else if (activeTab === "signup") {
        if (password !== confirmPassword) {
          setUiError("Passwords do not match.");
          setLoading(false);
          return;
        }
        await signup(email, password);
        // Navigate to pricing on new signup
        navigate("/pricing");
      }
    } catch (err) {
      setUiError(err.message || "Authentication failed. Please check credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setUiError("");
    setUiSuccess("");

    if (!validateEmail(email)) {
      setUiError("Please enter a valid email address.");
      return;
    }

    if (!validatePassword(newPassword)) {
      setUiError("New password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/api/auth/forgot-password", {
        email: email,
        new_password: newPassword,
      });
      setUiSuccess(response.message || "Password updated! You can now log in.");
      setPassword("");
      setNewPassword("");
      setTimeout(() => {
        setActiveTab("login");
        setUiSuccess("");
      }, 2000);
    } catch (err) {
      setUiError(err.message || "Failed to update password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background decorations */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-emerald-500/10 dark:bg-emerald-400/5 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-indigo-500/10 dark:bg-indigo-400/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-md w-full space-y-8 glass-card border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-8 shadow-2xl relative z-10 transition-colors duration-300">
        
        {/* Header Title */}
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight">
            {activeTab === "login" && "Welcome Back"}
            {activeTab === "signup" && "Create Your Account"}
            {activeTab === "forgot" && "Reset Password"}
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {activeTab === "login" && "Access your smart dashboard and continue tracking"}
            {activeTab === "signup" && "Start your journey towards hyper-productivity"}
            {activeTab === "forgot" && "Update password credentials for your account"}
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200/40 dark:border-slate-800">
          <button
            onClick={() => {
              setActiveTab("login");
              setUiError("");
              setUiSuccess("");
            }}
            className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === "login"
                ? "bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
            }`}
          >
            <LogIn className="h-4 w-4" />
            <span>Login</span>
          </button>
          
          <button
            onClick={() => {
              setActiveTab("signup");
              setUiError("");
              setUiSuccess("");
            }}
            className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === "signup"
                ? "bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            <span>Sign Up</span>
          </button>
        </div>

        {/* Error/Success alerts */}
        {uiError && (
          <div className="flex items-center space-x-2 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-sm animate-pulse">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{uiError}</span>
          </div>
        )}

        {uiSuccess && (
          <div className="flex items-center space-x-2 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-sm">
            <CheckCircle className="h-5 w-5 shrink-0" />
            <span>{uiSuccess}</span>
          </div>
        )}

        {/* Auth Forms */}
        {activeTab !== "forgot" ? (
          <form className="mt-8 space-y-6" onSubmit={handleAuthSubmit}>
            <div className="space-y-4">
              {/* Email */}
              <div className="relative">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5 ml-1">
                  Email Address
                </label>
                <div className="absolute top-[37px] left-3.5 text-slate-400">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 dark:focus:ring-emerald-400/30 transition-all text-slate-800 dark:text-slate-100"
                />
              </div>

              {/* Password */}
              <div className="relative">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5 ml-1">
                  Password
                </label>
                <div className="absolute top-[37px] left-3.5 text-slate-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 dark:focus:ring-emerald-400/30 transition-all text-slate-800 dark:text-slate-100"
                />
              </div>

              {/* Confirm Password (only for Sign Up) */}
              {activeTab === "signup" && (
                <div className="relative animate-fade-in-up">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5 ml-1">
                    Confirm Password
                  </label>
                  <div className="absolute top-[37px] left-3.5 text-slate-400">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 dark:focus:ring-emerald-400/30 transition-all text-slate-800 dark:text-slate-100"
                  />
                </div>
              )}
            </div>

            {/* Forgot Password Trigger */}
            {activeTab === "login" && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => setActiveTab("forgot")}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-indigo-600 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              <span>{loading ? "Authenticating..." : activeTab === "login" ? "Sign In" : "Register Now"}</span>
              {!loading && <ArrowRight className="h-4.5 w-4.5" />}
            </button>
          </form>
        ) : (
          /* Forgot Password Form */
          <form className="mt-8 space-y-6" onSubmit={handleForgotPassword}>
            <div className="space-y-4">
              <div className="relative">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5 ml-1">
                  Email Address
                </label>
                <div className="absolute top-[37px] left-3.5 text-slate-400">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 dark:focus:ring-emerald-400/30 transition-all text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="relative">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5 ml-1">
                  New Password
                </label>
                <div className="absolute top-[37px] left-3.5 text-slate-400">
                  <KeyRound className="h-5 w-5" />
                </div>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 dark:focus:ring-emerald-400/30 transition-all text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("login");
                  setUiError("");
                  setUiSuccess("");
                }}
                className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:underline"
              >
                Back to Login
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-indigo-600 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              <span>{loading ? "Updating..." : "Update Password"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Auth;
