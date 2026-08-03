import { useState } from "react";
import Manage_home from "../../components/Manage/enrollments/manage_home";
import Manage_evaluations from "../../components/Manage/evaluations/manage_evaluation";
import Evaluations_Result from "../../components/Manage/evaluationResult/mainResult";
import Main_promote from "../../components/Manage/promote/main_promote";

// ─── รายการเมนู (เพิ่ม/แก้ที่นี่ที่เดียว) ───
const NAV_ITEMS = [
  {
    key: "home",
    label: "จัดการกิจกรรม",
    desc: "สร้างและแก้ไขกิจกรรม",
    icon: "📅",
    color: "blue",
  },
  {
    key: "evaluations",
    label: "จัดการแบบประเมิน",
    desc: "ออกแบบฟอร์มประเมิน",
    icon: "📝",
    color: "purple",
  },
  {
    key: "promote",
    label: "Promote โครงการ",
    desc: "โปรโมทและประชาสัมพันธ์โครงการ",
    icon: "🚀",
    color: "emerald",
  },
];

// เขียนคลาสแบบเต็มสตริง เพื่อไม่ให้ Tailwind purge ทิ้ง
const COLOR = {
  blue: {
    card: "bg-blue-50 dark:bg-blue-950/40 border-blue-400 dark:border-blue-500 shadow-sm",
    icon: "bg-blue-500 text-white shadow-md shadow-blue-500/30",
    text: "text-blue-600 dark:text-blue-400",
    bar: "bg-blue-500",
  },
  purple: {
    card: "bg-purple-50 dark:bg-purple-950/40 border-purple-400 dark:border-purple-500 shadow-sm",
    icon: "bg-purple-500 text-white shadow-md shadow-purple-500/30",
    text: "text-purple-600 dark:text-purple-400",
    bar: "bg-purple-500",
  },
  emerald: {
    card: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-500 shadow-sm",
    icon: "bg-emerald-500 text-white shadow-md shadow-emerald-500/30",
    text: "text-emerald-600 dark:text-emerald-400",
    bar: "bg-emerald-500",
  },
};

function ManagePage() {
  const [view, setView] = useState("home");

  const goBack = () => setView("home");

  return (
    <main className="bg-gray-50 dark:bg-zinc-950 min-h-screen flex flex-col md:flex-row transition-colors duration-300">
      {/* ─── SIDEBAR NAV ─── */}
      <aside className="relative w-full md:w-80 md:h-screen md:sticky md:top-0 bg-white dark:bg-zinc-900 border-b md:border-b-0 md:border-r border-gray-100 dark:border-zinc-800 p-6 flex flex-col gap-2 shrink-0 overflow-y-auto">
        {/* วงกลมเบลอตกแต่งมุมบน */}
        <div className="pointer-events-none absolute -top-12 -left-12 w-48 h-48 bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-3xl" />

        {/* หัวข้อ + โลโก้ */}
        <div className="relative mb-6 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-gray-800 to-gray-600 dark:from-zinc-700 dark:to-zinc-500 flex items-center justify-center shadow-lg ring-4 ring-white/60 dark:ring-zinc-800/60">
            <span className="text-xl">⚙️</span>
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-800 dark:text-zinc-100 leading-tight">
              Dashboard
            </h1>
            <p className="text-xs text-gray-400">ระบบจัดการข้อมูล</p>
          </div>
        </div>

        {/* ป้ายหมวด */}
        <p className="relative px-1 mb-1 text-[11px] font-bold uppercase tracking-wider text-gray-300 dark:text-zinc-600">
          เมนูหลัก
        </p>

        {/* ปุ่มเมนู (วนจาก NAV_ITEMS) */}
        {NAV_ITEMS.map((item) => {
          const active = view === item.key;
          const c = COLOR[item.color];
          return (
            <button
              key={item.key}
              onClick={() => setView(item.key)}
              className={`group relative w-full p-4 rounded-xl border text-left transition-all duration-300 flex items-center gap-4 ${
                active
                  ? c.card
                  : "bg-transparent border-transparent hover:bg-gray-100 dark:hover:bg-zinc-800/50 hover:translate-x-0.5"
              }`}
            >
              {/* แถบ accent ด้านซ้ายเมื่อ active */}
              <span
                className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-full transition-all duration-300 ${
                  active ? `h-8 ${c.bar}` : "h-0"
                }`}
              />
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
                  active
                    ? c.icon
                    : "bg-gray-100 dark:bg-zinc-800 group-hover:scale-105"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
              </div>
              <div className="min-w-0">
                <h2
                  className={`font-bold text-sm transition-colors ${
                    active ? c.text : "text-gray-700 dark:text-zinc-200"
                  }`}
                >
                  {item.label}
                </h2>
                <p className="text-xs text-gray-400 line-clamp-1">
                  {item.desc}
                </p>
              </div>
            </button>
          );
        })}
      </aside>

      {/* ─── CONTENT AREA ─── */}
      <section className="flex-1 p-6 md:p-12 flex justify-center items-start overflow-y-auto">
        <div className="w-full max-w-10xl">
          {view === "menu" && (
            <div className="text-center py-20 text-gray-400">
              <span className="text-4xl block mb-2">👈</span>
              กรุณาเลือกเมนูด้านซ้ายเพื่อเริ่มต้นใช้งาน
            </div>
          )}
          {/* หน้าจัดการกิจกรรม */}
          {view === "home" && <Manage_home onBack={goBack} />}
          {/* หน้าจัดการแบบประเมิน */}
          {view === "evaluations" && <Manage_evaluations onBack={goBack} />}
          {/* หน้า Promote โครงการ */}
          {view === "promote" && <Main_promote onBack={goBack} />}
        </div>
      </section>
    </main>
  );
}

export default ManagePage;
