import React, { useState, useEffect, useRef } from "react";
import { sendOTP, forgetPassword } from "../function/user"; // ฟังก์ชันเชื่อมต่อกับ Backend

function Forgetpass() {
  const [step, setStep] = useState(1);

  // ปรับให้ใช้ email สอดคล้องกันทั้ง Component และเข้ากับ Backend
  const [email, setEmail] = useState("");
  const [emailaddress, setEmailAddress] = useState("");

  // ปรับ state OTP ให้เก็บเป็น Array ขนาด 6 ช่อง เพื่อแยกจัดการทีละช่อง
  const [otpArr, setOtpArr] = useState(new Array(6).fill(""));
  const [otp, setOtp] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // เพิ่ม state loading สำหรับควบคุมการกดปุ่มซ้ำ
  const [isLoading, setIsLoading] = useState(false);

  // เก็บ References ของแต่ละช่องอินพุตไว้สั่ง auto-focus
  const inputRefs = useRef([]);

  // จัดการการพิมพ์ในแต่ละช่อง OTP
  const handleOtpChange = (element, index) => {
    const value = element.value.replace(/[^0-9]/g, ""); // รับเฉพาะตัวเลข
    if (!value) {
      // ถ้าลบข้อมูลในช่อง ให้ update ค่าว่าง
      const newOtp = [...otpArr];
      newOtp[index] = "";
      setOtpArr(newOtp);
      return;
    }

    const newOtp = [...otpArr];
    // หยิบตัวสุดท้ายที่พิมพ์ (เผื่อกรอกซ้ำในช่องเดิม)
    newOtp[index] = value[value.length - 1];
    setOtpArr(newOtp);

    // เลื่อนไปโฟกัสช่องถัดไปอัตโนมัติ ถ้ายังไม่ถึงช่องสุดท้าย
    if (index < 5 && value) {
      inputRefs.current[index + 1].focus();
    }
  };

  // จัดการปุ่มกดจำพวก Backspace หรือปุ่มลูกศร
  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otpArr[index] && index > 0) {
      // ถ้าช่องปัจจุบันว่าง แล้วกด Backspace ให้เด้งกลับไปลบและโฟกัสช่องก่อนหน้า
      const newOtp = [...otpArr];
      newOtp[index - 1] = "";
      setOtpArr(newOtp);
      inputRefs.current[index - 1].focus();
    }
  };

  // จัดการเมื่อผู้ใช้ทำการ Paste (วาง) รหัส OTP 6 หลักลงในช่อง
  const handleOtpPaste = (e) => {
    const pastedData = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pastedData)) {
      // ต้องเป็นตัวเลข 6 หลักเท่านั้น
      const newOtp = pastedData.split("");
      setOtpArr(newOtp);
      // โฟกัสไปที่ช่องสุดท้าย
      inputRefs.current[5].focus();
    }
    e.preventDefault();
  };

  // จุดที่ 1: เติม async ที่หน้า handleSendOtp
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email) return alert("กรุณากรอกข้อมูลให้ครบถ้วน");

    setIsLoading(true); // เปิด loading ล็อกปุ่มกด
    console.log("Sending OTP to:", email);

    try {
      const response = await funcSendOTP(email);
      // ตรวจสอบว่ามี response กลับมาจริงไหมก่อนเซ็ตสเตต
      if (response && response.otp) {
        setOtp(response.otp);
        setEmailAddress(response.email); // เก็บอีเมลที่ใช้ส่ง OTP ไว้ในสเตตแยกต่างหาก
        setStep(2);
      }
    } finally {
      setIsLoading(false); // ปิด loading ไม่ว่าจะทำงานสำเร็จหรือล้มเหลว
    }
  };

  // จุดที่ 2: สั่ง return response ออกมาจากฟังก์ชัน เพื่อให้ตัวรับดึงข้อมูลไปใช้ต่อได้
  const funcSendOTP = async (targetEmail) => {
    try {
      const response = await sendOTP(targetEmail);
      console.log("OTP sent successfully:", response);
      alert(response.message || "ส่งรหัส OTP สำเร็จ!");
      return response;
    } catch (error) {
      console.error("Error sending OTP:", error);
      alert(
        error.message ||
          "เกิดข้อผิดพลาดในการส่งรหัส OTP. กรุณาลองใหม่อีกครั้ง.",
      );
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const fullOtp = otpArr.join(""); // รวม Array 6 ช่องเป็น String ยาวตัวเดียว
    if (fullOtp.length !== 6) return alert("กรุณากรอก OTP ให้ครบ 6 หลัก");

    setIsLoading(true); // เปิด loading ล็อกปุ่มกด
    console.log("Verifying OTP:", fullOtp);

    // จำลองการตรวจสอบ
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (fullOtp !== otp) {
      setIsLoading(false);
      return alert(`รหัส OTP ไม่ถูกต้อง ${fullOtp} != ${otp}`);
    }

    setStep(3);
    setIsLoading(false); // ปิด loading
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    // ตรวจสอบความถูกต้องเบื้องต้นที่ฝั่งหน้าบ้านก่อน (Client-side validation)
    if (!newPassword || !confirmPassword) {
      return alert("กรุณากรอกข้อมูลให้ครบถ้วน");
    }
    if (newPassword !== confirmPassword) {
      return alert("รหัสผ่านไม่ตรงกัน");
    }

    setIsLoading(true); // เปิด loading ล็อกปุ่มกด
    console.log("Resetting password to:", newPassword);

    try {
      // เรียกฟังก์ชัน API โดยใส่ await เพื่อหยุดรอผลลัพธ์จากหลังบ้าน
      const response = await forgetPassword(emailaddress, newPassword);

      alert("เปลี่ยนรหัสผ่านสำเร็จ!");

      // รีเซ็ตค่ากลับสู่สเตตเริ่มต้นเมื่อสำเร็จเท่านั้น
      setStep(1);
      setEmail("");
      setOtpArr(new Array(6).fill(""));
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Error in handleResetPassword:", error);
      const errorMessage =
        error.message ||
        "เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน กรุณาลองใหม่อีกครั้ง";
      alert(errorMessage);
    } finally {
      setIsLoading(false); // ปิด loading ไม่ว่าจะทำงานสำเร็จหรือล้มเหลว
    }
  };

  // คอมโพเนนต์แสดงผลปุ่มโหลดไอคอนหมุน (Spinner) วางไว้ด้านในปุ่มกดเพื่อความเรียบร้อยสม่ำเสมอ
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
        {/* สัญลักษณ์หรือโลโก้ข้อความระดับสถาบัน */}
        <div className="text-center">
          <div className="text-xs font-bold tracking-widest text-amber-600 dark:text-amber-500 uppercase mb-1">
            Prize Med Academy
          </div>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-gray-100">
            {step === 1 && "ลืมรหัสผ่าน?"}
            {step === 2 && "ยืนยันรหัส OTP"}
            {step === 3 && "ตั้งรหัสผ่านใหม่"}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-gray-400">
            {step === 1 && "กรอกอีเมลของคุณเพื่อรับรหัส OTP สำหรับกู้คืนบัญชี"}
            {step === 2 && `เราได้ส่งรหัส OTP ไปยัง ${email} เรียบร้อยแล้ว`}
            {step === 3 && "กรุณากรอกรหัสผ่านใหม่ที่ต้องการใช้งานกับระบบสถาบัน"}
          </p>
        </div>

        <hr className="border-slate-100 dark:border-zinc-800" />

        {/* --- STEP 1: กรอก Email --- */}
        {step === 1 && (
          <form className="space-y-5" onSubmit={handleSendOtp}>
            <div className="flex items-center justify-start text-sm">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => console.log("ไปหน้า Login")}
                className="font-medium text-amber-600 dark:text-amber-500 hover:text-amber-700 dark:hover:text-amber-400 flex items-center gap-1 disabled:opacity-50 transition-colors"
              >
                ← กลับไปหน้าลงชื่อเข้าใช้
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                อีเมลผู้ใช้งาน
              </label>
              <input
                type="email"
                required
                disabled={isLoading}
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-3 text-slate-900 dark:text-gray-100 focus:border-slate-900 dark:focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-amber-500 disabled:opacity-50 transition-all"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center rounded-xl bg-slate-900 dark:bg-amber-600 hover:bg-slate-800 dark:hover:bg-amber-500 px-4 py-3 text-sm font-semibold text-white shadow-md focus:outline-none transition-colors disabled:bg-slate-400 dark:disabled:bg-zinc-700 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  {renderLoadingSpinner()}
                  กำลังขอรหัส OTP...
                </>
              ) : (
                "ส่งรหัส OTP"
              )}
            </button>
          </form>
        )}

        {/* --- STEP 2: กรอก OTP (แยก 6 ช่อง) --- */}
        {step === 2 && (
          <form className="space-y-5" onSubmit={handleVerifyOtp}>
            <div className="flex items-center justify-start text-sm">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => setStep(1)}
                className="font-medium text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200 flex items-center gap-1 disabled:opacity-50 transition-colors"
              >
                ← ย้อนกลับไปแก้ไขอีเมล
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
                onClick={async () => {
                  setIsLoading(true);
                  await funcSendOTP(email);
                  setIsLoading(false);
                }}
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

        {/* --- STEP 3: กรอกรหัสผ่านใหม่ --- */}
        {step === 3 && (
          <form className="space-y-4" onSubmit={handleResetPassword}>
            <div className="flex items-center justify-start text-sm">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => setStep(2)}
                className="font-medium text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200 flex items-center gap-1 disabled:opacity-50 transition-colors"
              >
                ← ย้อนกลับไปหน้ากรอก OTP
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                รหัสผ่านใหม่ของระบบ
              </label>
              <input
                type="password"
                required
                minLength={6}
                disabled={isLoading}
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-3 text-slate-900 dark:text-gray-100 focus:border-slate-900 dark:focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-amber-500 disabled:opacity-50 transition-all"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                ยืนยันรหัสผ่านใหม่อีกครั้ง
              </label>
              <input
                type="password"
                required
                disabled={isLoading}
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-3 text-slate-900 dark:text-gray-100 focus:border-slate-900 dark:focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-amber-500 disabled:opacity-50 transition-all"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center rounded-xl bg-amber-600 hover:bg-amber-500 dark:bg-amber-600 dark:hover:bg-amber-500 px-4 py-3 text-sm font-semibold text-white shadow-md focus:outline-none mt-2 transition-colors disabled:bg-slate-400 dark:disabled:bg-zinc-700 disabled:cursor-not-allowed"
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

export default Forgetpass;
