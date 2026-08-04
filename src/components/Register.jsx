import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Calendar,
  UserPlus,
  Phone,
  CreditCard,
} from "lucide-react";
import { register } from "../function/user";
// 1. นำเข้า Swal จาก sweetalert2
import Swal from "sweetalert2";

function Register_component() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    first_name: "",
    last_name: "",
    phonenumber: "",
    email_address: "",
    password: "",
    confirmPassword: "",
    birthday: "",
  });

  // เพิ่ม State สำหรับจัดการสถานะ Loading เพื่อควบคุมปุ่มกด
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    // 1. ตรวจสอบกรณีรหัสผ่านไม่ตรงกัน
    if (formData.password !== formData.confirmPassword) {
      Swal.fire({
        icon: "warning",
        title: "ตรวจสอบข้อมูล",
        text: "รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน!",
        confirmButtonColor: "#db2777", // สีชมพูข้ม (Tailwind: pink-600)
      });
      return;
    }

    // เริ่มต้นกระบวนการ Register
    setIsLoading(true);

    // 2. แสดงแจ้งเตือนกำลังโหลด (Loading) ระหว่างรอ API
    Swal.fire({
      title: "กำลังประมวลผล",
      text: "ระบบกำลังสร้างบัญชีของคุณ กรุณารอซักครู่...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading(); // แสดง Spinner หมุนๆ
      },
    });

    try {
      const response = await register(formData);

      // 3. แจ้งเตือนเมื่อสมัครสมาชิกสำเร็จ แล้วเด้งไปหน้า login
      Swal.fire({
        icon: "success",
        title: "ลงทะเบียนสำเร็จ!",
        text: "ยินดีต้อนรับเข้าสู่ Prize Med Academy",
        confirmButtonColor: "#db2777",
        timer: 3000, // ปิดอัตโนมัติใน 3 วินาที
        timerProgressBar: true,
      }).then(() => {
        // ไปหน้า login หลัง popup ปิด (ไม่ว่าจะกดปิดเองหรือ timer หมด)
        navigate("/login");
      });

      // ตัวอย่างเพิ่มเติม: เคลียร์ค่าในฟอร์มหลังจากสมัครเสร็จ (เลือกเปิดใช้งานตามเหมาะสม)
      /* 
      setFormData({
        email: "", first_name: "", last_name: "", phonenumber: "",
        email_address: "", password: "", confirmPassword: "", birthday: ""
      });
      e.target.reset(); 
      */
    } catch (err) {
      console.error("Error registering user:", err);

      // ดึงข้อความ Error จาก Backend (ถ้ามี) หรือใช้ข้อความ Default
      const errorMessage =
        err.response?.data?.message ||
        "เกิดข้อผิดพลาดในการลงทะเบียน กรุณาลองใหม่อีกครั้ง";

      // 4. แจ้งเตือนเมื่อเกิดข้อผิดพลาด (Error)
      Swal.fire({
        icon: "error",
        title: "ลงทะเบียนไม่สำเร็จ",
        text: errorMessage,
        confirmButtonColor: "#db2777",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-white to-pink-100 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 p-6 transition-colors duration-300">
      <div className="max-w-2xl w-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white dark:border-zinc-800 p-8 md:p-10 transition-all my-8">
        {/* Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-pink-600 to-rose-500 dark:from-pink-400 dark:to-rose-400 bg-clip-text text-transparent">
            สร้างบัญชีใหม่
          </h1>
          <p className="text-gray-400 dark:text-zinc-500 mt-2">
            เข้าร่วม Prize Med Academy เพื่อเริ่มต้นใช้งาน
          </p>
        </div>

        {/* Registration Form */}
        <form
          onSubmit={handleRegister}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {/* Email - Full Width */}
          <div className="md:col-span-2 space-y-1">
            <label className="text-sm font-semibold text-gray-600 dark:text-zinc-300 ml-1">
              อีเมล
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-zinc-500 group-focus-within:text-pink-500 dark:group-focus-within:text-pink-400 transition-colors">
                <User size={18} />
              </div>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-2xl focus:ring-4 focus:ring-pink-500/10 dark:focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500"
                placeholder="อีเมล"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-600 dark:text-zinc-300 ml-1">
              รหัสผ่าน
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-zinc-500 group-focus-within:text-pink-500 dark:group-focus-within:text-pink-400 transition-colors">
                <Lock size={18} />
              </div>
              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-2xl focus:ring-4 focus:ring-pink-500/10 dark:focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500"
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-600 dark:text-zinc-300 ml-1">
              ยืนยันรหัสผ่าน
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-zinc-500 group-focus-within:text-pink-500 dark:group-focus-within:text-pink-400 transition-colors">
                <Lock size={18} />
              </div>
              <input
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-2xl focus:ring-4 focus:ring-pink-500/10 dark:focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500"
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Firstname */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-600 dark:text-zinc-300 ml-1">
              ชื่อจริง
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-zinc-500 group-focus-within:text-pink-500 dark:group-focus-within:text-pink-400 transition-colors">
                <CreditCard size={18} />
              </div>
              <input
                name="first_name"
                type="text"
                value={formData.first_name}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-2xl focus:ring-4 focus:ring-pink-500/10 dark:focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500"
                placeholder="ชื่อจริง"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Lastname */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-600 dark:text-zinc-300 ml-1">
              นามสกุล
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-zinc-500 group-focus-within:text-pink-500 dark:group-focus-within:text-pink-400 transition-colors">
                <CreditCard size={18} />
              </div>
              <input
                name="last_name"
                type="text"
                value={formData.last_name}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-2xl focus:ring-4 focus:ring-pink-500/10 dark:focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500"
                placeholder="นามสกุล"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Phone Number */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-600 dark:text-zinc-300 ml-1">
              เบอร์โทรศัพท์
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-zinc-500 group-focus-within:text-pink-500 dark:group-focus-within:text-pink-400 transition-colors">
                <Phone size={18} />
              </div>
              <input
                name="phonenumber"
                type="tel"
                pattern="[0-9]{9,10}"
                value={formData.phonenumber}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-2xl focus:ring-4 focus:ring-pink-500/10 dark:focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500"
                placeholder="08X-XXX-XXXX"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Birthday */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-600 dark:text-zinc-300 ml-1">
              วันเกิด
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-zinc-500 group-focus-within:text-pink-500 dark:group-focus-within:text-pink-400 transition-colors">
                <Calendar size={18} />
              </div>
              <input
                name="birthday"
                type="date"
                value={formData.birthday}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-2xl focus:ring-4 focus:ring-pink-500/10 dark:focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all text-gray-500 dark:text-zinc-400 dark:[color-scheme:dark]"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Email - Full Width */}
          <div className="md:col-span-2 space-y-1">
            <label className="text-sm font-semibold text-gray-600 dark:text-zinc-300 ml-1">
              อีเมล
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-zinc-500 group-focus-within:text-pink-500 dark:group-focus-within:text-pink-400 transition-colors">
                <Mail size={18} />
              </div>
              <input
                name="email_address"
                type="email"
                value={formData.email_address}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-2xl focus:ring-4 focus:ring-pink-500/10 dark:focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500"
                placeholder="example@mail.com"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="md:col-span-2 pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-4 bg-gradient-to-r from-pink-600 to-rose-500 dark:from-pink-500 dark:to-rose-500 text-white rounded-2xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 group cursor-pointer 
                ${isLoading ? "opacity-70 cursor-not-allowed" : "shadow-pink-200 dark:shadow-pink-950/50 hover:shadow-pink-300 dark:hover:shadow-pink-900/50 hover:translate-y-[-2px] active:translate-y-[0px]"}`}
            >
              <UserPlus size={20} />
              <span>{isLoading ? "กำลังประมวลผล..." : "ลงทะเบียนใช้งาน"}</span>
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-gray-500 dark:text-zinc-400 text-sm">
            มีบัญชีอยู่แล้ว?{" "}
            <a
              href="/login"
              className="text-pink-600 dark:text-pink-400 font-bold hover:underline"
            >
              เข้าสู่ระบบ
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

export default Register_component;
