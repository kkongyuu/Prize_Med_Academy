import React from "react";
import { Moon, Sun } from "lucide-react";
import useTheme from "../hooks/useTheme";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex bg-black/5 dark:bg-white/5 p-1 rounded-full border border-black/10 dark:border-white/10 w-fit">
      {/* Light Mode Button */}
      <button
        onClick={() => theme === "dark" && toggleTheme()}
        className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-bold transition-all duration-300 ${
          theme === "light"
            ? "bg-white text-black shadow-sm"
            : "text-black/60 hover:text-black dark:text-slate-500 dark:hover:text-white"
        }`}
      >
        <Sun size={14} className={theme === "light" ? "text-amber-500" : ""} />
      </button>

      {/* Dark Mode Button */}
      <button
        onClick={() => theme === "light" && toggleTheme()}
        className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-bold transition-all duration-300 ${
          theme === "dark"
            ? "bg-black text-white shadow-md dark:bg-white dark:text-black"
            : "text-black/60 hover:text-black dark:text-slate-500 dark:hover:text-white"
        }`}
      >
        <Moon
          size={14}
          className={
            theme === "dark" ? "text-indigo-400 dark:text-indigo-600" : ""
          }
        />
      </button>
    </div>
  );
}
