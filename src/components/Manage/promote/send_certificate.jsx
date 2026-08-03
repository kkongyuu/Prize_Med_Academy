import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import template from "../../../assets/template/template.png";
import SarabunRegular from "../../../assets/template/fonts/Sarabun-Regular.ttf";
import SarabunSemiBold from "../../../assets/template/fonts/Sarabun-SemiBold.ttf";
import SarabunBold from "../../../assets/template/fonts/Sarabun-Bold.ttf";
// สมมติฟังก์ชันยิง API สำหรับส่งใบ Certificate (ปรับ path/ชื่อฟังก์ชันตามจริงของคุณ)
// import { sendCertificate } from "../../../function/event";

// ===== รายการเทมเพลต Certificate =====
// ตอนนี้มีเทมเพลตเดียว (ใช้รูปจริงจาก assets) โครงสร้างเป็น array ไว้เผื่อเพิ่มเทมเพลตอื่นในอนาคต
const CERTIFICATE_TEMPLATES = [
  {
    id: "default",
    name: "เทมเพลตมาตรฐาน",
    image: template,
  },
];

// ฟอนต์ Sarabun สำหรับข้อความบนใบ Certificate โดยเฉพาะ (แยกจากฟอนต์หลักของเว็บ)
// weight 400 = Regular, 600 = SemiBold, 700 = Bold
const CERT_FONT_FACE = `
  @font-face {
    font-family: 'Sarabun-Cert';
    src: url(${SarabunRegular}) format('truetype');
    font-weight: 400;
    font-style: normal;
  }
  @font-face {
    font-family: 'Sarabun-Cert';
    src: url(${SarabunSemiBold}) format('truetype');
    font-weight: 600;
    font-style: normal;
  }
  @font-face {
    font-family: 'Sarabun-Cert';
    src: url(${SarabunBold}) format('truetype');
    font-weight: 700;
    font-style: normal;
  }
`;

