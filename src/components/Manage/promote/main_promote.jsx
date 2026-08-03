import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getEvent,
  deleteEvent,
  refreshAccessToken,
} from "../../../function/event";
import Swal from "sweetalert2";

function Main_promote({}) {
  const [dataEvent, setDataEvent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("published");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        await refreshAccessToken();
        const events = await getEvent();
        if (events.success && events.data) {
          console.log("Fetched events:", events.data);
          setDataEvent(events.data);
        }
      } catch (error) {
        console.error("Failed to fetch events:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // กรองตามสถานะที่เลือก (published / completed / ทั้งหมด)
  const filteredEvents = dataEvent.filter((event) => {
    if (statusFilter === "all") {
      return ["published", "completed"].includes(event.event_status);
    }
    return event.event_status === statusFilter;
  });

  const formatFee = (fee) => {
    const value = Number(fee);
    if (!value || value <= 0) return "ฟรี";
    return `${value.toLocaleString("th-TH")} บาท`;
  };

  // ป้ายสถานะ (ใช้เมื่อดู "ทั้งหมด" จะได้แยกออก)
  const getStatusBadge = (status) => {
    if (status === "published") {
      return (
        <span className="inline-block bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap">
          เปิดรับสมัคร
        </span>
      );
    }
    if (status === "completed") {
      return (
        <span className="inline-block bg-[#2C2D6D]/10 dark:bg-zinc-800 text-[#2C2D6D] dark:text-zinc-300 text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap">
          จบกิจกรรม
        </span>
      );
    }
    return (
      <span className="inline-block bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400 text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap">
        {status || "-"}
      </span>
    );
  };

  const handlePromote = (event) => {
    navigate(`/promote/${event.event_id}`, { state: { event } });
  };

  // ไปยังหน้าส่งใบ Certificate สำหรับโครงการที่จบแล้ว
  const handleSendCertificate = (event) => {
    navigate(`/certificate/${event.event_id}`, { state: { event } });
  };

  // ข้อความ/สีของตัวนับ ปรับตาม filter ที่เลือก
  const counterLabel =
    statusFilter === "completed"
      ? "จบกิจกรรม"
      : statusFilter === "all"
        ? "ทั้งหมด"
        : "เปิดรับสมัคร";

  return (
    <section className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 py-10 px-4 sm:px-6 lg:px-8 font-noto transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-black text-[#2C2D6D] dark:text-zinc-100 tracking-tight">
              โปรโมท
              <span className="text-[#AA832D] dark:text-amber-500">
                {" "}
                โครงการ
              </span>
            </h1>
            <div className="h-1.5 w-20 bg-[#DFAE25] mt-2 rounded-full"></div>
            <p className="text-gray-500 dark:text-zinc-400 mt-3 font-medium text-lg">
              ประชาสัมพันธ์โครงการที่เปิดรับสมัคร
            </p>
          </div>

          {/* กลุ่มปุ่ม Filter + ตัวนับ */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* ปุ่ม Filter สถานะ */}
            <div className="flex items-center gap-2 bg-white dark:bg-zinc-900 p-1.5 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800">
              {[
                { key: "published", label: "เปิดรับสมัคร" },
                { key: "completed", label: "จบกิจกรรม" },
                { key: "all", label: "ทั้งหมด" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-4 py-2 text-sm font-bold rounded-xl transition-all whitespace-nowrap ${
                    statusFilter === tab.key
                      ? "bg-[#2C2D6D] dark:bg-amber-500 text-white dark:text-zinc-900 shadow"
                      : "text-gray-500 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ตัวนับจำนวนโครงการ */}
            <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 px-5 py-3 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-sm font-semibold text-gray-600 dark:text-zinc-300 whitespace-nowrap">
                {counterLabel}{" "}
                <span className="text-[#2C2D6D] dark:text-amber-500 font-black">
                  {filteredEvents.length}
                </span>{" "}
                โครงการ
              </span>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col gap-3">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-16 rounded-2xl bg-gray-200/60 dark:bg-zinc-800/60 animate-pulse"
              ></div>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full bg-[#2C2D6D]/5 dark:bg-zinc-800 flex items-center justify-center mb-5">
              <svg
                className="w-10 h-10 text-[#2C2D6D] dark:text-zinc-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 0 0-3.7-3.7 48.678 48.678 0 0 0-7.324 0 4.006 4.006 0 0 0-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 0 0 3.7 3.7 48.656 48.656 0 0 0 7.324 0 4.006 4.006 0 0 0 3.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3-3 3"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-[#2C2D6D] dark:text-zinc-100">
              ไม่พบโครงการในสถานะนี้
            </h3>
            <p className="text-gray-400 dark:text-zinc-500 mt-2">
              ลองเปลี่ยนตัวกรองสถานะด้านบน
            </p>
          </div>
        ) : (
          /* Event Table */
          <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                {/* Table Header */}
                <thead>
                  <tr className="bg-[#2C2D6D] dark:bg-zinc-800 text-white">
                    <th className="px-6 py-4 text-sm font-bold w-12">#</th>
                    <th className="px-6 py-4 text-sm font-bold min-w-[280px]">
                      ชื่อโครงการ
                    </th>
                    <th className="px-6 py-4 text-sm font-bold whitespace-nowrap">
                      รูปแบบ
                    </th>
                    <th className="px-6 py-4 text-sm font-bold whitespace-nowrap">
                      สถานะ
                    </th>
                    <th className="px-6 py-4 text-sm font-bold whitespace-nowrap">
                      วันที่จัด
                    </th>
                    <th className="px-6 py-4 text-sm font-bold whitespace-nowrap">
                      ปิดรับสมัคร
                    </th>
                    <th className="px-6 py-4 text-sm font-bold whitespace-nowrap">
                      ค่าใช้จ่าย
                    </th>
                    <th className="px-6 py-4 text-sm font-bold text-center whitespace-nowrap">
                      จัดการ
                    </th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                  {filteredEvents.map((event, index) => (
                    <tr
                      key={event.id}
                      className="hover:bg-[#F8FAFC] dark:hover:bg-zinc-800/50 transition-colors duration-150"
                    >
                      {/* ลำดับ */}
                      <td className="px-6 py-4 text-sm font-semibold text-gray-400 dark:text-zinc-500">
                        {index + 1}
                      </td>

                      {/* ชื่อโครงการ + ผู้จัด */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-[#2C2D6D] to-[#1a1b4b]">
                            <img
                              src={event.image_url || event.event_link}
                              alt={event.event_name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          </div>
                          <div className="min-w-0 max-w-md">
                            <p className="text-sm font-bold text-[#2C2D6D] dark:text-zinc-100 leading-snug line-clamp-2">
                              {event.event_name}
                            </p>
                            <p className="text-xs text-gray-400 dark:text-zinc-500 mt-0.5 line-clamp-1">
                              {event.organizer_name}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* รูปแบบ */}
                      <td className="px-6 py-4">
                        <span className="inline-block bg-[#2C2D6D]/5 dark:bg-zinc-800 text-[#2C2D6D] dark:text-zinc-300 text-xs font-bold px-3 py-1.5 rounded-full uppercase whitespace-nowrap">
                          {event.meeting_type || "-"}
                        </span>
                      </td>

                      {/* สถานะ */}
                      <td className="px-6 py-4">
                        {getStatusBadge(event.event_status)}
                      </td>

                      {/* วันที่จัด */}
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-zinc-400 max-w-[200px]">
                        {event.event_date}
                      </td>

                      {/* ปิดรับสมัคร */}
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-zinc-400 whitespace-nowrap">
                        {event.event_limit_regis}
                      </td>

                      {/* ค่าใช้จ่าย (แยก online / onsite ตาม meeting_type) */}
                      <td className="px-6 py-4 text-sm font-semibold text-gray-700 dark:text-zinc-300 whitespace-nowrap">
                        <div className="flex flex-col gap-0.5">
                          {(event.meeting_type === "online" ||
                            event.meeting_type === "hybrid") && (
                            <span className="text-xs">
                              <span className="text-gray-400 dark:text-zinc-500">
                                Online:
                              </span>{" "}
                              {formatFee(event.online_fee)}
                            </span>
                          )}
                          {(event.meeting_type === "onsite" ||
                            event.meeting_type === "hybrid") && (
                            <span className="text-xs">
                              <span className="text-gray-400 dark:text-zinc-500">
                                Onsite:
                              </span>{" "}
                              {formatFee(event.onsite_fee)}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* ปุ่ม Promote / ส่งใบ Certificate */}
                      <td className="px-6 py-4 text-center">
                        {event.event_status === "completed" ? (
                          <button
                            onClick={() => handleSendCertificate(event)}
                            className="inline-flex items-center justify-center gap-2 bg-[#AA832D] hover:bg-[#8f6e24] dark:bg-amber-600 dark:hover:bg-amber-500 text-white font-bold px-5 py-2.5 rounded-xl transition-colors duration-200 active:scale-[0.98] whitespace-nowrap"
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
                                d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                              />
                            </svg>
                            ส่งใบ Certificate
                          </button>
                        ) : (
                          <button
                            onClick={() => handlePromote(event)}
                            className="inline-flex items-center justify-center gap-2 bg-[#2C2D6D] hover:bg-[#1f2050] dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-zinc-900 font-bold px-5 py-2.5 rounded-xl transition-colors duration-200 active:scale-[0.98] whitespace-nowrap"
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
                                d="M10.34 15.84c-.688-.06-1.386-.09-2.09-.09H7.5a4.5 4.5 0 1 1 0-9h.75c.704 0 1.402-.03 2.09-.09m0 9.18c.253.962.584 1.892.985 2.783.247.55.06 1.21-.463 1.511l-.657.38c-.551.318-1.26.117-1.527-.461a20.845 20.845 0 0 1-1.44-4.282m3.102.069a18.03 18.03 0 0 1-.59-4.59c0-1.586.205-3.124.59-4.59m0 9.18a23.848 23.848 0 0 1 8.835 2.535M10.34 6.66a23.847 23.847 0 0 0 8.835-2.535m0 0A23.74 23.74 0 0 0 18.795 3m.38 1.125a23.91 23.91 0 0 1 1.014 5.395m-1.014 8.855c-.118.38-.245.754-.38 1.125m.38-1.125a23.91 23.91 0 0 0 1.014-5.395m0-3.46c.495.413.811 1.035.811 1.73 0 .695-.316 1.317-.811 1.73m0-3.46a24.347 24.347 0 0 1 0 3.46"
                              />
                            </svg>
                            Promote
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default Main_promote;
