import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { getEvent } from "../function/event";
import { useAuth } from "../context/AuthContext";
import {
  Calendar,
  ClipboardList,
  X,
  Clock,
  CheckCircle,
  Layers,
  MapPin,
  Laptop,
  Mic,
  Award, // ⭐ เพิ่มสำหรับคะแนน
} from "lucide-react";

const HomeFrom = () => {
  const navigate = useNavigate();
  const [dataEvent, setDataEvent] = useState([]);
  const [isLoading, setIsLoading] = useState(true); // ⭐ สถานะกำลังโหลดข้อมูล
  const [fetchError, setFetchError] = useState(false); // ⭐ สถานะดึงข้อมูลไม่สำเร็จ
  const { user, enroll = [] } = useAuth(); // ป้องกันการเกิด error หาก enroll เป็น undefined
  const [isModalOpen, setIsModalOpen] = useState(false); // State สำหรับควบคุมการเปิด/ปิด Popup
  const [activeTab, setActiveTab] = useState("all"); // State สำหรับควบคุม Tab ที่กำลังเปิดดู

  useEffect(() => {
    const fetchEvents = async () => {
      console.log("Fetching enroll:", enroll);
      setIsLoading(true);
      setFetchError(false);
      try {
        const events = await getEvent();
        if (events.success && events.data) {
          setDataEvent(events.data);
          console.log("Fetched events:", events.data);
        } else {
          // ⭐ API ตอบมาแต่ไม่สำเร็จ หรือไม่มี data
          setDataEvent([]);
          setFetchError(true);
        }
      } catch (error) {
        console.error("Failed to fetch events:", error);
        setDataEvent([]);
        setFetchError(true); // ⭐ ดึงข้อมูลไม่ได้ (network/server error)
      } finally {
        setIsLoading(false); // ⭐ ไม่ว่าจะสำเร็จหรือพัง ก็ถือว่าโหลดเสร็จแล้ว
      }
    };
    fetchEvents();
  }, []);

  // ⭐ [เพิ่มใหม่] สร้าง Object Lookup สำหรับค้นหา Event ด้วย event_id ได้อย่างรวดเร็ว
  const eventMap = useMemo(() => {
    const map = {};
    if (Array.isArray(dataEvent)) {
      dataEvent.forEach((event) => {
        map[event.event_id] = event;
      });
    }
    return map;
  }, [dataEvent]);

  // 1. จัดกลุ่มข้อมูลใน enroll ตามเงื่อนไขของคุณ (เพิ่มเกราะป้องกันค่า null/undefined)
  const categorizedEnrollments = useMemo(() => {
    // 1. บังคับให้เป็น Array ว่างเสมอถ้า enroll เป็น null หรือไม่ใช่ Array
    const safeEnroll = Array.isArray(enroll) ? enroll : [];

    // 2. สร้างโครงสร้างข้อมูลค้นหาด่วนสำหรับ dataEvent (ตรวจสอบความปลอดภัยของข้อมูลก่อนวนลูป)
    const safeEvents = Array.isArray(dataEvent) ? dataEvent : [];
    const localEventMap = {};
    safeEvents.forEach((event) => {
      localEventMap[event.event_id] = event;
    });

    // 3. [Upcoming] กำลังจะถึง: ชำระเงินแล้ว (confirmed) และ กิจกรรมเปิดใช้งานอยู่ (published)
    const upcoming = safeEnroll.filter((item) => {
      const targetEvent = localEventMap[item.event_id];
      return (
        item.payment_status === "confirmed" &&
        targetEvent?.event_status === "published"
      );
    });

    // 4. [Pending] รอดำเนินการ: สถานะเงินยังไม่จ่าย (pending) และ กิจกรรมยังเปิดอยู่ (published)
    const pending = safeEnroll.filter((item) => {
      const targetEvent = localEventMap[item.event_id];
      return (
        item.payment_status === "pending" &&
        targetEvent?.event_status === "published"
      );
    });

    // 5. [Completed] เสร็จสิ้นกิจกรรม: เป็นรายการที่ยูสเซอร์ลงทะเบียนไว้ และ กิจกรรมจบแล้ว (completed)
    const completed = safeEnroll.filter((item) => {
      const targetEvent = localEventMap[item.event_id];
      return targetEvent?.event_status === "completed";
    });

    return { upcoming, pending, completed };

    // ⭐ อย่าลืมเพิ่ม dataEvent เข้าไปใน Dependency Array ด้านล่างนี้ด้วยนะครับ
    // เพื่อให้ระบบคำนวณใหม่ทุกครั้งเมื่อข้อมูลกิจกรรมอัปเดตสำเร็จ
  }, [enroll, dataEvent]);

  // สรุปจำนวนตัวเลขสำหรับนำไปโชว์บนตัวเลือกแต่ละแท็บ (ใช้ safeEnroll เพื่อไม่ให้นับพัง)
  const counts = {
    all: Array.isArray(enroll) ? enroll.length : 0,
    upcoming: categorizedEnrollments.upcoming.length,
    pending: categorizedEnrollments.pending.length,
    completed: categorizedEnrollments.completed.length,
  };

  const getStatusDisplay = (status) => {
    switch (status) {
      case "published":
        return { label: "เปิดรับสมัคร", style: "bg-[#DFAE25] text-white" };
      case "draft":
        return { label: "เร็วๆ นี้", style: "bg-[#DBBD40] text-white" };
      case "completed":
        return {
          label: "จบกิจกรรมแล้ว",
          style: "bg-[#2C2D6D] text-white dark:bg-[#3d3f94]",
        };
      case "cancelled":
        return { label: "ยกเลิกกิจกรรม", style: "bg-red-500 text-white" };
      default:
        return { label: "ไม่ระบุสถานะ", style: "bg-gray-400 text-white" };
    }
  };

  const getGradientColor = (id) => {
    const gradients = [
      "from-[#2C2D6D] to-[#2D3C90]",
      "from-[#AA832D] to-[#DFAE25]",
      "from-[#2D3C90] to-[#AA832D]",
      "from-[#2C2D6D] to-[#AA832D]",
    ];
    return gradients[id % gradients.length];
  };

  const handleCardClick = (form) => {
    if (form.event_status === "published") {
      navigate("/regis_forms", { state: { form } });
    }
  };

  // ฟังก์ชันช่วยเรนเดอร์ข้อมูลกิจกรรมแต่ละตัวในหน้าต่างสป็อปอัป
  const renderEnrollmentCard = (item) => {
    // ⭐ [เพิ่มใหม่] ค้นหาข้อมูลโครงการจาก eventMap โดยใช้ event_id ของรายการลงทะเบียนนั้นๆ
    const matchedEvent = eventMap[item.event_id];

    // จัดการ Badge สำหรับสถานะการเงิน
    const getPaymentBadge = (status) => {
      switch (status) {
        case "pending":
          return (
            <span className="text-xs px-2.5 py-1 rounded-lg font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200/40">
              รอดำเนินการ
            </span>
          );
        case "confirmed":
          return (
            <span className="text-xs px-2.5 py-1 rounded-lg font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200/40">
              ชำระเงินแล้ว
            </span>
          );
        case "rejected":
          return (
            <span className="text-xs px-2.5 py-1 rounded-lg font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200/40">
              ปฏิเสธแล้ว
            </span>
          );
        default:
          return null;
      }
    };

    return (
      <div
        key={item.id}
        className="p-5 rounded-xl border border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-zinc-900/50 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:bg-gray-100/70 dark:hover:bg-zinc-900"
      >
        <div className="space-y-2 flex-1">
          {/* แถบระบุไอดีโครงการและเลขการลงทะเบียน */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-bold px-2 py-0.5 bg-[#2C2D6D]/10 dark:bg-indigo-500/20 text-[#2C2D6D] dark:text-indigo-300 rounded">
              {item.event_id}
            </span>
            <span className="text-sm font-semibold text-gray-500 dark:text-zinc-400">
              หมายเลขลงทะเบียน:{" "}
              <span className="text-gray-800 dark:text-white font-mono">
                {item.enrollment_id}
              </span>
            </span>
          </div>

          {/* ⭐ [ปรับปรุงใหม่] แสดงชื่อโครงการที่ได้จากการ Map ข้อมูล */}
          <h4 className="text-base font-bold text-[#2C2D6D] dark:text-zinc-100 leading-snug">
            {matchedEvent
              ? matchedEvent.event_name
              : "กำลังโหลดข้อมูลโครงการ..."}
          </h4>

          {/* รายละเอียดเพิ่มเติม: วันที่ / รูปแบบ / วิทยากร */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500 dark:text-gray-400 pt-0.5">
            {matchedEvent?.event_date && (
              <span className="flex items-center gap-1">
                <Calendar size={13} className="text-gray-400" />
                {matchedEvent.event_date}
              </span>
            )}
            {matchedEvent?.meeting_type && (
              <span className="flex items-center gap-1 capitalize">
                {matchedEvent.meeting_type === "online" ? (
                  <Laptop size={13} className="text-blue-500" />
                ) : (
                  <MapPin size={13} className="text-green-500" />
                )}
                {matchedEvent.meeting_type}
              </span>
            )}
            {matchedEvent?.event_lecturer && (
              <span className="flex items-center gap-1">
                <Mic size={13} className="text-[#AA832D]" />
                {matchedEvent.event_lecturer}
              </span>
            )}
            <span className="text-gray-300 dark:text-zinc-700">|</span>
            <span>
              ผู้ลงทะเบียน: {item.prefix || ""}
              {item.fullname}
            </span>
          </div>
        </div>

        {/* ฝั่งขวาแสดงสถานะการชำระเงิน */}
        <div className="flex items-center shrink-0 self-start md:self-center pt-2 md:pt-0">
          {getPaymentBadge(item.payment_status)}
        </div>
      </div>
    );
  };

  // ฟังก์ชันช่วยแบ่งกลุ่มหัวข้อย่อยเมื่ออยู่ในแท็บ "ทั้งหมด"
  const renderCategorySection = (title, items, icon) => {
    if (items.length === 0) return null; // หากหัวข้อไหนไม่มีข้อมูลก็ซ่อนกลุ่มนั้นไปเลยเพื่อความสะอาดตา
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#2C2D6D] dark:text-zinc-300 border-b border-gray-100 dark:border-white/5 pb-2">
          {icon}
          <h3>
            {title} ({items.length})
          </h3>
        </div>
        <div className="grid gap-3">
          {items.map((item) => renderEnrollmentCard(item))}
        </div>
      </div>
    );
  };

  // ฟังก์ชันแสดงค่าธรรมเนียมแต่ละแบบ (Online / Onsite)
  const renderFeeRow = (label, fee, icon) => {
    const isFree = !fee || Number(fee) === 0;
    return (
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
          {icon}
          {label}
        </span>
        <span
          className={`font-bold text-sm ${
            isFree
              ? "text-green-600 dark:text-green-400"
              : "text-[#2C2D6D] dark:text-zinc-200"
          }`}
        >
          {isFree ? "ฟรี" : `${Number(fee).toLocaleString()} ฿`}
        </span>
      </div>
    );
  };

  return (
    <section className="min-h-screen bg-[#fcfaf5] dark:bg-zinc-950 py-12 px-4 relative transition-colors duration-300">
      {/* Floating Search Button */}
      <div className="fixed bottom-8 right-8 z-50">
        <button
          onClick={() => setIsModalOpen(true)}
          className="group flex items-center gap-3 bg-white dark:bg-zinc-900 border-2 border-[#AA832D] text-[#AA832D] hover:bg-[#AA832D] hover:text-white px-6 py-4 rounded-2xl shadow-2xl transition-all duration-300 transform hover:-translate-y-2 active:scale-95"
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
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <span className="font-bold">โครงการของฉัน</span>
        </button>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#AA832D] via-[#DFAE25] to-[#AA832D] mb-3 uppercase tracking-widest">
            Prize Med Academy
          </h1>
          <div className="h-1 w-24 bg-[#DFAE25] mx-auto mb-4 rounded-full"></div>
          <h2 className="text-xl text-[#2C2D6D] dark:text-indigo-400 mb-4 font-semibold">
            โครงการอบรมและสัมมนา
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-8 font-light">
            ระบบแพลตฟอร์มเพื่อบริหารจัดการงานด้านสุขภาพและบุคลากรการแพทย์
          </p>
        </div>

        {/* Grid Grid - Events Display */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {dataEvent.length > 0 ? (
            dataEvent.map((form) => {
              const statusInfo = getStatusDisplay(form.event_status);
              const isPublished = form.event_status === "published";
              return (
                <div
                  key={form.id}
                  onClick={() => handleCardClick(form)}
                  className={`group bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-[#DBBD40]/20 dark:border-white/10 overflow-hidden transition-all duration-300 transform 
                    hover:scale-[1.03] hover:shadow-xl dark:hover:shadow-zinc-950/50 
                    ${isPublished ? "cursor-pointer" : "cursor-default grayscale-[0.3] opacity-90"}`}
                >
                  {/* Card Header (Gradient Image Banner) */}
                  <div
                    className={`h-40 bg-gradient-to-br ${getGradientColor(form.id)} relative`}
                  >
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>

                    {/* Status Badge */}
                    <div className="absolute top-4 left-4">
                      <span
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold shadow-md uppercase tracking-wider ${statusInfo.style}`}
                      >
                        {statusInfo.label}
                      </span>
                    </div>

                    {/* Meeting Type Badge */}
                    <div className="absolute top-4 right-4">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-bold shadow-sm backdrop-blur-md border border-white/30 text-white uppercase 
                          ${
                            form.meeting_type === "online"
                              ? "bg-blue-500/80"
                              : form.meeting_type === "hybrid"
                                ? "bg-purple-600/80"
                                : "bg-green-600/80"
                          }`}
                      >
                        {form.meeting_type === "online" && "● Online"}
                        {form.meeting_type === "onsite" && "● On-site"}
                        {form.meeting_type === "hybrid" && "● Hybrid"}
                      </span>
                    </div>

                    {/* วิทยากร - แสดงทับแบนเนอร์มุมล่างซ้าย (ถ้ามี) */}
                    {form.event_lecturer && (
                      <div className="absolute bottom-3 left-4 right-4">
                        <span className="inline-flex items-center gap-1.5 max-w-full px-2.5 py-1 rounded-lg bg-black/30 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold">
                          <Mic size={12} className="shrink-0" />
                          <span className="truncate">
                            {form.event_lecturer}
                          </span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-6">
                    <h3 className="text-xl text-[#2C2D6D] dark:text-zinc-100 font-bold mb-4 line-clamp-2 min-h-[3.5rem] leading-snug group-hover:text-[#AA832D] dark:group-hover:text-[#DFAE25] transition-colors">
                      {form.event_name}
                    </h3>

                    <div className="space-y-3 mb-6">
                      {/* Date ข้อมูลวันจัดกิจกรรม */}
                      <div className="flex items-start text-gray-600 dark:text-gray-300 text-sm">
                        <div className="w-6 h-6 rounded-full bg-[#e8e9f2] dark:bg-zinc-800 flex items-center justify-center mr-3 mt-0.5 shrink-0 transition-colors">
                          <svg
                            className="w-3.5 h-3.5 text-[#2C2D6D] dark:text-indigo-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="font-semibold text-[#2C2D6D] dark:text-zinc-200">
                            วันจัดกิจกรรม
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {form.event_date || "Coming Soon"}
                          </p>
                        </div>
                      </div>

                      {/* Lecturer วิทยากร (แสดงเฉพาะเมื่อมีข้อมูล) */}
                      {form.event_lecturer && (
                        <div className="flex items-start text-gray-600 dark:text-gray-300 text-sm">
                          <div className="w-6 h-6 rounded-full bg-[#eef0fa] dark:bg-indigo-500/10 flex items-center justify-center mr-3 mt-0.5 shrink-0 transition-colors">
                            <Mic className="w-3.5 h-3.5 text-[#2C2D6D] dark:text-indigo-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-[#2C2D6D] dark:text-zinc-200">
                              วิทยากร
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                              {form.event_lecturer}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Deadline กำหนดเวลาลงทะเบียน */}
                      <div className="flex items-start text-gray-600 dark:text-gray-300 text-sm">
                        <div className="w-6 h-6 rounded-full bg-red-50 dark:bg-red-500/10 flex items-center justify-center mr-3 mt-0.5 shrink-0 transition-colors">
                          <svg
                            className="w-3.5 h-3.5 text-red-500 dark:text-red-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="font-semibold text-red-600 dark:text-red-400">
                            ลงทะเบียนได้ถึง
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {form.event_limit_regis || "-"}
                          </p>
                        </div>
                      </div>

                      {/* Venue/Meeting Info สถานที่จัดงาน */}
                      <div className="flex items-start text-gray-600 dark:text-gray-300 text-sm">
                        <div className="w-6 h-6 rounded-full bg-[#f5f0e1] dark:bg-amber-500/10 flex items-center justify-center mr-3 mt-0.5 shrink-0 transition-colors">
                          <svg
                            className="w-3.5 h-3.5 text-[#AA832D] dark:text-amber-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="font-semibold text-[#AA832D] dark:text-amber-500">
                            สถานที่ / ช่องทาง
                          </p>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {form.meeting_type === "online" && (
                              <p className="line-clamp-1">
                                {form.event_onlinemeet}
                              </p>
                            )}

                            {form.meeting_type === "onsite" && (
                              <p className="line-clamp-1">
                                {form.event_meeting}
                              </p>
                            )}

                            {form.meeting_type === "hybrid" && (
                              <div className="flex flex-col gap-0.5">
                                <p className="line-clamp-1">
                                  📍 {form.event_meeting}
                                </p>
                                <p className="line-clamp-1 text-blue-600 dark:text-blue-400 font-medium">
                                  💻 {form.event_onlinemeet}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Price อัตราค่าลงทะเบียน */}
                      <div className="flex items-start text-gray-600 dark:text-gray-300 text-sm pt-2">
                        <div className="w-8 h-8 rounded-full bg-[#fdf8e6] dark:bg-zinc-800 flex items-center justify-center mr-3 shrink-0 transition-colors">
                          <svg
                            className="w-4 h-4 text-[#DFAE25]"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-[#2C2D6D] dark:text-zinc-200 mb-1.5">
                            ค่าลงทะเบียน
                          </p>
                          <div className="space-y-1">
                            {(form.meeting_type === "online" ||
                              form.meeting_type === "hybrid") &&
                              renderFeeRow(
                                "Online",
                                form.online_fee,
                                <Laptop size={13} className="text-blue-500" />,
                              )}
                            {(form.meeting_type === "onsite" ||
                              form.meeting_type === "hybrid") &&
                              renderFeeRow(
                                "Onsite",
                                form.onsite_fee,
                                <MapPin size={13} className="text-green-500" />,
                              )}
                          </div>
                        </div>
                      </div>

                      {/* Score คะแนนที่ได้รับ */}
                      <div className="flex items-center text-gray-600 dark:text-gray-300 text-sm">
                        <div className="w-8 h-8 rounded-full bg-[#fdf8e6] dark:bg-zinc-800 flex items-center justify-center mr-3 shrink-0 transition-colors">
                          <Award className="w-4 h-4 text-[#AA832D] dark:text-amber-500" />
                        </div>
                        <div className="flex items-center justify-between flex-1">
                          <span className="font-semibold text-[#AA832D] dark:text-amber-500">
                            คะแนนที่ได้รับ
                          </span>
                          <span className="font-bold text-base text-[#2C2D6D] dark:text-zinc-200">
                            {Number(form.event_score || 0).toLocaleString()}
                            <span className="text-xs font-medium text-gray-400 ml-1">
                              คะแนน
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action Section */}
                    {isPublished && (
                      <div className="pt-4 border-t border-gray-100 dark:border-white/5 flex justify-end">
                        <span className="text-[#AA832D] dark:text-[#DFAE25] font-bold text-sm group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                          ลงทะเบียนเลย
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 7l5 5m0 0l-5 5m5-5H6"
                            />
                          </svg>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : isLoading ? (
            /* Loading State */
            <div className="col-span-full flex flex-col items-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border-2 border-dashed border-[#DBBD40]/30 dark:border-white/10 transition-colors">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#AA832D] dark:border-[#DFAE25] mb-4"></div>
              <p className="text-gray-400 dark:text-gray-500 font-medium">
                กำลังเตรียมข้อมูลกิจกรรม...
              </p>
            </div>
          ) : (
            /* ⭐ Empty / Error State — โหลดเสร็จแล้วแต่ไม่มีข้อมูล หรือดึงข้อมูลไม่สำเร็จ */
            <div className="col-span-full flex flex-col items-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border-2 border-dashed border-[#DBBD40]/30 dark:border-white/10 transition-colors">
              <Calendar
                size={44}
                className="text-gray-300 dark:text-zinc-700 mb-4"
              />
              <p className="text-gray-500 dark:text-gray-400 font-semibold">
                ยังไม่มีโครงการ
              </p>
              {fetchError && (
                <p className="text-xs text-gray-400 dark:text-gray-600 mt-1">
                  ไม่สามารถโหลดข้อมูลได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* หน้าต่างแสดงประวัติการลงทะเบียน (Modal) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-zinc-950 w-full max-w-7xl rounded-2xl border border-gray-100 dark:border-white/10 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-white/10 bg-white dark:bg-zinc-950">
              <div className="flex items-center gap-3">
                <ClipboardList
                  className="text-[#2C2D6D] dark:text-indigo-400"
                  size={24}
                />
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-wide">
                    กิจกรรมของฉัน
                  </h2>
                  <p className="text-sm text-gray-400 mt-0.5">
                    รายการลงทะเบียนทั้งหมดของคุณในระบบ
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              >
                <X size={22} />
              </button>
            </div>

            {/* ส่วนของ Menu Tabs ตัวคัดกรอง */}
            <div className="flex p-2 bg-gray-50 dark:bg-zinc-900 border-b border-gray-100 dark:border-white/10 gap-1 overflow-x-auto scrollbar-none">
              {[
                { id: "all", label: "ทั้งหมด", icon: <Layers size={16} /> },
                {
                  id: "upcoming",
                  label: "กำลังจะถึง",
                  icon: <Calendar size={16} />,
                },
                {
                  id: "pending",
                  label: "รอดำเนินการ",
                  icon: <Clock size={16} />,
                },
                {
                  id: "completed",
                  label: "เสร็จสิ้นกิจกรรม",
                  icon: <CheckCircle size={16} />,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? "bg-white dark:bg-zinc-950 text-[#AA832D] border border-gray-200/50 dark:border-white/5 shadow-sm"
                      : "text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      activeTab === tab.id
                        ? "bg-amber-50 dark:bg-amber-950/50 text-[#AA832D]"
                        : "bg-gray-200 dark:bg-zinc-800 text-gray-600 dark:text-gray-400"
                    }`}
                  >
                    {counts[tab.id]}
                  </span>
                </button>
              ))}
            </div>

            {/* ส่วน Content Area ข้อมูลด้านในสลับตาม Tab */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {!enroll || enroll.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  ไม่พบข้อมูลการลงทะเบียนของคุณในระบบ
                </div>
              ) : (
                <>
                  {/* แถบ: ทั้งหมด (แบ่งกลุ่มหัวข้อย่อยแบบแยกประเภทชัดเจน) */}
                  {activeTab === "all" && (
                    <div className="space-y-6">
                      {renderCategorySection(
                        "กำลังจะถึง",
                        categorizedEnrollments.upcoming,
                        <Calendar size={16} className="text-[#DFAE25]" />,
                      )}
                      {renderCategorySection(
                        "รอดำเนินการ (รอชำระเงิน)",
                        categorizedEnrollments.pending,
                        <Clock size={16} className="text-amber-500" />,
                      )}
                      {renderCategorySection(
                        "เสร็จสิ้นกิจกรรม",
                        categorizedEnrollments.completed,
                        <CheckCircle size={16} className="text-emerald-500" />,
                      )}
                    </div>
                  )}

                  {/* แถบ: กำลังจะถึง */}
                  {activeTab === "upcoming" && (
                    <div className="grid gap-2">
                      {categorizedEnrollments.upcoming.length > 0 ? (
                        categorizedEnrollments.upcoming.map((item) =>
                          renderEnrollmentCard(item),
                        )
                      ) : (
                        <p className="text-center py-12 text-gray-400 text-sm">
                          ไม่มีกิจกรรมที่กำลังจะถึงในขณะนี้
                        </p>
                      )}
                    </div>
                  )}

                  {/* แถบ: รอดำเนินการ */}
                  {activeTab === "pending" && (
                    <div className="grid gap-2">
                      {categorizedEnrollments.pending.length > 0 ? (
                        categorizedEnrollments.pending.map((item) =>
                          renderEnrollmentCard(item),
                        )
                      ) : (
                        <p className="text-center py-12 text-gray-400 text-sm">
                          ไม่มีรายการค้างชำระเงินหรือรอดำเนินการ
                        </p>
                      )}
                    </div>
                  )}

                  {/* แถบ: เสร็จสิ้นกิจกรรม */}
                  {activeTab === "completed" && (
                    <div className="grid gap-2">
                      {categorizedEnrollments.completed.length > 0 ? (
                        categorizedEnrollments.completed.map((item) =>
                          renderEnrollmentCard(item),
                        )
                      ) : (
                        <p className="text-center py-12 text-gray-400 text-sm">
                          ไม่มีประวัติกิจกรรมที่เสร็จสิ้นแล้ว
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer ของ Popup */}
            <div className="px-6 py-4 bg-gray-50 dark:bg-black/20 border-t border-gray-100 dark:border-white/10 flex justify-end">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 bg-gray-200 dark:bg-white/10 text-gray-800 dark:text-white rounded-xl hover:bg-gray-300 dark:hover:bg-white/20 transition text-sm font-semibold shadow-sm"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default HomeFrom;
