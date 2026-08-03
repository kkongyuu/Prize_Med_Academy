import { useState, useEffect } from "react";

export default function useTheme() {
  const [theme, setTheme] = useState(() => {
    // Check for SSR
    if (typeof window !== "undefined") {
      // ปรับตรงนี้: ถ้าไม่มีค่าใน localStorage ให้ใช้ "dark" เป็น default แทน "light"
      return localStorage.getItem("theme") || "dark";
    }
    return "dark"; // Default สำหรับ SSR
  });

  useEffect(() => {
    const root = window.document.documentElement;

    // Update the DOM
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    // Sync to storage
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const nextTheme = prev === "light" ? "dark" : "light";
      console.log("Switching to:", nextTheme);
      return nextTheme;
    });
  };

  return { theme, toggleTheme };
}
