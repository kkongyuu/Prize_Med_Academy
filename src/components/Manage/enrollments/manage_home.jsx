import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getEvent,
  deleteEvent,
  refreshAccessToken,
} from "../../../function/event";
import Swal from "sweetalert2";

function Manage_home({ onBack }) {
  const navigate = useNavigate();
  const [dataEvent, setDataEvent] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        await refreshAccessToken();
        const events = await getEvent();
        if (events.success && events.data) {
          setDataEvent(events.data);
        }
      } catch (error) {
        console.error("Failed to fetch events:", error);
      }
    };
    fetchEvents();
  }, []);

  const filteredEvents = dataEvent.filter((event) =>
    event.event_name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleUpdateEvent = (items) =>
    navigate("/manage/update_event", { state: { items } });
  const handleViewEnrollments = (items) =>
    navigate("/manage/manage_enrollment", { state: { items } });
  const handleAddEvent = () => navigate("/manage/add_event");

  const handleDeleteEvent = (id) => {
    Swal.fire({
      title: "ยืนยันการลบข้อมูล?",
      text: "คุณจะไม่สามารถกู้คืนข้อมูลกิจกรรมนี้ได้!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#2C2D6D",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "ใช่, ลบเลย!",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteEvent(id);
          Swal.fire({
            title: "ลบสำเร็จ!",
            text: "ข้อมูลกิจกรรมถูกลบออกจากระบบแล้ว",
            icon: "success",
            timer: 1500,
            showConfirmButton: false,
          });
          window.location.reload();
        } catch (error) {
          Swal.fire("เกิดข้อผิดพลาด!", "ไม่สามารถลบข้อมูลได้", "error");
        }
      }
    });
  };

  const getStatusBadge = (status) => {
    const s = status?.toString().toLowerCase().trim();
    const baseClass =
      "inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border shadow-sm";
    switch (s) {
      case "active":
      case "เปิด":
        return (
          <span
            className={`${baseClass} bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/50`}
          >
            <span className="w-2 h-2 mr-2 rounded-full bg-emerald-500 animate-pulse"></span>
            กำลังดำเนินการ
          </span>
        );
      case "closed":
      case "ปิด":
        return (
          <span
            className={`${baseClass} bg-gray-50 text-gray-600 border-gray-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700`}
          >
            <span className="w-2 h-2 mr-2 rounded-full bg-gray-400 dark:bg-zinc-500"></span>
            ปิดโครงการ
          </span>
        );
      default:
        return (
          <span
            className={`${baseClass} bg-[#F9F7F2] text-[#AA832D] border-[#DBBD40]/30 dark:bg-zinc-900 dark:text-amber-500 dark:border-amber-500/20`}
          >
            {status || "ไม่ระบุสถานะ"}
          </span>
        );
    }
  };

  const getMeetingBadge = (type) => {
    const t = type?.toLowerCase();
    const base = "text-[10px] px-2 py-0.5 rounded font-black uppercase ml-2";
    if (t === "online")
      return (
        <span
          className={`${base} bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400`}
        >
          Online
        </span>
      );
    if (t === "hybrid")
      return (
        <span
          className={`${base} bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400`}
        >
          Hybrid
        </span>
      );
    return (
      <span
        className={`${base} bg-orange-100 text-orange-600 dark:bg-amber-950 dark:text-amber-400`}
      >
        On-site
      </span>
    );
  };

  return (
    <section className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 py-10 px-4 sm:px-6 lg:px-8 font-noto transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-black text-[#2C2D6D] dark:text-zinc-100 tracking-tight">
              การจัดการ{" "}
              <span className="text-[#AA832D] dark:text-amber-500">
                โครงการ
              </span>
            </h1>
            <div className="h-1.5 w-20 bg-[#DFAE25] mt-2 rounded-full"></div>
            <p className="text-gray-500 dark:text-zinc-400 mt-3 font-medium text-lg">
              ระบบบริหารจัดการข้อมูลโครงการและตรวจสอบรายชื่อ
            </p>
          </div>

          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="ค้นหาชื่อโครงการ..."
              className="block w-full pl-12 pr-4 py-3 text-lg border border-gray-300 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-100 shadow-sm focus:ring-2 focus:ring-[#AA832D] dark:focus:ring-amber-500 focus:outline-none transition-all placeholder-gray-400 dark:placeholder-zinc-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <span className="absolute left-4 top-3.5 text-xl text-gray-400 dark:text-zinc-500">
              🔍
            </span>
          </div>
        </div>

        {/* Table Container */}
        {/* Table Container */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg shadow-slate-200/50 dark:shadow-none border border-gray-100 dark:border-zinc-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-[1250px] w-full border-collapse">
              <thead>
                <tr className="bg-[#2C2D6D] dark:bg-zinc-800 text-white">
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider border-b border-white/10 dark:border-zinc-700 text-[#DFAE25] dark:text-amber-400">
                    สถานะ
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider border-b border-white/10 dark:border-zinc-700">
                    รายละเอียดโครงการ / สถานที่
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider border-b border-white/10 dark:border-zinc-700">
                    ผู้จัดงาน / วิทยากร
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider border-b border-white/10 dark:border-zinc-700">
                    กำหนดการ / หมดเขตสมัคร
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider border-b border-white/10 dark:border-zinc-700">
                    ค่าธรรมเนียม
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider border-b border-white/10 dark:border-zinc-700">
                    คะแนน
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider border-b border-white/10 dark:border-zinc-700 text-[#DFAE25] dark:text-amber-400">
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                {filteredEvents.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F9F7F2]/50 dark:hover:bg-zinc-800/40 transition-colors group"
                  >
                    <td className="px-4 py-3.5 align-top">
                      {getStatusBadge(item.event_status)}
                    </td>

                    {/* รายละเอียดโครงการ / สถานที่ */}
                    <td className="px-4 py-3.5 align-top max-w-md">
                      <div className="flex items-center gap-1.5">
                        <div className="text-[10px] font-bold text-[#AA832D] dark:text-amber-500 px-1.5 py-0.5 bg-[#AA832D]/5 dark:bg-amber-500/10 rounded italic">
                          #{item.event_id}
                        </div>
                        {getMeetingBadge(item.meeting_type)}
                      </div>
                      <div className="text-sm font-bold text-[#2C2D6D] dark:text-zinc-100 mt-1 line-clamp-1">
                        {item.event_name}
                      </div>

                      <div className="mt-1 space-y-0.5">
                        {/* แสดงสถานที่ On-site (ถ้ามี) */}
                        {(item.meeting_type === "onsite" ||
                          item.meeting_type === "hybrid") && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-zinc-400">
                            <span className="text-indigo-500 dark:text-indigo-400 w-3.5 text-center">
                              📍
                            </span>
                            <span className="line-clamp-1">
                              {item.event_meeting}
                            </span>
                          </div>
                        )}
                        {/* แสดงช่องทาง Online (ถ้ามี) */}
                        {(item.meeting_type === "online" ||
                          item.meeting_type === "hybrid") && (
                          <div className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 font-medium">
                            <span className="w-3.5 text-center">💻</span>
                            <span className="line-clamp-1">
                              {item.event_onlinemeet}
                            </span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* ผู้จัดงาน / วิทยากร / ลิงก์ */}
                    <td className="px-4 py-3.5 align-top max-w-xs">
                      <div className="text-sm font-semibold text-gray-700 dark:text-zinc-300 line-clamp-2">
                        {item.organizer_name}
                      </div>
                      {/* วิทยากร */}
                      {item.event_lecturer && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-zinc-400 mt-1">
                          <span className="w-3.5 text-center">🎤</span>
                          <span className="line-clamp-1">
                            {item.event_lecturer}
                          </span>
                        </div>
                      )}
                      {item.event_link && (
                        <a
                          href={item.event_link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-blue-500 dark:text-blue-400 hover:underline flex items-center gap-1 mt-1"
                        >
                          🔗 Link บรรยาย
                        </a>
                      )}
                    </td>

                    {/* กำหนดการ / วันหมดเขต */}
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-col gap-1">
                        <div className="text-xs font-bold text-gray-800 dark:text-zinc-200 flex items-center gap-1.5">
                          <span className="text-[#DFAE25] dark:text-amber-400">
                            🗓️
                          </span>
                          {item.event_date}
                        </div>
                        <div className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/30 px-2 py-0.5 rounded-md border border-rose-100 dark:border-rose-900/50 w-fit">
                          <span className="text-[10px] opacity-70">
                            ⏰ หมดเขต:
                          </span>
                          {item.event_limit_regis}
                        </div>
                        <div className="text-[10px] text-gray-400 dark:text-zinc-500 font-medium">
                          สร้างเมื่อ:{" "}
                          {new Date(item.createdAt).toLocaleDateString("th-TH")}
                        </div>
                      </div>
                    </td>

                    {/* ค่าธรรมเนียม */}
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-col gap-1.5 w-[140px] mx-auto">
                        {/* Online */}
                        <div className="flex items-center justify-between gap-2 bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 px-2.5 py-1.5 rounded-lg">
                          <span className="flex items-center gap-1 text-[10px] font-bold text-blue-600 dark:text-blue-400">
                            💻 Online
                          </span>
                          {item.online_fee === "0.00" ? (
                            <span className="text-emerald-600 dark:text-emerald-400 font-black text-[11px]">
                              FREE
                            </span>
                          ) : (
                            <span className="text-sm font-black text-[#2C2D6D] dark:text-zinc-100">
                              {Number(item.online_fee).toLocaleString()}
                              <span className="text-[10px] font-bold text-gray-400 dark:text-zinc-500 ml-0.5">
                                ฿
                              </span>
                            </span>
                          )}
                        </div>

                        {/* Onsite */}
                        <div className="flex items-center justify-between gap-2 bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 px-2.5 py-1.5 rounded-lg">
                          <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                            📍 Onsite
                          </span>
                          {item.onsite_fee === "0.00" ? (
                            <span className="text-emerald-600 dark:text-emerald-400 font-black text-[11px]">
                              FREE
                            </span>
                          ) : (
                            <span className="text-sm font-black text-[#2C2D6D] dark:text-zinc-100">
                              {Number(item.onsite_fee).toLocaleString()}
                              <span className="text-[10px] font-bold text-gray-400 dark:text-zinc-500 ml-0.5">
                                ฿
                              </span>
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* คะแนน */}
                    <td className="px-4 py-3.5 text-center align-top">
                      <div className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-950/30 text-[#AA832D] dark:text-amber-400 px-3 py-1.5 rounded-lg font-black text-sm border border-amber-100 dark:border-amber-900/40">
                        <span>⭐</span>
                        {Number(item.event_score || 0).toLocaleString()}
                      </div>
                    </td>

                    {/* จัดการ */}
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex justify-center gap-1.5">
                        <button
                          onClick={() => handleViewEnrollments(item)}
                          className="bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-[#2C2D6D] dark:text-zinc-200 hover:bg-[#2C2D6D] dark:hover:bg-zinc-700 hover:text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all shadow-sm flex items-center gap-1"
                        >
                          <span>👥</span> สมาชิก
                        </button>
                        <button
                          onClick={() => handleUpdateEvent(item)}
                          className="bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-[#AA832D] dark:text-amber-500 hover:bg-[#AA832D] dark:hover:bg-amber-500 hover:text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all shadow-sm flex items-center gap-1"
                        >
                          <span>⚙️</span> แก้ไข
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(item.event_id)}
                          className="bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-600 dark:hover:bg-rose-600 hover:text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all shadow-sm flex items-center gap-1"
                        >
                          <span>🗑️</span> ลบ
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Floating Action Button Container */}
        <div className="fixed bottom-12 right-12 flex flex-col items-end gap-4">
          {/* ปุ่มย่อยที่จะแสดงเมื่อ isMenuOpen เป็น true */}
          {isMenuOpen && (
            <div className="flex flex-col items-end gap-3 mb-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
              {/* ปุ่มสร้างแบบประเมิน */}
              {/* <button
                onClick={() => {
                  console.log("สร้างแบบประเมิน");
                  setIsMenuOpen(false);
                }}
                className="flex items-center gap-3 bg-white dark:bg-zinc-900 text-[#2C2D6D] dark:text-zinc-100 px-6 py-3 rounded-xl shadow-lg hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all border border-gray-200 dark:border-zinc-800 group/item"
              >
                <span className="font-bold">สร้างแบบประเมิน</span>
                <div className="bg-[#DFAE25] dark:bg-amber-500 text-white p-1.5 rounded-lg group-hover/item:scale-110 transition-transform">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
              </button> */}

              {/* ปุ่มสร้างโครงการใหม่ */}
              <button
                onClick={() => {
                  handleAddEvent();
                  setIsMenuOpen(false);
                }}
                className="flex items-center gap-3 bg-white dark:bg-zinc-900 text-[#2C2D6D] dark:text-zinc-100 px-6 py-3 rounded-xl shadow-lg hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all border border-gray-200 dark:border-zinc-800 group/item"
              >
                <span className="font-bold">สร้างโครงการใหม่</span>
                <div className="bg-[#2C2D6D] dark:bg-zinc-700 text-white p-1.5 rounded-lg group-hover/item:scale-110 transition-transform">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                </div>
              </button>
            </div>
          )}

          {/* ปุ่มหลัก (Main Toggle Button) */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex items-center gap-4 bg-gradient-to-r from-[#2C2D6D] to-[#2D3C90] dark:from-zinc-800 dark:to-zinc-700 text-[#DFAE25] dark:text-amber-400 px-8 py-5 rounded-2xl shadow-[0_15px_40px_rgba(44,45,109,0.3)] dark:shadow-none transition-all duration-300 transform hover:-translate-y-2 active:scale-95 border-b-4 border-[#1c1d45] dark:border-zinc-900"
          >
            <div
              className="bg-[#DFAE25] dark:bg-amber-500 text-[#2C2D6D] dark:text-zinc-900 p-1.5 rounded-lg transition-transform duration-500"
              style={{
                transform: isMenuOpen ? "rotate(45deg)" : "rotate(0deg)",
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={4}
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </div>
            <span className="text-xl font-black tracking-tight">
              {isMenuOpen ? "ปิดเมนู" : "เพิ่มข้อมูลใหม่"}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default Manage_home;
