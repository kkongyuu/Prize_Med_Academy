import React, { useState, useEffect, useRef } from "react";
// แก้ไขให้นำเข้าฟังก์ชัน changePassword (หรือตามชื่อจริงในไฟล์ backend ของคุณ)
import { sendOTP, changePassword } from "../../function/user";
import { useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

function ChangePassword() {
  const navigate = useNavigate();
  const location = useLocation();

  // ดึงข้อมูลอีเมลและรหัส OTP ที่ถูกส่งพ่วงมาจากหน้า Profile
  const incomingEmail = location.state?.email || "";
  const [currentOtp, setCurrentOtp] = useState(location.state?.otp || "");

  // ตั้งค่าเริ่มต้นที่ Step 2 ทันที (ข้ามหน้ากรอกอีเมล)
  const [step, setStep] = useState(2);

  // จัดการระบบกรอกรหัส OTP 6 ช่องแยกกัน
  const [otpArr, setOtpArr] = useState(new Array(6).fill(""));

  // เพิ่มฟิลด์รหัสผ่านเดิม และรหัสผ่านใหม่
  const [oldPassword, setOldPassword] = useState(""); // <--- เพิ่มตรงนี้
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // สเตตควบคุมการมองเห็นรหัสผ่าน (Eye / EyeOff)
  const [showOldPassword, setShowOldPassword] = useState(false); // <--- เพิ่มตรงนี้
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ควบคุมสถานะการกดส่งข้อมูลป้องกันการกดเบิ้ล
  const [isLoading, setIsLoading] = useState(false);

  // ใช้จับตำแหน่งการ Auto Focus ของช่อง OTP
  const inputRefs = useRef([]);

  // ตรวจสอบความปลอดภัย: หากผู้ใช้เปิดหน้าเข้ามาลอยๆ โดยไม่มีอีเมลส่งมาด้วย ให้ดีดกลับ
  useEffect(() => {
    if (!incomingEmail) {
      alert(
        "ไม่พบข้อมูลอีเมลสำหรับทำรายการ กรุณาเริ่มใหม่อีกครั้งจากหน้าโปรไฟล์",
      );
      navigate(-1);
    }
  }, [incomingEmail, navigate]);

  // จัดการการพิมพ์ในแต่ละช่อง OTP
  const handleOtpChange = (element, index) => {
    const value = element.value.replace(/[^0-9]/g, "");
    if (!value) {
      const newOtp = [...otpArr];
      newOtp[index] = "";
      setOtpArr(newOtp);
      return;
    }

    const newOtp = [...otpArr];
    newOtp[index] = value[value.length - 1];
    setOtpArr(newOtp);

    if (index < 5 && value) {
      inputRefs.current[index + 1].focus();
    }
  };

  // จัดการปุ่มกดจำพวก Backspace บนช่อง OTP
  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otpArr[index] && index > 0) {
      const newOtp = [...otpArr];
      newOtp[index - 1] = "";
      setOtpArr(newOtp);
      inputRefs.current[index - 1].focus();
    }
  };

  // จัดการเมื่อมีการกด Paste (วาง) รหัส 6 หลัก
  const handleOtpPaste = (e) => {
    const pastedData = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pastedData)) {
      const newOtp = pastedData.split("");
      setOtpArr(newOtp);
      inputRefs.current[5].focus();
    }
    e.preventDefault();
  };

  // ฟังก์ชันขอส่งรหัส OTP ใหม่อีกครั้ง (Resend OTP)
  const funcSendOTP = async () => {
    setIsLoading(true);
    try {
      const response = await sendOTP(incomingEmail);
      console.log("OTP sent successfully:", response);
      alert(response.message || "ส่งรหัส OTP สำเร็จ!");

      if (response && response.otp) {
        setCurrentOtp(response.otp); // อัปเดตรหัส OTP ชุดใหม่เก็บไว้ตรวจสอบ
        setOtpArr(new Array(6).fill("")); // ล้างช่องรหัสเก่าที่หน้าจอ
        inputRefs.current[0]?.focus(); // วนโฟกัสกลับมาช่องแรก
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      alert(
        error.message ||
          "เกิดข้อผิดพลาดในการส่งรหัส OTP. กรุณาลองใหม่อีกครั้ง.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ฟังก์ชันตรวจสอบรหัส OTP บนหน้าบ้าน
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const fullOtp = otpArr.join("");
    if (fullOtp.length !== 6) return alert("กรุณากรอก OTP ให้ครบ 6 หลัก");

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 600));

    // ตรวจสอบกับรหัสล่าสุดที่ได้รับมาจาก Backend
    if (fullOtp !== currentOtp.toString()) {
      setIsLoading(false);
      return alert("รหัส OTP ไม่ถูกต้อง กรุณาตรวจสอบใหม่อีกครั้ง");
    }

    setStep(3); // ยืนยันผ่าน ไปยังขั้นตอนเปลี่ยนรหัส
    setIsLoading(false);
  };

  // ฟังก์ชันยิง API อัปเดตรหัสผ่านใหม่
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!oldPassword || !newPassword || !confirmPassword) {
      return alert("กรุณากรอกข้อมูลให้ครบถ้วน");
    }
    if (newPassword !== confirmPassword) {
      return alert("รหัสผ่านใหม่ไม่ตรงกัน");
    }

    setIsLoading(true);
    try {
      // ส่งข้อมูล email, oldPassword, และ newPassword ไปยัง Backend
      await changePassword(incomingEmail, oldPassword, newPassword);
      alert("เปลี่ยนรหัสผ่านสำเร็จ!");
      navigate(-1); // พากลับไปยังหน้า Profile ตัวเดิม
    } catch (error) {
      console.error("Error in handleResetPassword:", error);
      alert(
        error.message ||
          "เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน กรุณาลองใหม่อีกครั้ง",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const renderLoadingSpinner = () => (
    <svg
      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-black px-4 py-12 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="w-full max-w-md space-y-6 rounded-2xl bg-white dark:bg-zinc-900 p-8 shadow-lg border border-slate-100 dark:border-zinc-800">
        <div className="text-center">
          <div className="text-xs font-bold tracking-widest text-amber-600 dark:text-amber-500 uppercase mb-1">
            Prize Med Academy
          </div>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-gray-100">
            {step === 2 && "ยืนยันรหัส OTP"}
            {step === 3 && "ตั้งรหัสผ่านใหม่"}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-gray-400">
            {step === 2 &&
              `เราได้ส่งรหัส OTP ไปยัง ${incomingEmail} เรียบร้อยแล้ว`}
            {step === 3 &&
              "กรุณากรอกรหัสผ่านเดิมและรหัสผ่านใหม่ที่ต้องการใช้งาน"}
          </p>
        </div>

        <hr className="border-slate-100 dark:border-zinc-800" />

        {/* --- STEP 2: กรอกรหัส OTP --- */}
        {step === 2 && (
          <form className="space-y-5" onSubmit={handleVerifyOtp}>
            <div className="flex items-center justify-start text-sm">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => navigate(-1)}
                className="font-medium text-amber-600 dark:text-amber-500 hover:text-amber-700 dark:hover:text-amber-400 flex items-center gap-1 disabled:opacity-50 transition-colors"
              >
                ← ยกเลิกและกลับไปหน้าโปรไฟล์
              </button>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-700 dark:text-gray-300 block text-center">
                กรอกรหัสยืนยัน 6 หลัก
              </label>

              <div
                className="flex justify-center gap-2"
                onPaste={!isLoading ? handleOtpPaste : undefined}
              >
                {otpArr.map((data, index) => (
                  <input
                    key={index}
                    type="text"
                    maxLength={1}
                    disabled={isLoading}
                    ref={(el) => (inputRefs.current[index] = el)}
                    value={data}
                    onChange={(e) => handleOtpChange(e.target, index)}
                    onKeyDown={(e) => handleOtpKeyDown(e, index)}
                    className="w-12 h-12 text-center text-xl font-bold rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-gray-100 focus:border-amber-500 dark:focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:focus:ring-amber-500/20 transition-all disabled:opacity-50"
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end text-sm">
              <button
                type="button"
                disabled={isLoading}
                onClick={funcSendOTP}
                className="font-medium text-amber-600 dark:text-amber-500 hover:text-amber-700 dark:hover:text-amber-400 disabled:opacity-50 transition-colors"
              >
                ขอส่งรหัสอีกครั้ง
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center rounded-xl bg-slate-900 dark:bg-amber-600 hover:bg-slate-800 dark:hover:bg-amber-500 px-4 py-3 text-sm font-semibold text-white shadow-md focus:outline-none transition-colors disabled:bg-slate-400 dark:disabled:bg-zinc-700 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  {renderLoadingSpinner()}
                  กำลังตรวจสอบความถูกต้อง...
                </>
              ) : (
                "ตรวจสอบรหัส OTP"
              )}
            </button>
          </form>
        )}

        {/* --- STEP 3: หน้าตั้งรหัสผ่านใหม่ --- */}
        {step === 3 && (
          <form className="space-y-4" onSubmit={handleResetPassword}>
            {/* ช่องกรอกรหัสผ่านเดิม (เพิ่มใหม่) */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                รหัสผ่านเดิม
              </label>
              <div className="relative flex items-center">
                <input
                  type={showOldPassword ? "text" : "password"}
                  required
                  disabled={isLoading}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-4 pr-11 py-3 text-slate-900 dark:text-gray-100 focus:border-slate-900 dark:focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-amber-500 disabled:opacity-50 transition-all"
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                  className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none transition-colors"
                >
                  {showOldPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* ช่องกรอกรหัสผ่านใหม่ */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                รหัสผ่านใหม่ของระบบ
              </label>
              <div className="relative flex items-center">
                <input
                  type={showNewPassword ? "text" : "password"}
                  required
                  minLength={6}
                  disabled={isLoading}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-4 pr-11 py-3 text-slate-900 dark:text-gray-100 focus:border-slate-900 dark:focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-amber-500 disabled:opacity-50 transition-all"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none transition-colors"
                >
                  {showNewPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* ช่องกรอกยืนยันรหัสผ่าน */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                ยืนยันรหัสผ่านใหม่อีกครั้ง
              </label>
              <div className="relative flex items-center">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  disabled={isLoading}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 pl-4 pr-11 py-3 text-slate-900 dark:text-gray-100 focus:border-slate-900 dark:focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-amber-500 disabled:opacity-50 transition-all"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center rounded-xl bg-amber-600 hover:bg-amber-500 px-4 py-3 text-sm font-semibold text-white shadow-md focus:outline-none mt-2 transition-colors disabled:bg-slate-400 dark:disabled:bg-zinc-700 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  {renderLoadingSpinner()}
                  กำลังบันทึกรหัสผ่านใหม่...
                </>
              ) : (
                "บันทึกรหัสผ่านใหม่"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ChangePassword;
