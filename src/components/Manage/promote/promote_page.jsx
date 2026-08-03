import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import { sendInviteEmail } from "../../../function/event";

function Promote_page() {
  const navigate = useNavigate();
  const location = useLocation();

  // รับข้อมูลโครงการที่ส่งมาทาง state (จากหน้า list)
  const event = location.state?.event || null;

  const [emails, setEmails] = useState([]);
  const [inputEmail, setInputEmail] = useState("");
  const [sending, setSending] = useState(false);

  // ✅ เพิ่มใหม่: เนื้อหาสำคัญ และ ลิงก์เอกสารโครงการ
  const [customMessage, setCustomMessage] = useState("");
  const [documentLink, setDocumentLink] = useState("");

  const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleAddEmail = () => {
    const value = inputEmail.trim();
    if (!value) return;

    if (!isValidEmail(value)) {
      Swal.fire({
        icon: "warning",
        title: "อีเมลไม่ถูกต้อง",
        text: "กรุณากรอกอีเมลให้ถูกรูปแบบ",
        confirmButtonColor: "#2C2D6D",
      });
      return;
    }
    if (emails.includes(value)) {
      Swal.fire({
        icon: "info",
        title: "อีเมลซ้ำ",
        text: "อีเมลนี้ถูกเพิ่มไว้แล้ว",
        confirmButtonColor: "#2C2D6D",
      });
      return;
    }

    setEmails((prev) => [...prev, value]);
    setInputEmail("");
  };

  const handleRemoveEmail = (target) => {
    setEmails((prev) => prev.filter((e) => e !== target));
  };

  const handleKeyDown = (e) => {
    // กด Enter หรือ , เพื่อเพิ่มอีเมล
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddEmail();
    }
  };

  const handleSend = async () => {
    if (emails.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "ยังไม่มีอีเมล",
        text: "กรุณาเพิ่มอีเมลอย่างน้อย 1 รายการ",
        confirmButtonColor: "#2C2D6D",
      });
      return;
    }

    try {
      setSending(true);

      // รวมเนื้อหาสำคัญ + ลิงก์เอกสาร เข้าไปกับข้อมูลโครงการที่ส่งไป backend
      const payloadEvent = {
        ...event,
        custom_message: customMessage.trim(),
        document_link: documentLink.trim(),
      };

      await sendInviteEmail(payloadEvent, emails);

      Swal.fire({
        icon: "success",
        title: "ส่งสำเร็จ",
        text: `ส่งโปรโมทไปยัง ${emails.length} อีเมลแล้ว`,
        confirmButtonColor: "#2C2D6D",
      });
      setEmails([]);
      setCustomMessage("");
      setDocumentLink("");
    } catch (error) {
      console.error("Failed to send promote:", error);
      Swal.fire({
        icon: "error",
        title: "ส่งไม่สำเร็จ",
        text: "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง",
        confirmButtonColor: "#2C2D6D",
      });
    } finally {
      setSending(false);
    }
  };

  const formatFee = (fee) => {
    const value = Number(fee);
    if (!value || value <= 0) return "ฟรี";
    return `${value.toLocaleString("th-TH")} บาท`;
  };

  return (
    <section className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 py-10 px-4 sm:px-6 lg:px-8 font-noto transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        {/* Back + Header */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-zinc-400 hover:text-[#2C2D6D] dark:hover:text-amber-500 transition-colors mb-6"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 19.5 8.25 12l7.5-7.5"
            />
          </svg>
          กลับ
        </button>

        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-[#2C2D6D] dark:text-zinc-100 tracking-tight">
            ส่งโปรโมท
            <span className="text-[#AA832D] dark:text-amber-500"> โครงการ</span>
          </h1>
          <div className="h-1.5 w-20 bg-[#DFAE25] mt-2 rounded-full"></div>
          <p className="text-gray-500 dark:text-zinc-400 mt-3 font-medium">
            ส่งข้อมูลประชาสัมพันธ์โครงการไปยังอีเมลที่ต้องการ
          </p>
        </div>

        {/* ===== ส่วนที่ 1: ข้อมูลโครงการ ===== */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden mb-6">
          <div className="flex items-center gap-2 px-6 pt-5 pb-3 border-b border-gray-100 dark:border-zinc-800">
            <span className="w-1.5 h-5 bg-[#DFAE25] rounded-full"></span>
            <h2 className="text-lg font-bold text-[#2C2D6D] dark:text-zinc-100">
              ข้อมูลโครงการ
            </h2>
          </div>

          {event ? (
            <div className="p-6 flex flex-col sm:flex-row gap-5">
              {/* Cover */}
              <div className="relative w-full sm:w-48 h-40 sm:h-32 shrink-0 rounded-2xl overflow-hidden bg-gradient-to-br from-[#2C2D6D] to-[#1a1b4b]">
                <img
                  src={event.image_url || event.event_link}
                  alt={event.event_name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>

              {/* Detail */}
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-[#2C2D6D] dark:text-zinc-100 leading-snug">
                  {event.event_name}
                </h3>
                <p className="text-sm text-gray-400 dark:text-zinc-500 mt-1">
                  {event.organizer_name}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 mt-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-zinc-400">
                    <svg
                      className="w-4 h-4 shrink-0 text-[#AA832D]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"
                      />
                    </svg>
                    <span>{event.event_date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-zinc-400">
                    <svg
                      className="w-4 h-4 shrink-0 text-rose-500"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                      />
                    </svg>
                    <span>ปิดรับ: {event.event_limit_regis}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-zinc-400">
                    <svg
                      className="w-4 h-4 shrink-0 text-emerald-600"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                      />
                    </svg>
                    <span className="font-semibold">
                      {formatFee(event.event_fee)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-zinc-400">
                    <svg
                      className="w-4 h-4 shrink-0 text-[#2C2D6D] dark:text-zinc-400"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.25 13.5h3.86a2.25 2.25 0 0 1 2.012 1.244l.256.512a2.25 2.25 0 0 0 2.013 1.244h3.218a2.25 2.25 0 0 0 2.013-1.244l.256-.512a2.25 2.25 0 0 1 2.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 0 0-2.15-1.588H6.911a2.25 2.25 0 0 0-2.15 1.588L2.35 13.177a2.25 2.25 0 0 0-.1.661Z"
                      />
                    </svg>
                    <span>
                      {event.event_onlinemeet || event.meeting_type || "-"}
                    </span>
                  </div>

                  {/* วิทยากร (แสดงเฉพาะเมื่อมีข้อมูล) */}
                  {event.event_lecturer && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-zinc-400">
                      <svg
                        className="w-4 h-4 shrink-0 text-[#2C2D6D] dark:text-amber-500"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"
                        />
                      </svg>
                      <span>วิทยากร: {event.event_lecturer}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-gray-400 dark:text-zinc-500">
              ไม่พบข้อมูลโครงการ — กรุณาเลือกโครงการจากหน้ารายการอีกครั้ง
            </div>
          )}
        </div>

        {/* ===== ส่วนที่ 2: เนื้อหาสำคัญ + ลิงก์เอกสาร ===== */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden mb-6">
          <div className="flex items-center gap-2 px-6 pt-5 pb-3 border-b border-gray-100 dark:border-zinc-800">
            <span className="w-1.5 h-5 bg-[#DFAE25] rounded-full"></span>
            <h2 className="text-lg font-bold text-[#2C2D6D] dark:text-zinc-100">
              เนื้อหาสำคัญ / เอกสารแนบ
            </h2>
          </div>

          <div className="p-6 space-y-5">
            {/* เนื้อหาสำคัญ */}
            <div>
              <label className="block text-sm font-bold text-[#2C2D6D] dark:text-zinc-300 mb-2">
                เนื้อหาสำคัญ
              </label>
              <textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                rows="4"
                placeholder="ระบุข้อความ/รายละเอียดสำคัญที่ต้องการแนบไปกับอีเมลเชิญ เช่น เงื่อนไขการสมัคร สิทธิพิเศษ หรือหมายเหตุเพิ่มเติม..."
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#2C2D6D] dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#DFAE25] transition resize-none"
              />
            </div>

            {/* ลิงก์เอกสารโครงการ */}
            <div>
              <label className="block text-sm font-bold text-[#2C2D6D] dark:text-zinc-300 mb-2">
                ลิงก์เอกสารโครงการ
              </label>
              <div className="relative">
                <svg
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244"
                  />
                </svg>
                <input
                  type="url"
                  value={documentLink}
                  onChange={(e) => setDocumentLink(e.target.value)}
                  placeholder="https://example.com/document.pdf"
                  className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#2C2D6D] dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#DFAE25] transition"
                />
              </div>
              <p className="mt-1.5 text-xs text-gray-400 dark:text-zinc-500 italic">
                * วางลิงก์ Google Drive, PDF หรือเอกสารรายละเอียดโครงการ (ถ้ามี)
              </p>
            </div>
          </div>
        </div>

        {/* ===== ส่วนที่ 3: เพิ่มอีเมล ===== */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden mb-6">
          <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-gray-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-5 bg-[#DFAE25] rounded-full"></span>
              <h2 className="text-lg font-bold text-[#2C2D6D] dark:text-zinc-100">
                รายชื่ออีเมลผู้รับ
              </h2>
            </div>
            <span className="text-sm font-bold text-[#2C2D6D] dark:text-amber-500 bg-[#2C2D6D]/5 dark:bg-zinc-800 px-3 py-1 rounded-full">
              {emails.length} อีเมล
            </span>
          </div>

          <div className="p-6">
            {/* ช่องใหญ่แสดงรายการอีเมล */}
            <div className="min-h-[180px] max-h-[320px] overflow-y-auto rounded-2xl border-2 border-dashed border-gray-200 dark:border-zinc-700 bg-[#F8FAFC] dark:bg-zinc-950/50 p-4">
              {emails.length === 0 ? (
                <div className="h-[148px] flex flex-col items-center justify-center text-center text-gray-400 dark:text-zinc-600">
                  <svg
                    className="w-10 h-10 mb-2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"
                    />
                  </svg>
                  <p className="text-sm font-medium">ยังไม่มีอีเมล</p>
                  <p className="text-xs mt-0.5">เพิ่มอีเมลได้ที่ช่องด้านล่าง</p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {emails.map((email) => (
                    <span
                      key={email}
                      className="inline-flex items-center gap-2 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-[#2C2D6D] dark:text-zinc-200 text-sm font-medium pl-3 pr-2 py-1.5 rounded-full shadow-sm"
                    >
                      {email}
                      <button
                        onClick={() => handleRemoveEmail(email)}
                        className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-rose-100 dark:hover:bg-rose-500/20 text-gray-400 hover:text-rose-500 transition-colors"
                        aria-label="ลบอีเมล"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18 18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* ช่องเล็กด้านล่างสำหรับกรอกอีเมล */}
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <div className="relative flex-1">
                <svg
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"
                  />
                </svg>
                <input
                  type="email"
                  value={inputEmail}
                  onChange={(e) => setInputEmail(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="กรอกอีเมล แล้วกด Enter หรือปุ่มเพิ่ม"
                  className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#2C2D6D] dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#DFAE25] transition"
                />
              </div>
              <button
                onClick={handleAddEmail}
                className="flex items-center justify-center gap-2 bg-[#AA832D] hover:bg-[#8f6d24] dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-900 font-bold px-6 py-3 rounded-2xl transition-colors active:scale-[0.98] whitespace-nowrap"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4.5v15m7.5-7.5h-15"
                  />
                </svg>
                เพิ่มอีเมล
              </button>
            </div>
          </div>
        </div>

        {/* ===== ส่วนที่ 4: ปุ่มส่ง ===== */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl font-bold text-gray-600 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-700 transition-colors"
          >
            ยกเลิก
          </button>
          <button
            onClick={handleSend}
            disabled={sending || emails.length === 0}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#2C2D6D] hover:bg-[#1f2050] dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-900 font-bold px-8 py-3.5 rounded-2xl transition-colors active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sending ? (
              <>
                <svg
                  className="w-5 h-5 animate-spin"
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
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                กำลังส่ง...
              </>
            ) : (
              <>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"
                  />
                </svg>
                ส่งโปรโมท ({emails.length})
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

export default Promote_page;
