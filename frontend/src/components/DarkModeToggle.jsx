import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const DarkModeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-sm border border-slate-200 dark:border-slate-700"
      aria-label="Toggle dark mode"
    >
      {theme === "dark" ? (
        <Sun className="h-5 w-5 text-amber-400 fill-amber-400/20 transition-transform duration-500 rotate-0" />
      ) : (
        <Moon className="h-5 w-5 text-indigo-600 fill-indigo-600/10 transition-transform duration-500" />
      )}
    </button>
  );
};

export default DarkModeToggle;
