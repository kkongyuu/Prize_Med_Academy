import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "../assets/img/logo/logoNOBG.webp";
import { useState } from "react";
// เพิ่ม ClipboardCheck เข้ามาใช้เป็นไอคอนแบบประเมิน
import { Menu, X, LogIn, Home, BookOpen, ClipboardCheck } from "lucide-react";
import UserMenu from "./useMenu"; // เช็คชื่อไฟล์ให้ตรงกับโปรเจกต์ (เช่น UserMenu หรือ useMenu)
import ThemeToggle from "./ThemeToggle";

function NavBar() {
  const [language, setLanguage] = useState("TH");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isLoggedIn, user, logoutState } = useAuth();
  const location = useLocation();

  // ฟังก์ชันเช็ค Active Link
  const isActive = (path) => location.pathname === path;

  const translateTo = (lang) => {
    const combo = document.querySelector(".goog-te-combo");
    if (combo) {
      combo.value = lang;
      combo.dispatchEvent(new Event("change"));
    }
  };

  const resetTranslate = () => {
    const domains = [
      window.location.hostname,
      "." + window.location.hostname.replace(/^www\./, ""),
    ];
    domains.forEach((d) => {
      document.cookie = `googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;`;
      document.cookie = `googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;domain=${d};path=/;`;
    });
    window.location.reload();
  };

  const handleChangeLanguage = (lang) => {
    setLanguage(lang);
    if (lang === "EN") translateTo("en");
    if (lang === "TH") resetTranslate();
    setIsMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-[999] bg-white/95 dark:bg-zinc-950/90 backdrop-blur-md border-b border-[#DBBD40]/30 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          {/* --- LEFT: Brand & Center Navigation --- */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative">
                <img
                  src={Logo}
                  alt="Logo"
                  className="h-10 md:h-12 w-auto object-contain transition-transform group-hover:scale-105"
                />
                <div className="absolute -inset-1 bg-[#DFAE25]/20 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <span className="hidden sm:block text-lg md:text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#AA832D] to-[#DFAE25]">
                Prize Med Academy
              </span>
            </Link>

            {/* --- CENTER: Desktop Navigation --- */}
            <div className="hidden md:flex items-center p-1 bg-[#2C2D6D]/5 dark:bg-white/5 rounded-2xl border border-[#2C2D6D]/10 dark:border-white/5">
              {[
                { name: "หน้าแรก", path: "/", icon: Home },
                {
                  name: "แบบประเมิน",
                  path: "/ListEvaluations",
                  icon: ClipboardCheck,
                }, // เพิ่มปุ่มแบบประเมินตรงนี้
                // { name: "คอร์สเรียน", path: "/courses", icon: BookOpen },
              ].map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive(item.path)
                      ? "bg-[#2C2D6D] text-white dark:bg-white dark:text-[#2C2D6D] shadow-sm"
                      : "text-[#2C2D6D]/70 hover:text-[#2C2D6D] dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  <item.icon
                    size={16}
                    className={
                      isActive(item.path) ? "opacity-100" : "opacity-60"
                    }
                  />
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          {/* --- RIGHT: Actions (Language, Theme, Auth) --- */}
          <div className="flex items-center gap-3">
            {/* Language & Theme (Desktop Only) */}
            <div className="hidden lg:flex items-center gap-4 mr-2">
              <ThemeToggle />
              <div className="w-[1px] h-4 bg-[#2C2D6D]/20 dark:bg-white/10" />
              <div className="flex bg-[#2C2D6D]/5 dark:bg-white/5 p-1 rounded-full border border-[#2C2D6D]/10 dark:border-white/5">
                {["TH", "EN"].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleChangeLanguage(lang)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                      language === lang
                        ? "bg-[#2C2D6D] text-white dark:bg-white dark:text-[#2C2D6D] shadow-md"
                        : "text-[#2C2D6D]/60 hover:text-[#2C2D6D] dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* User Profile / Auth Buttons */}
            {isLoggedIn ? (
              <UserMenu user={user} handleLogout={logoutState} />
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-[#2C2D6D] hover:text-[#2C2D6D]/80 dark:text-slate-300 dark:hover:text-white"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-[#AA832D] to-[#DFAE25] rounded-xl shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* --- Mobile Menu Toggle Button --- */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2.5 rounded-xl bg-[#2C2D6D]/5 dark:bg-white/5 text-[#2C2D6D] dark:text-slate-300 transition-colors"
            >
              {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* --- MOBILE DROPDOWN MENU --- */}
      <div
        className={`md:hidden absolute top-full left-0 w-full bg-white dark:bg-zinc-950 border-b border-[#DBBD40]/30 overflow-hidden transition-all duration-300 ease-in-out ${
          isMenuOpen
            ? "max-h-[500px] opacity-100"
            : "max-h-0 opacity-0 pointer-events-none"
        }`}
      >
        <div className="p-4 space-y-4">
          {/* Mobile Navigation Links */}
          <div className="flex flex-col gap-2">
            {[
              { name: "หน้าแรก", path: "/", icon: Home },
              { name: "แบบประเมิน", path: "/evaluation", icon: ClipboardCheck }, // เพิ่มปุ่มแบบประเมินในเมนูมือถือด้วย
              { name: "คอร์สเรียน", path: "/courses", icon: BookOpen },
            ].map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-base font-semibold ${
                  isActive(item.path)
                    ? "bg-[#2C2D6D]/10 text-[#2C2D6D] dark:bg-white/10 dark:text-white"
                    : "text-[#2C2D6D]/70 dark:text-slate-300"
                }`}
              >
                <item.icon size={20} />
                {item.name}
              </Link>
            ))}
          </div>

          <hr className="border-[#2C2D6D]/10 dark:border-white/5" />

          {/* Mobile Actions: Language & Theme */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center justify-between px-3 py-2 bg-[#2C2D6D]/5 dark:bg-white/5 rounded-xl">
              <span className="text-xs font-bold text-[#2C2D6D]/40 dark:text-slate-400">
                THEME
              </span>
              <ThemeToggle />
            </div>
            <div className="flex items-center justify-between px-3 py-2 bg-[#2C2D6D]/5 dark:bg-white/5 rounded-xl">
              <span className="text-xs font-bold text-[#2C2D6D]/40 dark:text-slate-400">
                LANG
              </span>
              <div className="flex bg-[#2C2D6D]/10 dark:bg-white/10 p-0.5 rounded-full">
                {["TH", "EN"].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleChangeLanguage(lang)}
                    className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                      language === lang
                        ? "bg-[#2C2D6D] text-white dark:bg-white dark:text-[#2C2D6D]"
                        : "text-[#2C2D6D]/60 dark:text-slate-400"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile Auth Buttons */}
          {!isLoggedIn && (
            <div className="flex flex-col gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className="w-full py-3 text-center font-bold text-[#2C2D6D] dark:text-slate-300 border border-[#2C2D6D]/20 dark:border-white/10 rounded-xl"
              >
                Log in
              </Link>
              <Link
                to="/register/normal/user@example.com"
                onClick={() => setIsMenuOpen(false)}
                className="w-full py-3 text-center font-bold text-white bg-gradient-to-r from-[#AA832D] to-[#DFAE25] rounded-xl shadow-md"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
