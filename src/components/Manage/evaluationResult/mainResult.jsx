import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getEvaluation } from "../../../function/event";
import Swal from "sweetalert2";

function Evaluations_Result() {
  const navigate = useNavigate();
  const [dataEvent, setDataEvent] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // ฟังก์ชันดึงข้อมูล
  const fetchEvents = async () => {
    try {
      setLoading(true);
      console.log("manage Evaluation page.");

      const response = await getEvaluation();
      console.log("Response จาก API เต็มๆ:", response);
      const apiData = response.data?.data || response.data;

      if (apiData && Array.isArray(apiData)) {
        setDataEvent(apiData);
        console.log("เซ็ตข้อมูลลง State สำเร็จ:", apiData);
      } else {
        console.warn("ข้อมูลที่ส่งกลับมาไม่ใช่ Array หรือไม่มีข้อมูล");
      }
    } catch (error) {
      console.error("Failed to fetch evaluations:", error);
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด",
        text:
          error.response?.data?.message || "ไม่สามารถดึงข้อมูลแบบประเมินได้",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // ฟังก์ชันสำหรับการจัดการ Actions ต่างๆ
  const handleAddEvaluation = () => {
    navigate("/manage/add_evaluation");
  };

  // ฟังก์ชันไปหน้าดูผลการประเมิน
  const handleViewResult = (evaluationId) => {
    navigate(`/manage/evaluation_report/${evaluationId}`); // ปรับ path ตามจริงของคุณ
  };

  // กรองข้อมูลด้วย Search Term
  const filteredData = dataEvent.filter((item) => {
    const eventName = item.eventDetails?.event_name || "";
    const evalId = item.evaluation_id || "";
    return (
      eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evalId.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  // ฟังก์ชันแปลง Format วันที่
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <section className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 py-10 px-4 sm:px-6 lg:px-8 font-noto transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-6">
          <div>
            <h1 className="text-4xl font-black text-[#2C2D6D] dark:text-zinc-100 tracking-tight transition-colors">
              การจัดการ{" "}
              <span className="text-[#AA832D] dark:text-amber-500">
                แบบประเมิน
              </span>
            </h1>
            <div className="h-1.5 w-20 bg-[#DFAE25] dark:bg-amber-500 mt-2 rounded-full"></div>
            <p className="text-gray-500 dark:text-zinc-400 mt-3 font-medium text-lg transition-colors">
              ระบบบริหารจัดการข้อมูลแบบประเมินและตรวจสอบรายชื่อ
            </p>
          </div>

          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="ค้นหาชื่อโครงการ หรือรหัส..."
              className="block w-full pl-12 pr-4 py-3 text-lg border border-gray-300 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-100 shadow-sm focus:ring-2 focus:ring-[#AA832D] dark:focus:ring-amber-500 focus:outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <span className="absolute left-4 top-3.5 text-xl text-gray-400 dark:text-zinc-500">
              🔍
            </span>
          </div>
        </div>

        {/* Content Section (List Table View) */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2C2D6D] dark:border-amber-500"></div>
            <p className="text-gray-500 dark:text-zinc-400 mt-4">
              กำลังโหลดข้อมูล...
            </p>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
            <p className="text-gray-400 dark:text-zinc-500 text-xl">
              ไม่พบข้อมูลแบบประเมินที่ค้นหา
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm overflow-hidden mb-20">
            {/* Desktop Table Header */}
            <div className="hidden md:grid grid-cols-12 gap-4 bg-gray-50 dark:bg-zinc-800/60 p-4 border-b border-gray-200 dark:border-zinc-800 text-sm font-bold text-gray-600 dark:text-zinc-300">
              <div className="col-span-2">รหัสแบบประเมิน</div>
              <div className="col-span-5">ชื่อโครงการ / ผู้จัดงาน</div>
              <div className="col-span-1 text-center">ประเภท</div>
              <div className="col-span-1 text-center">จำนวนข้อถาม</div>
              <div className="col-span-1 text-center">วันที่สร้าง</div>
              <div className="col-span-2 text-center">การจัดการ</div>
            </div>

            {/* List Rows */}
            <div className="divide-y divide-gray-100 dark:divide-zinc-800">
              {filteredData.map((item) => (
                <div
                  key={item.id || item.evaluation_id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 p-5 md:p-4 items-center hover:bg-gray-50/80 dark:hover:bg-zinc-800/30 transition-colors"
                >
                  {/* ID Column */}
                  <div className="col-span-1 md:col-span-2 flex md:block justify-between items-center">
                    <span className="md:hidden text-xs font-bold text-gray-400 dark:text-zinc-500">
                      รหัส:
                    </span>
                    <span className="font-mono text-sm font-bold text-[#2C2D6D] dark:text-zinc-300 bg-[#2C2D6D]/5 dark:bg-zinc-800 px-2.5 py-1 rounded-lg">
                      {item.evaluation_id}
                    </span>
                  </div>

                  {/* Event Name & Organizer Column */}
                  <div className="col-span-1 md:col-span-5">
                    <h3 className="text-base font-bold text-gray-900 dark:text-zinc-100 line-clamp-2 md:line-clamp-1">
                      {item.eventDetails?.event_name || "ไม่ระบุชื่อโครงการ"}
                    </h3>
                    <p className="text-xs text-gray-400 dark:text-zinc-500 mt-1 flex items-center gap-1">
                      🏢{" "}
                      <span className="line-clamp-1">
                        {item.eventDetails?.organizer_name || "-"}
                      </span>
                    </p>
                  </div>

                  {/* Meeting Type Column */}
                  <div className="col-span-1 md:col-span-1 flex md:justify-center items-center justify-between">
                    <span className="md:hidden text-xs font-bold text-gray-400 dark:text-zinc-500">
                      ประเภท:
                    </span>
                    <span className="px-2 py-0.5 text-xs font-bold rounded-md bg-amber-100 dark:bg-amber-950/50 text-[#AA832D] dark:text-amber-400 uppercase">
                      {item.eventDetails?.meeting_type || "onsite"}
                    </span>
                  </div>

                  {/* Total Questions Column */}
                  <div className="col-span-1 md:col-span-1 flex md:justify-center items-center justify-between">
                    <span className="md:hidden text-xs font-bold text-gray-400 dark:text-zinc-500">
                      จำนวนคำถาม:
                    </span>
                    <span className="text-sm font-bold text-gray-700 dark:text-zinc-300">
                      {item.evaluation_form?.total_questions || 0} ข้อ
                    </span>
                  </div>

                  {/* Date Created Column */}
                  <div className="col-span-1 md:col-span-1 flex md:justify-center items-center justify-between">
                    <span className="md:hidden text-xs font-bold text-gray-400 dark:text-zinc-500">
                      สร้างเมื่อ:
                    </span>
                    <span className="text-xs text-gray-500 dark:text-zinc-400">
                      {formatDate(item.createAT)}
                    </span>
                  </div>

                  {/* Actions Column */}
                  <div className="col-span-1 md:col-span-2 flex items-center justify-end md:justify-center pt-4 md:pt-0 border-t border-gray-100 dark:border-zinc-800 md:border-0">
                    {/* เหลือเฉพาะปุ่มดูผลประเมิน */}
                    <button
                      onClick={() => handleViewResult(item.evaluation_id)}
                      className="w-full md:w-auto flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-600 dark:bg-emerald-950/30 dark:hover:bg-emerald-800 text-emerald-600 hover:text-white dark:text-emerald-400 dark:hover:text-white rounded-xl text-sm font-bold transition-all shadow-sm"
                    >
                      📊 ดูผลประเมิน
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default Evaluations_Result;
