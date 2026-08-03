import React, { useState, useEffect } from "react";
import { User, Lock, LogIn, Eye, EyeOff } from "lucide-react"; // นำเข้า Eye และ EyeOff เรียบร้อย
import { useNavigate, Link } from "react-router-dom";
import { login } from "../function/user";
import { useAuth } from "../context/AuthContext";
import Swal from "sweetalert2";

function Login_component() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // 1. เพิ่มสเตตสำหรับควบคุมการมองเห็นรหัสผ่าน
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { loginState } = useAuth();

  // ดึงข้อมูล Email ที่เคยจำไว้เมื่อ Component โหลดครั้งแรก
  useEffect(() => {
    const savedEmail = localStorage.getItem("rememberedEmail");
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const data = await login(email, password);

      if (data && data.user) {
        // จัดการระบบ Remember Me
        if (rememberMe) {
          localStorage.setItem("rememberedEmail", email);
        } else {
          localStorage.removeItem("rememberedEmail");
        }

        loginState(data);

        await Swal.fire({
          icon: "success",
          title: "เข้าสู่ระบบสำเร็จ",
          text: `ยินดีต้อนรับคุณ ${data.user.first_name} `,
          showConfirmButton: false,
          timer: 1500,
          timerProgressBar: true,
          background: document.documentElement.classList.contains("dark")
            ? "#09090b" // สีเดียวกับ zinc-950 สำหรับ Swal
            : "#fff",
          color: document.documentElement.classList.contains("dark")
            ? "#f4f4f5"
            : "#545454",
        });

        navigate("/");
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "เข้าสู่ระบบไม่สำเร็จ",
        text: err.message || "Email หรือ Password ไม่ถูกต้อง",
        confirmButtonColor: "#db2777",
        background: document.documentElement.classList.contains("dark")
          ? "#09090b"
          : "#fff",
        color: document.documentElement.classList.contains("dark")
          ? "#f4f4f5"
          : "#545454",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-white to-pink-100 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 p-6 transition-colors duration-300">
      <div className="max-w-md w-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white dark:border-zinc-800 p-8 md:p-12 transition-all hover:shadow-pink-200/50 dark:hover:shadow-zinc-950/50">
        {/* Header Section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-100 dark:bg-zinc-800 rounded-2xl mb-4 shadow-inner">
            <span className="text-3xl">🩺</span>
          </div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-pink-600 to-rose-500 dark:from-pink-500 dark:to-rose-400 bg-clip-text text-transparent">
            Prize Med Academy
          </h1>
          <p className="text-gray-400 dark:text-zinc-500 mt-2 font-light">
            ระบบบริหารจัดการสำหรับผู้ดูแลระบบ
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          {/* Email Field */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600 dark:text-zinc-300 ml-1">
              อีเมล
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-zinc-500 group-focus-within:text-pink-500 dark:group-focus-within:text-pink-400 transition-colors">
                <User size={18} />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-2xl text-gray-900 dark:text-zinc-100 focus:ring-4 focus:ring-pink-500/10 dark:focus:ring-pink-500/5 focus:border-pink-500 dark:focus:border-pink-400 focus:bg-white dark:focus:bg-zinc-800 outline-none transition-all"
                placeholder="กรอกอีเมลของคุณ"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Password Field (เพิ่มปุ่มสลับประเภทและไอคอนลูกตา) */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600 dark:text-zinc-300 ml-1">
              รหัสผ่าน
            </label>
            <div className="relative group flex items-center">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-zinc-500 group-focus-within:text-pink-500 dark:group-focus-within:text-pink-400 transition-colors">
                <Lock size={18} />
              </div>
              <input
                type={showPassword ? "text" : "password"} // สลับ type ระหว่าง text และ password
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-12 py-3.5 bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-2xl text-gray-900 dark:text-zinc-100 focus:ring-4 focus:ring-pink-500/10 dark:focus:ring-pink-500/5 focus:border-pink-500 dark:focus:border-pink-400 focus:bg-white dark:focus:bg-zinc-800 outline-none transition-all"
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
              {/* ปุ่มไอคอนสลับการแสดงรหัสผ่าน */}
              <button
                type="button"
                disabled={isLoading}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 p-1 text-gray-400 hover:text-gray-600 dark:text-zinc-500 dark:hover:text-zinc-300 group-focus-within:text-gray-500 focus:outline-none transition-colors disabled:opacity-50"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Remember Me & Forgot Password Row */}
          <div className="flex items-center justify-between text-sm px-1 py-1">
            <label className="flex items-center gap-2 text-gray-600 dark:text-zinc-400 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 text-pink-600 dark:text-pink-500 border-gray-300 dark:border-zinc-600 rounded focus:ring-pink-500 focus:ring-2 accent-pink-600"
              />
              <span>จดจำฉันไว้</span>
            </label>

            <Link
              to="/forgetpassword"
              className="text-pink-600 dark:text-pink-400 font-semibold hover:text-pink-700 dark:hover:text-pink-300 transition-colors"
            >
              ลืมรหัสผ่าน?
            </Link>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-4 bg-gradient-to-r from-pink-600 to-rose-500 dark:from-pink-500 dark:to-rose-400 text-white rounded-2xl font-bold shadow-lg shadow-pink-200 dark:shadow-none transition-all flex items-center justify-center gap-2 group ${
              isLoading
                ? "opacity-70 cursor-not-allowed"
                : "hover:shadow-pink-300 dark:hover:bg-opacity-90 hover:translate-y-[-2px] active:translate-y-[0px]"
            }`}
          >
            <span>{isLoading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}</span>
            {!isLoading && (
              <LogIn
                size={18}
                className="group-hover:translate-x-1 transition-transform"
              />
            )}
          </button>
        </form>

        {/* Footer Zone (Register & Support) */}
        <div className="mt-8 space-y-3 text-center border-t border-gray-100 dark:border-zinc-800 pt-6">
          <p className="text-gray-600 dark:text-zinc-400 text-sm">
            ยังไม่มีบัญชีผู้ใช้งาน?{" "}
            <Link
              to="/register"
              className="text-pink-600 dark:text-pink-400 font-bold hover:text-pink-700 dark:hover:text-pink-300 transition-colors ml-1"
            >
              สมัครสมาชิกใหม่
            </Link>
          </p>

          <p className="text-gray-400 dark:text-zinc-500 text-xs">
            ต้องการความช่วยเหลือ?{" "}
            <a
              href="#"
              className="text-pink-400 dark:text-pink-500 font-medium hover:text-pink-500 transition-colors"
            >
              ติดต่อผู้ดูแลระบบ
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

export default Login_component;
