import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaUserCircle,
  FaSignOutAlt,
  FaUserEdit,
  FaChevronDown,
  FaShieldAlt,
} from "react-icons/fa";

function UserMenu({ user, handleLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-3 md:gap-4 p-2 pr-4 rounded-full transition-all duration-300 ${
          isOpen
            ? "bg-black/5 dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/10"
            : "hover:bg-black/5 dark:hover:bg-white/5"
        }`}
      >
        <div className="relative">
          <FaUserCircle
            className={`text-4xl md:text-5xl transition-colors duration-300 ${
              isOpen ? "text-red-600" : "text-black dark:text-slate-100"
            }`}
          />
          {/* ปรับสีขอบเขียวออนไลน์ให้เข้ากับพื้นหลังดำจาง */}
          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-black/90 rounded-full shadow-sm"></span>
        </div>

        <div className="flex flex-col items-start text-left">
          <span className="text-sm md:text-base font-bold text-black dark:text-slate-100 leading-none truncate max-w-[100px] md:max-w-[150px]">
            {user?.first_name || "User"}
          </span>
          <span className="text-[11px] md:text-[12px] text-red-600 font-bold uppercase tracking-widest mt-1">
            {user?.role}
          </span>
        </div>
        <FaChevronDown
          className={`text-[12px] text-black/30 dark:text-white/30 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Mobile Overlay */}
          <div
            className="fixed inset-0 bg-black/20 backdrop-blur-[2px] z-[998] md:hidden"
            onClick={() => setIsOpen(false)}
          ></div>

          <div
            className={`
        /* แก้ไขตรงนี้: Mobile ให้กลางจอ, Desktop ให้ชิดขวา */
        absolute top-full mt-3
        left-1/2 -translate-x-1/2 md:left-auto md:right-0 md:translate-x-0
        
        /* ขนาด: Mobile กว้างเกือบเต็มจอ (92%), Desktop 320px */
        w-[92vw] max-w-[350px] md:w-80
        
        /* สไตล์ความสวยงาม */
        bg-white dark:bg-black/95 rounded-3xl
        shadow-2xl md:shadow-[0_20px_50px_rgba(0,0,0,0.5)] 
        border border-slate-100 dark:border-white/10 py-4 z-[1000] 
        backdrop-blur-xl
        
        /* Animation - ปรับจุดกำเนิดแสง (Origin) ให้ตรงกับตำแหน่งที่ปรากฏ */
        animate-in fade-in zoom-in-95 duration-200
        origin-top md:origin-top-right
      `}
          >
            {/* ... เนื้อหาข้างใน Dropdown เหมือนเดิม ... */}

            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-50 dark:border-white/10 mb-2">
              <div className="flex items-center gap-4">
                <FaUserCircle className="text-4xl text-slate-200 dark:text-white/20" />
                <div className="overflow-hidden">
                  <p className="text-sm font-black text-slate-800 dark:text-slate-100 truncate uppercase tracking-tight">
                    {user?.first_name} {user?.last_name}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate font-bold uppercase tracking-widest">
                    {user?.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="px-3 space-y-1">
              <Link
                to="/profile"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-4 px-4 py-3 text-[14px] font-black text-slate-600 dark:text-slate-300 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/10 hover:text-red-600 dark:hover:text-red-500 transition-all group"
              >
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center group-hover:bg-red-50 dark:group-hover:bg-red-900/30 transition-colors">
                  <FaUserEdit className="text-lg" />
                </div>
                จัดการโปรไฟล์
              </Link>

              {user?.role === "Admin" && (
                <Link
                  to="/manage"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-4 px-4 py-3 text-[14px] font-black text-slate-600 dark:text-slate-300 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/10 hover:text-red-600 dark:hover:text-red-500 transition-all group"
                >
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center group-hover:bg-red-50 dark:group-hover:bg-red-900/30 transition-colors">
                    <FaShieldAlt className="text-lg" />
                  </div>
                  ระบบหลังบ้าน
                </Link>
              )}
            </div>

            {/* Logout Button */}
            <div className="px-3 mt-2 pt-2 border-t border-slate-50 dark:border-white/10">
              <button
                onClick={() => {
                  setIsOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-4 px-4 py-3 text-[14px] font-black text-red-500 rounded-2xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-all group"
              >
                <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-all">
                  <FaSignOutAlt className="text-lg" />
                </div>
                ออกจากระบบ
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default UserMenu;
