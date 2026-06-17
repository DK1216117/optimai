import React from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckSquare, Calendar, Award, User, ClipboardList, PlusCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();
  
  // Guard check
  if (!user || !user.profile?.onboarded) return null;

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: CheckSquare },
    { name: "Daily Check-In", path: "/checkin", icon: ClipboardList, highlight: true },
    { name: "History & AI", path: "/history", icon: Calendar },
    { name: "Profile", path: "/profile", icon: User },
  ];

  return (
    <>
      {/* Desktop Sidebar (Left side, sticky, fixed height) */}
      <aside className="hidden md:flex flex-col w-64 h-[calc(100vh-4rem)] sticky top-16 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800/80 p-4 transition-all duration-300">
        <div className="flex-1 space-y-2 py-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  item.highlight
                    ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/10 hover:brightness-105"
                    : isActive
                    ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive && !item.highlight ? "text-emerald-500" : ""}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>

        {/* Small branding footer in sidebar */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Subscription Tier</p>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {user.subscription?.plan_name || "Free Trial"}
            </span>
            <span className="inline-flex items-center rounded-md bg-emerald-100 dark:bg-emerald-900/40 px-1.5 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-400">
              {user.subscription?.status === "active" ? "PRO" : "TRIAL"}
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar (Sticky to bottom on small viewport) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200/80 dark:border-slate-800/80 shadow-lg backdrop-blur-md transition-colors duration-300 pb-safe">
        <div className="flex justify-around items-center h-16 px-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex flex-col items-center justify-center flex-1 h-full py-2 relative transition-all duration-200 ${
                  isActive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {item.highlight ? (
                  <div className="absolute -top-4 bg-gradient-to-tr from-emerald-500 to-teal-600 text-white rounded-full p-2.5 shadow-md shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                ) : (
                  <Icon className="h-5 w-5 mb-0.5" />
                )}
                <span className={`text-[10px] font-bold ${item.highlight ? "mt-5" : ""}`}>
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default Sidebar;
