import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom"; // แก้กลับมาใช้ตัวนี้ตัวเดียว
import {
  Phone,
  Calendar,
  Edit3,
  Camera,
  ShieldCheck,
  ClipboardList,
  X,
  FileText,
  KeyRound, // เพิ่มไอคอนสำหรับ Change Password
} from "lucide-react";
import { sendOTP } from "../../function/user";

function ProfileComponent() {
  const { user, enroll } = useAuth();
  const navigate = useNavigate();
  const [loaded, setLoaded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (user) setTimeout(() => setLoaded(true), 50);
  }, [user]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-60 gap-3 text-gray-400">
        <div className="w-10 h-10 border-4 border-gray-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-base">Loading profile…</p>
      </div>
    );
  }

  const fullName =
    `${user.prefix ?? ""} ${user.first_name} ${user.last_name}`.trim();
  const initials =
    `${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`.toUpperCase();
  const age = user.birthday
    ? Math.floor(
        (Date.now() - new Date(user.birthday).getTime()) /
          (1000 * 60 * 60 * 24 * 365.25),
      )
    : null;

  const birthday = user.birthday
    ? new Date(user.birthday).toLocaleDateString("th-TH", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Not set";

  // เพิ่ม async ไว้ด้านหน้าฟังก์ชันเพื่อให้สามารถใช้ await ภายในฟังก์ชันได้
  const handleChangePassword = async () => {
    try {
      const targetEmail = user.email;
      const response = await sendOTP(targetEmail);
      console.log("OTP sent successfully:", response);
      if (response && response.otp) {
        navigate("/Changepassword", {
          state: { email: response.email, otp: response.otp },
        });
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      alert(
        error.message ||
          "เกิดข้อผิดพลาดในการส่งรหัส OTP. กรุณาลองใหม่อีกครั้ง.",
      );
    }
  };

  return (
    <div
      className={`min-h-screen bg-gray-50 dark:bg-black/90 py-10 px-4 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
    >
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-white/5 rounded-[1.5rem] border border-gray-100 dark:border-white/10 overflow-hidden shadow-md backdrop-blur-md">
          {/* Cover */}
          <div className="h-36 bg-gradient-to-br from-indigo-500 via-purple-500 to-rose-500 dark:from-indigo-900/80 dark:via-purple-900/80 dark:to-rose-900/80" />

          <div className="px-6 pb-8">
            {/* Avatar & Action Button Row */}
            <div className="flex justify-between items-end flex-wrap gap-4 -mt-14 mb-4">
              <div className="relative">
                {user.imageURL ? (
                  <img
                    src={user.imageURL}
                    alt={fullName}
                    className="w-28 h-28 rounded-[1.5rem] border-[5px] border-white dark:border-black/90 object-cover shadow-lg"
                  />
                ) : (
                  <div className="w-28 h-28 rounded-[1.5rem] border-[5px] border-white dark:border-black/90 bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-700 dark:text-indigo-300 text-3xl font-semibold shadow-lg">
                    {initials}
                  </div>
                )}
                <button className="absolute bottom-1 right-1 w-8 h-8 bg-indigo-600 rounded-xl border-[3px] border-white dark:border-black/90 flex items-center justify-center hover:bg-indigo-700 transition-colors shadow-sm">
                  <Camera size={14} className="text-white" />
                </button>
              </div>

              {/* ปุ่มควบคุมหลักด้านขวา (ขยายขนาดเป็น py-3 และ text-base) */}
              <div className="flex gap-2.5 pb-1 flex-wrap w-full sm:w-auto">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 text-gray-800 dark:text-white rounded-xl hover:bg-gray-50 dark:hover:bg-white/20 transition text-sm font-semibold shadow-sm"
                >
                  <ClipboardList size={17} className="text-indigo-500" />
                  Enroll History
                </button>

                <button
                  onClick={handleChangePassword}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100/70 dark:hover:bg-red-500/20 transition text-sm font-semibold shadow-sm"
                >
                  <KeyRound size={17} />
                  Change Password
                </button>
              </div>
            </div>

            {/* Name & Badges */}
            <div className="mt-4">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {fullName}
              </h1>
              <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold uppercase tracking-widest rounded-full border border-indigo-100 dark:border-indigo-500/30">
                  {user.role}
                </span>
                <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold uppercase tracking-widest rounded-full border border-emerald-100 dark:border-emerald-500/30">
                  Active Member
                </span>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gray-100 dark:bg-white/10 my-6" />

            {/* Info Grid (ปรับขนาด Layout ให้ใหญ่ขึ้นเสพง่ายขึ้น) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoItem
                icon={<Phone size={18} className="text-emerald-500" />}
                label="Phone Number"
                value={user.phonenumber || "Not set"}
              />
              <InfoItem
                icon={<Calendar size={18} className="text-purple-500" />}
                label="Birthday"
                value={birthday}
                sub={age ? `${age} years old` : null}
              />
              <div className="md:col-span-2">
                <InfoItem
                  icon={<ShieldCheck size={18} className="text-amber-500" />}
                  label="Contact Email (Subscription)"
                  value={user.email_address || user.email}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- Popup ประวัติการลงทะเบียน --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-zinc-950 w-full max-w-7xl rounded-2xl border border-gray-200 dark:border-white/10 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-white/10 bg-white dark:bg-zinc-950">
              <div className="flex items-center gap-3">
                <ClipboardList
                  className="text-indigo-600 dark:text-indigo-400"
                  size={26}
                />
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-wide">
                    ประวัติการลงทะเบียนโครงการ
                  </h2>
                  <p className="text-sm text-gray-400 mt-0.5">
                    รายการลงทะเบียนทั้งหมดของคุณในระบบ
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 custom-scrollbar bg-gray-50/50 dark:bg-zinc-900/30">
              {enroll && enroll.length > 0 ? (
                enroll.map((item, index) => {
                  const formattedDate = item.enrollmentAT
                    ? new Date(item.enrollmentAT).toLocaleDateString("th-TH", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }) + " น."
                    : "ไม่ระบุวันที่";

                  return (
                    <div
                      key={item.id || index}
                      className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-100 dark:border-white/10 shadow-sm overflow-hidden hover:border-indigo-100 dark:hover:border-indigo-500/20 transition-all duration-200"
                    >
                      <div className="px-5 py-4 bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/5 flex flex-wrap justify-between items-center gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1 rounded">
                            #{item.enrollment_id}
                          </span>
                          <span className="text-base text-gray-500 dark:text-gray-400 font-medium">
                            ลงทะเบียนเมื่อ: {formattedDate}
                          </span>
                        </div>

                        <div>
                          {item.payment_status === "pending" ? (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-base font-bold bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200/50 dark:border-amber-500/20">
                              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                              รอดำเนินการ
                            </span>
                          ) : item.payment_status === "success" ? (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-base font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-500/20">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                              สำเร็จแล้ว
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-base font-bold bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200/50 dark:border-rose-500/20">
                              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                              {item.payment_status}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5 text-base">
                        <div className="space-y-4">
                          <div>
                            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                              ชื่อผู้สมัครเข้าร่วม
                            </span>
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                              {item.prefix || ""} {item.fullname}
                            </span>
                          </div>
                          <div>
                            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                              รหัสกิจกรรมโครงการ
                            </span>
                            <span className="text-sm font-mono font-semibold text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-white/5 px-2.5 py-1 rounded border border-gray-100 dark:border-white/5">
                              {item.event_id}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                              เบอร์โทรศัพท์ / Line ID
                            </span>
                            <span className="text-base font-semibold text-gray-800 dark:text-gray-200">
                              {item.phone}{" "}
                              {item.line_id && (
                                <span className="text-gray-400 text-sm font-normal">
                                  ({item.line_id})
                                </span>
                              )}
                            </span>
                          </div>
                          <div>
                            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                              เลขที่ใบอนุญาตวิชาชีพ
                            </span>
                            <span className="text-base font-semibold text-gray-800 dark:text-gray-200">
                              {item.professional_license || "-"}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-4 sm:col-span-2 lg:col-span-1">
                          <div>
                            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                              ที่อยู่ออกใบเสร็จ
                            </span>
                            <span className="text-base font-medium text-gray-800 dark:text-gray-200 block break-words leading-relaxed">
                              {item.billing_info || "-"}
                            </span>
                          </div>
                          <div>
                            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1">
                              หลักฐานการชำระเงิน
                            </span>
                            {item.slip_url ? (
                              <a
                                href={item.slip_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 hover:underline text-base font-bold"
                              >
                                <FileText size={16} />
                                คลิกเพื่อดูสลิปโอนเงิน
                              </a>
                            ) : (
                              <span className="text-base text-gray-400 italic">
                                ไม่มีไฟล์แนบ
                              </span>
                            )}
                          </div>
                        </div>

                        {(item.remark || item.additional_comments) && (
                          <div className="sm:col-span-2 lg:col-span-3 mt-1 p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5 text-gray-700 dark:text-gray-300">
                            <span className="font-bold block text-xs uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1.5">
                              หมายเหตุ / ข้อมูลเพิ่มเติม:
                            </span>
                            <p className="text-base leading-relaxed">
                              {item.remark || item.additional_comments}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 dark:text-zinc-500 gap-3">
                  <ClipboardList
                    size={56}
                    strokeWidth={1.5}
                    className="text-gray-300 dark:text-zinc-700"
                  />
                  <p className="text-lg font-semibold">
                    ไม่พบประวัติการลงทะเบียนในระบบ
                  </p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-gray-50 dark:bg-black/20 border-t border-gray-100 dark:border-white/10 flex justify-end">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-3 bg-gray-200 dark:bg-white/10 text-gray-800 dark:text-white rounded-xl hover:bg-gray-300 dark:hover:bg-white/20 transition text-base font-bold shadow-sm"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoItem({ icon, label, value, sub }) {
  return (
    <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-gray-50/70 dark:bg-white/5 border border-transparent hover:border-gray-200 dark:hover:border-white/10 hover:bg-white dark:hover:bg-white/10 transition-all duration-200 group">
      <div className="mt-0.5 p-2.5 bg-white dark:bg-black/20 rounded-xl border border-gray-100 dark:border-white/10 shrink-0 group-hover:scale-105 transition-transform">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 dark:text-slate-500 mb-1">
          {label}
        </p>
        <p className="text-base font-semibold text-gray-800 dark:text-slate-200 truncate">
          {value}
        </p>
        {sub && (
          <p className="text-sm text-gray-400 dark:text-slate-500 mt-0.5">
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

export default ProfileComponent;