function Send_Certificate() {
  const navigate = useNavigate();
  const location = useLocation();

  // รับข้อมูลโครงการที่ส่งมาทาง state (จากหน้า list)
  const event = location.state?.event || null;

  const [selectedTemplateId, setSelectedTemplateId] = useState(
    CERTIFICATE_TEMPLATES[0].id,
  );
  const selectedTemplate =
    CERTIFICATE_TEMPLATES.find((t) => t.id === selectedTemplateId) ||
    CERTIFICATE_TEMPLATES[0];

  const [emails, setEmails] = useState([]);
  const [inputEmail, setInputEmail] = useState("");
  const [sending, setSending] = useState(false);
  const addTemplateInputRef = useRef(null);

  // ===== ข้อมูลที่จะพิมพ์ลงบนใบ Certificate =====
  // อิงตามโครงสร้างที่ generateCertificatesForEvent ใช้ฝั่ง backend
  // eventTitle: `เรื่อง " ${event.event_name} "`
  // dateLine: event.event_date
  // codeLine: `รหัสกิจกรรม ${event.event_id} หน่วยคะแนนการศึกษาต่อเนื่องที่ได้รับ PTCEU ${ptceu}`
  const previewRecipient = "ชื่อ - นามสกุล ผู้เข้าร่วม";
  const eventTitle = `เรื่อง " ${event?.event_name || "ชื่อโครงการ"} "`;
  const dateLine = event?.event_date || "-";
  const ptceu = Number(event?.event_score ?? 0);
  const codeLine = `รหัสกิจกรรม ${event?.event_id || "-"} หน่วยคะแนนการศึกษาต่อเนื่องที่ได้รับ PTCEU ${ptceu}`;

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

  const handleAddTemplate = (file) => {
    // TODO: ต่อ logic จริงตรงนี้ เช่น
    // 1) อัปโหลดไฟล์ไป backend/R2
    // 2) ได้ URL กลับมา แล้ว push เข้า CERTIFICATE_TEMPLATES (ถ้าเป็น state)
    // 3) setSelectedTemplateId(newId) เพื่อเลือกอันใหม่ทันที
    console.log("ไฟล์เทมเพลตใหม่:", file);
  };

  const handleRemoveEmail = (target) => {
    setEmails((prev) => prev.filter((e) => e !== target));
  };

  const handleKeyDown = (e) => {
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
        text: "กรุณาเพิ่มอีเมลผู้รับอย่างน้อย 1 รายการ",
        confirmButtonColor: "#2C2D6D",
      });
      return;
    }

    try {
      setSending(true);

      const payload = {
        event_id: event?.event_id,
        template_id: selectedTemplateId,
        emails,
      };

      // await sendCertificate(payload);

      Swal.fire({
        icon: "success",
        title: "ส่งสำเร็จ",
        text: `ส่งใบ Certificate ไปยัง ${emails.length} อีเมลแล้ว`,
        confirmButtonColor: "#2C2D6D",
      });
      setEmails([]);
    } catch (error) {
      console.error("Failed to send certificate:", error);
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

  return (
    <section className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 py-10 px-4 sm:px-6 lg:px-8 font-noto transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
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
            ส่งใบ
            <span className="text-[#AA832D] dark:text-amber-500">
              {" "}
              Certificate
            </span>
          </h1>
          <div className="h-1.5 w-20 bg-[#DFAE25] mt-2 rounded-full"></div>
          <p className="text-gray-500 dark:text-zinc-400 mt-3 font-medium">
            {event?.event_name
              ? `เลือกเทมเพลตและส่งใบ Certificate ให้ผู้เข้าร่วมโครงการ "${event.event_name}"`
              : "เลือกเทมเพลตและส่งใบ Certificate ให้ผู้เข้าร่วมโครงการ"}
          </p>
        </div>

        {/* ===== ส่วนที่ 1: เลือกเทมเพลต + Preview (แยกกล่องกัน) ===== */}
        <div className="grid grid-cols-[minmax(180px,20%)_1fr] gap-4 sm:gap-6 mb-6 items-start">
          {/* กล่องที่ 1: เลือกเทมเพลต (แนวตั้ง เลื่อนขึ้นลงได้) */}
          <div className="p-4 flex flex-col gap-3 max-h-[560px] overflow-y-auto">
            {/* ★ การ์ดเพิ่มเทมเพลตใหม่ (ย้ายมาไว้บนสุด) */}
            <input
              ref={addTemplateInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleAddTemplate(file);
                e.target.value = ""; // เผื่อเลือกไฟล์เดิมซ้ำ
              }}
            />
            <button
              type="button"
              onClick={() => addTemplateInputRef.current?.click()}
              className="w-full flex flex-col items-center justify-center gap-2 p-2.5 rounded-2xl border-2 border-dashed border-gray-300 dark:border-zinc-700 text-center transition-all hover:border-[#2C2D6D] hover:bg-gray-50 dark:hover:border-amber-500 dark:hover:bg-zinc-800/50"
            >
              <div className="w-full aspect-[1.437/1] rounded-lg flex items-center justify-center bg-gray-50 dark:bg-zinc-800">
                <svg
                  className="w-8 h-8 text-gray-400 dark:text-zinc-500"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4.5v15m7.5-7.5h-15"
                  />
                </svg>
              </div>
              <p className="text-sm sm:text-base font-bold leading-tight text-gray-500 dark:text-zinc-400">
                เพิ่มเทมเพลตใหม่
              </p>
            </button>

            {/* รายการเทมเพลตที่มีอยู่ */}
            {CERTIFICATE_TEMPLATES.map((tpl) => {
              const isActive = tpl.id === selectedTemplateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`w-full flex flex-col items-center gap-2 p-2.5 rounded-2xl border-2 text-center transition-all relative ${
                    isActive
                      ? "border-[#2C2D6D] dark:border-amber-500 bg-[#2C2D6D]/5 dark:bg-amber-500/10 shadow-sm"
                      : "border-gray-100 dark:border-zinc-800 hover:border-gray-300 dark:hover:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800/50"
                  }`}
                >
                  {/* ภาพย่อเทมเพลต (รูปจริง) */}
                  <div className="w-full aspect-[1.437/1] rounded-lg overflow-hidden border border-gray-200 dark:border-zinc-700 relative bg-white dark:bg-zinc-800">
                    <img
                      src={tpl.image}
                      alt={tpl.name}
                      className="w-full h-full object-contain"
                    />
                    {isActive && (
                      <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white dark:bg-zinc-900 flex items-center justify-center shadow">
                        <svg
                          className="w-3 h-3 text-[#2C2D6D] dark:text-amber-500"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m4.5 12.75 6 6 9-13.5"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                  <p
                    className={`text-sm sm:text-base font-bold leading-tight ${
                      isActive
                        ? "text-[#2C2D6D] dark:text-amber-400"
                        : "text-gray-600 dark:text-zinc-400"
                    }`}
                  >
                    {tpl.name}
                  </p>
                </button>
              );
            })}

            {/* หมายเหตุ: ตอนนี้มีเทมเพลตเดียว หากมีเพิ่มในอนาคตให้เติมเข้า CERTIFICATE_TEMPLATES ด้านบนได้เลย */}
          </div>

          {/* กล่องที่ 2: Preview ใบ Certificate ขนาดใหญ่ (ใช้รูปเทมเพลตจริงเป็นพื้นหลัง) */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden">
            <div className="flex items-center gap-2 px-6 pt-5 pb-3 border-b border-gray-100 dark:border-zinc-800">
              <span className="w-1.5 h-5 bg-[#DFAE25] rounded-full"></span>
              <h2 className="text-base font-bold text-[#2C2D6D] dark:text-zinc-100">
                ตัวอย่าง Certificate
              </h2>
            </div>

            <div className="p-5 lg:p-10 flex items-center justify-center bg-[#F8FAFC] dark:bg-zinc-950/40 min-h-[420px]">
              {/* หมายเหตุ: ตำแหน่ง top % ของแต่ละข้อความด้านล่าง อิงจากตัวอย่างใบจริงที่ backend สร้าง
                  (recipient / เรื่อง / วันที่ / รหัสกิจกรรม) ถ้า template.png จริงมีการจัดวางต่างไปเล็กน้อย
                  ให้ปรับตัวเลข top เหล่านี้ให้ตรงได้เลย */}
              <div className="w-full max-w-4xl aspect-[1.437/1] relative rounded-2xl overflow-hidden shadow-xl border border-gray-200 dark:border-zinc-800 bg-white">
                {/* โหลดฟอนต์ Sarabun เฉพาะสำหรับข้อความบนใบ Certificate */}
                <style>{CERT_FONT_FACE}</style>

                {/* พื้นหลัง = รูปเทมเพลตจริง — ใช้ object-contain เพื่อไม่ให้ครอบตัดโลโก้/ขอบด้านบน-ล่าง */}
                <img
                  src={selectedTemplate.image}
                  alt={selectedTemplate.name}
                  className="absolute inset-0 w-full h-full object-contain bg-white"
                />

                {/* ชื่อผู้เข้าร่วม (recipient) — Sarabun Bold */}
                <p
                  className="absolute left-1/2 -translate-x-1/2 w-[78%] text-center text-[19.6px] sm:text-[29.4px] italic text-[#2C2D6D]"
                  style={{
                    top: "39%",
                    fontFamily: "'Sarabun-Cert'",
                    fontWeight: 700,
                  }}
                >
                  {previewRecipient}
                </p>

                {/* เรื่อง (eventTitle) — Sarabun SemiBold */}
                <p
                  className="absolute left-1/2 -translate-x-1/2 w-[80%] text-center text-[15.7px] sm:text-[19.6px] leading-snug text-[#2C2D6D]"
                  style={{
                    top: "50%",
                    fontFamily: "'Sarabun-Cert'",
                    fontWeight: 600,
                  }}
                >
                  {eventTitle}
                </p>

                {/* วันที่ (dateLine) — Sarabun Regular */}
                <p
                  className="absolute left-1/2 -translate-x-1/2 w-[80%] text-center text-[13.7px] sm:text-[17.6px] text-[#2C2D6D]"
                  style={{
                    top: "60%",
                    fontFamily: "'Sarabun-Cert'",
                    fontWeight: 400,
                  }}
                >
                  วันที่ {dateLine}
                </p>

                {/* รหัสกิจกรรม + PTCEU (codeLine) */}
                <p
                  className="absolute left-1/2 -translate-x-1/2 w-[80%] text-center text-[13.7px] sm:text-[17.6px] text-[#2C2D6D]"
                  style={{
                    top: "64.5%",
                    fontFamily: "'Sarabun-Cert'",
                    fontWeight: 400,
                  }}
                >
                  {codeLine}
                </p>
              </div>
            </div>

            <p className="px-6 pb-5 text-xs text-gray-400 dark:text-zinc-500 italic">
              * ตำแหน่งข้อความ (top %) เป็นค่าประมาณจากตัวอย่างใบจริง
              ปรับให้ตรงเป๊ะกับ template.png ได้ตามต้องการ — โลโก้ /
              "ขอมอบประกาศนียบัตรนี้เพื่อแสดงว่า" /
              "ได้ผ่านการอบรมเชิงปฏิบัติการ" / ลายเซ็น / ตรา
              เป็นส่วนที่ฝังอยู่ในรูป template.png อยู่แล้ว ไม่ต้องวาดซ้ำ ·
              ข้อความทั้งหมดใช้ฟอนต์ Sarabun (Bold สำหรับชื่อผู้เข้าร่วม,
              SemiBold สำหรับเรื่อง, Regular สำหรับวันที่และรหัสกิจกรรม)
            </p>
          </div>
        </div>

        {/* ===== ส่วนที่ 2: รายชื่ออีเมลผู้รับ ===== */}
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

        {/* ===== ส่วนที่ 3: ปุ่มส่ง ===== */}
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
                    d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  />
                </svg>
                ส่งใบ Certificate ({emails.length})
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

export default Send_Certificate;
