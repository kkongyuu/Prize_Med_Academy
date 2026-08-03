import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getEvaluation,
  DeleteEvaluation,
  getEvaluationResults,
} from "../../../function/event";
import Swal from "sweetalert2";
import {
  X,
  Layers,
  Calendar,
  Clock,
  CheckCircle,
  BarChart3, // 👈 เพิ่มตัวนี้เข้าไป
  Users, // 👈 เพิ่มตัวนี้เข้าไปสำหรับใช้กับการ์ดสรุปจำนวนคน
} from "lucide-react";

function Manage_evaluations() {
  const navigate = useNavigate();
  const [dataEvent, setDataEvent] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false); // State สำหรับควบคุมการเปิด/ปิด Popup
  const [loading, setLoading] = useState(true);
  const [evaluationData, setEvaluationData] = useState([]);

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
    navigate("/manage/add_evaluation"); // ปรับ path ตามจริงของคุณ
  };

  const handleAddEvent = () => {
    navigate("/manage/add_event"); // ปรับ path ตามจริงของคุณ
  };

  const handleEdit = (evaluation) => {
    navigate(`/manage/edit_evaluation`, { state: { evaluation } }); // ปรับ path ตามจริงของคุณ
  };

  const handleDelete = async (id, eventName) => {
    Swal.fire({
      title: "ยืนยันการลบ?",
      text: `คุณต้องการลบแบบประเมินของโครงการ "${eventName}" ใช่หรือไม่?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "ใช่, ลบเลย!",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          // สมมติว่าใช้ deleteEvent หรือสร้างฟังก์ชันลบแบบประเมินโดยเฉพาะ
          const res = await DeleteEvaluation(id);
          Swal.fire("ลบสำเร็จ!", "ลบข้อมูลแบบประเมินเรียบร้อยแล้ว.", "success");
          fetchEvents(); //โหลดข้อมูลใหม่หลังจากลบ
        } catch (error) {
          Swal.fire("ล้มเหลว", "ไม่สามารถลบข้อมูลได้", "error");
        }
      }
    });
  };

  // กรองข้อมูลด้วย Search Term (ค้นหาจากชื่อโครงการ หรือ ID แบบประเมิน)
  const filteredData = dataEvent.filter((item) => {
    const eventName = item.eventDetails?.event_name || "";
    const evalId = item.evaluation_id || "";
    return (
      eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evalId.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  // ฟังก์ชันแปลง Format วันที่ให้จัดเจนและสวยงาม
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleViewEvaluation = async (item) => {
    try {
      const payload = {
        evaluation_id: item.evaluation_id,
        event_id: item.event_id || item.eventDetails?.event_id,
      };

      console.log("Payload for fetching evaluation results:", payload);
      const res = await getEvaluationResults(payload);
      console.log("Evaluation results from API:", res.data);

      if (res.data && res.data.success) {
        // ทำการเซ็ตข้อมูลลง State เพื่อส่งต่อให้ตารางกราฟทำงาน
        setEvaluationData(res.data.data);
        setIsModalOpen(true);
      }
    } catch (error) {
      console.error("Failed to fetch evaluation results:", error);
    }
  };

  return (
    <section className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 py-10 px-4 sm:px-6 lg:px-8 font-noto transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-10 gap-6">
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

        {/* Content Section (Cards Grid) */}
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-20">
            {filteredData.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-100 dark:border-zinc-800 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group relative overflow-hidden"
              >
                {/* ID Tag */}
                <div className="absolute top-0 right-0 bg-[#2C2D6D]/10 dark:bg-zinc-800 text-[#2C2D6D] dark:text-zinc-300 font-mono text-xs px-3 py-1 rounded-bl-xl font-bold">
                  ID: {item.evaluation_id}
                </div>

                <div>
                  {/* Badge & Type */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2.5 py-1 text-xs font-bold rounded-md bg-amber-100 dark:bg-amber-950/50 text-[#AA832D] dark:text-amber-400 uppercase">
                      {item.eventDetails?.meeting_type || "onsite"}
                    </span>
                    <span className="text-xs text-gray-400 dark:text-zinc-500">
                      สร้างเมื่อ: {formatDate(item.createAT)}
                    </span>
                  </div>

                  {/* Event Name */}
                  <h3 className="text-xl font-bold text-gray-900 dark:text-zinc-100 mb-2 line-clamp-2 pr-16">
                    {item.eventDetails?.event_name || "ไม่ระบุชื่อโครงการ"}
                  </h3>

                  {/* Organizer */}
                  <p className="text-sm text-gray-500 dark:text-zinc-400 mb-4 flex items-start gap-1">
                    <span className="shrink-0">🏢</span>
                    <span className="line-clamp-1">
                      {item.eventDetails?.organizer_name}
                    </span>
                  </p>

                  <hr className="border-gray-100 dark:border-zinc-800 my-3" />

                  {/* Details / Stats */}
                  <div className="grid grid-cols-2 gap-4 my-2 text-sm">
                    <div className="bg-gray-50 dark:bg-zinc-800/50 p-2.5 rounded-xl">
                      <span className="text-gray-400 dark:text-zinc-500 block text-xs">
                        จำนวนข้อคำถาม
                      </span>
                      <span className="text-lg font-black text-[#2C2D6D] dark:text-zinc-200">
                        {item.evaluation_form?.total_questions || 0} ข้อ
                      </span>
                    </div>
                    <div className="bg-gray-50 dark:bg-zinc-800/50 p-2.5 rounded-xl">
                      <span className="text-gray-400 dark:text-zinc-500 block text-xs">
                        กำหนดจัดงาน
                      </span>
                      <span className="text-xs font-bold text-gray-600 dark:text-zinc-300 line-clamp-1 mt-1">
                        {item.eventDetails?.event_date?.replace(
                          "วันพฤหัสบดี-ศุกร์ ที่ ",
                          "",
                        ) || "-"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t border-gray-100 dark:border-zinc-800">
                  <button
                    onClick={() => handleViewEvaluation(item)} // อย่าลืมเปลี่ยนฟังก์ชันให้ตรงกับที่คุณใช้จริงนะครับ
                    className="flex items-center gap-1.5 px-4 py-2 bg-blue-50 hover:bg-blue-600 dark:bg-blue-950/30 dark:hover:bg-blue-900 text-blue-600 hover:text-white dark:text-blue-400 rounded-xl text-sm font-bold transition-all"
                  >
                    📊 ผลการประเมิน
                  </button>

                  <button
                    onClick={() => handleEdit(item)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-[#2C2D6D] dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-700 hover:text-white dark:text-zinc-300 dark:hover:text-white rounded-xl text-sm font-bold transition-all"
                  >
                    ✏️ แก้ไข
                  </button>

                  <button
                    onClick={() =>
                      handleDelete(
                        item.evaluation_id,
                        item.eventDetails?.event_name,
                      )
                    }
                    className="flex items-center gap-1.5 px-4 py-2 bg-red-50 hover:bg-red-600 dark:bg-red-950/30 dark:hover:bg-red-900 text-red-600 hover:text-white dark:text-red-400 rounded-xl text-sm font-bold transition-all"
                  >
                    🗑️ ลบ
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Floating Action Button & Menu */}
        <div className="fixed bottom-12 right-12 flex flex-col items-end gap-4 z-50">
          {isMenuOpen && (
            <div className="flex flex-col items-end gap-3 mb-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <button
                onClick={() => {
                  handleAddEvaluation();
                  setIsMenuOpen(false);
                }}
                className="flex items-center gap-3 bg-white dark:bg-zinc-900 text-[#2C2D6D] dark:text-zinc-200 px-6 py-3 rounded-xl shadow-lg hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all border border-gray-200 dark:border-zinc-800 group/item"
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
              </button>

              {/* <button
                onClick={() => {
                  handleAddEvent();
                  setIsMenuOpen(false);
                }}
                className="flex items-center gap-3 bg-white dark:bg-zinc-900 text-[#2C2D6D] dark:text-zinc-200 px-6 py-3 rounded-xl shadow-lg hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all border border-gray-200 dark:border-zinc-800 group/item"
              >
                <span className="font-bold">สร้างโครงการใหม่</span>
                <div className="bg-[#2C2D6D] dark:bg-zinc-800 text-white dark:text-zinc-200 p-1.5 rounded-lg group-hover/item:scale-110 transition-transform">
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
              </button> */}
            </div>
          )}

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={`flex items-center gap-4 bg-gradient-to-r from-[#2C2D6D] to-[#2D3C90] dark:from-zinc-900 dark:to-zinc-800 text-[#DFAE25] dark:text-amber-400 px-8 py-5 rounded-2xl shadow-[0_15px_40px_rgba(44,45,109,0.3)] dark:shadow-[0_15px_40px_rgba(0,0,0,0.6)] transition-all duration-300 transform hover:-translate-y-2 active:scale-95 border-b-4 border-[#1c1d45] dark:border-zinc-950 ${isMenuOpen ? "rotate-0" : ""}`}
          >
            <div
              className={`bg-[#DFAE25] dark:bg-amber-500 text-[#2C2D6D] dark:text-zinc-950 p-1.5 rounded-lg transition-transform duration-500 ${isMenuOpen ? "rotate-45" : ""}`}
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

      {isModalOpen &&
        (() => {
          // --- [LOGIC ZONE] คำนวณหาคะแนนและดึงข้อความคำถามจริง ---
          const stats = (() => {
            if (!evaluationData || evaluationData.length === 0) return null;

            // 1. ดึงข้อมูลคำถามจริงจากรูปเล่มแบบฟอร์มต้นฉบับ (formSource ตัวแรก)
            const rawQuestions =
              evaluationData[0]?.formSource?.evaluation_form?.items || [];

            // จัดกลุ่มโครงสร้างเก็บคะแนนรายข้อตามที่ถูกส่งมาจริง
            const questionSummary = {};
            const textComments = []; // เก็บข้อเสนอแนะ (คำถามประเภท text)

            rawQuestions.forEach((q) => {
              if (q.type === "score") {
                questionSummary[q.no] = {
                  question_text: q.question,
                  totalScore: 0,
                  count: 0,
                };
              }
            });

            let maleCount = 0;
            let femaleCount = 0;

            // 2. วนลูปข้อมูลคำตอบของผู้ประเมินทุกคน (11 ชุดตัวอย่าง)
            evaluationData.forEach((userResponse) => {
              if (userResponse.gender === "ชาย") maleCount++;
              if (userResponse.gender === "หญิง") femaleCount++;

              if (Array.isArray(userResponse.evaluation_form)) {
                userResponse.evaluation_form.forEach((ansItem) => {
                  const qNo = ansItem.question_no;
                  const ansValue = ansItem.answer;

                  // จัดการกลุ่มคะแนน (Type: Score)
                  if (
                    questionSummary[qNo] &&
                    ansValue !== "--" &&
                    !isNaN(ansValue)
                  ) {
                    questionSummary[qNo].totalScore += Number(ansValue);
                    questionSummary[qNo].count += 1;
                  }

                  // จัดการกลุ่มข้อเสนอแนะที่เป็นข้อความ (Type: Text)
                  // ตรวจสอบว่าเป็นคำถามข้อ 5 (หรือข้อที่เป็น Text) และผู้ใช้พิมพ์ข้อมูลเข้ามาจริง
                  if (qNo === 5 && ansValue && ansValue !== "--") {
                    textComments.push({
                      userName: userResponse.full_name || "ผู้ไม่ประสงค์ออกนาม",
                      gender: userResponse.gender,
                      text: ansValue,
                    });
                  }
                });
              }
            });

            // แปลงผลรวมออกมาเป็นค่าเฉลี่ยเพื่อนำไปทำกราฟแท่ง
            const charts = Object.keys(questionSummary).map((qNo) => {
              const target = questionSummary[qNo];
              const avg =
                target.count > 0
                  ? (target.totalScore / target.count).toFixed(2)
                  : "0.00";
              return {
                question_no: qNo,
                label: target.question_text,
                average: Number(avg),
                respondents: target.count,
              };
            });

            return {
              total: evaluationData.length,
              male: maleCount,
              female: femaleCount,
              charts,
              textComments,
            };
          })();

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
              <div className="bg-white dark:bg-zinc-950 w-full max-w-5xl rounded-2xl border border-gray-100 dark:border-white/10 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
                {/* Modal Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-white/10 bg-white dark:bg-zinc-950">
                  <div className="flex items-center gap-3">
                    <BarChart3
                      className="text-[#2C2D6D] dark:text-indigo-400"
                      size={24}
                    />
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-wide">
                        แดชบอร์ดสรุปผลการประเมินกิจกรรม
                      </h2>
                      <p className="text-sm text-gray-400 mt-0.5">
                        รหัสฟอร์ม: {evaluationData[0]?.evaluation_id} |
                        รหัสกิจกรรม: {evaluationData[0]?.event_id}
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

                {/* Modal Content Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50 dark:bg-zinc-900/40">
                  {!stats ? (
                    <div className="text-center py-12 text-gray-400">
                      ไม่พบข้อมูลหรืออยู่ระหว่างประมวลผลคำตอบแบบประเมิน
                    </div>
                  ) : (
                    <>
                      {/* ส่วนที่ 1: การ์ดตัวเลขสรุปภาพรวมผู้ตอบแบบสอบถาม */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white dark:bg-zinc-950 p-5 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm flex items-center gap-4">
                          <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-[#2C2D6D] dark:text-indigo-400">
                            <Users size={22} />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                              ผู้ส่งฟอร์มทั้งหมด
                            </p>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">
                              {stats.total}{" "}
                              <span className="text-sm font-normal text-gray-400">
                                ราย
                              </span>
                            </h3>
                          </div>
                        </div>

                        <div className="bg-white dark:bg-zinc-950 p-5 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm flex items-center gap-4">
                          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
                            <span className="text-sm font-bold">ชาย</span>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                              สัดส่วนเพศชาย
                            </p>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">
                              {stats.male}{" "}
                              <span className="text-sm font-normal text-gray-400">
                                คน
                              </span>
                            </h3>
                          </div>
                        </div>

                        <div className="bg-white dark:bg-zinc-950 p-5 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm flex items-center gap-4">
                          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
                            <span className="text-sm font-bold">หญิง</span>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                              สัดส่วนเพศหญิง
                            </p>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">
                              {stats.female}{" "}
                              <span className="text-sm font-normal text-gray-400">
                                คน
                              </span>
                            </h3>
                          </div>
                        </div>
                      </div>

                      {/* ส่วนที่ 2: กราฟแท่ง (Bar Charts) แสดงผลคะแนนเฉลี่ยรายข้อ */}
                      <div className="bg-white dark:bg-zinc-950 p-6 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm space-y-6">
                        <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-100 dark:border-white/5 pb-3">
                          📊 สรุปคะแนนเฉลี่ยจำแนกตามหัวข้อประเมิน (คะแนนเต็ม
                          5.00)
                        </h4>

                        <div className="space-y-6">
                          {stats.charts.map((item) => {
                            // หาอัตราส่วนเปอร์เซ็นต์ความกว้างความยาวแถบกราฟ (คะแนนเฉลี่ย / 5) * 100
                            const barWidth = (item.average / 5) * 100;

                            return (
                              <div key={item.question_no} className="space-y-2">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-sm gap-1">
                                  <span className="font-semibold text-gray-800 dark:text-zinc-200 line-clamp-2">
                                    ข้อ {item.question_no}: {item.label}
                                  </span>
                                  <span className="text-xs text-gray-400 whitespace-nowrap bg-gray-50 dark:bg-zinc-900 px-2.5 py-1 rounded-lg border border-gray-100 dark:border-white/5">
                                    ผู้ตอบ {item.respondents} คน • คะแนนเฉลี่ย:{" "}
                                    <strong className="text-base font-bold text-[#2C2D6D] dark:text-indigo-400">
                                      {item.average.toFixed(2)}
                                    </strong>
                                  </span>
                                </div>

                                {/* แท่งความครอบคลุมกราฟ */}
                                <div className="w-full h-4 bg-gray-100 dark:bg-zinc-800 rounded-full overflow-hidden relative shadow-inner">
                                  <div
                                    className="h-full bg-gradient-to-r from-[#2C2D6D] to-indigo-500 dark:from-indigo-600 dark:to-purple-500 rounded-full transition-all duration-1000 ease-out"
                                    style={{ width: `${barWidth}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* ส่วนที่ 3: รายงานข้อเสนอแนะเพิ่มเติม (Text Type คำถามข้อ 5) */}
                      <div className="bg-white dark:bg-zinc-950 p-6 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm space-y-4">
                        <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          💬 ข้อเสนอแนะเพิ่มเติมจากผู้ทำแบบประเมิน
                        </h4>

                        {stats.textComments.length === 0 ? (
                          <p className="text-sm text-gray-400 py-4 text-center bg-gray-50/50 dark:bg-zinc-900/20 rounded-xl">
                            ไม่มีข้อเสนอแนะในกิจกรรมนี้
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[250px] overflow-y-auto pr-1">
                            {stats.textComments.map((comment, idx) => (
                              <div
                                key={idx}
                                className="p-4 rounded-xl bg-gray-50 dark:bg-zinc-900 border border-gray-100 dark:border-white/5 space-y-1"
                              >
                                <p className="text-sm text-gray-700 dark:text-zinc-300 italic font-medium">
                                  "{comment.text}"
                                </p>
                                <div className="flex items-center gap-2 text-xs text-gray-400 pt-1">
                                  <span className="font-semibold">
                                    {comment.userName}
                                  </span>
                                  <span>•</span>
                                  <span>เพศ: {comment.gender}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Modal Footer */}
                <div className="px-6 py-4 bg-gray-50 dark:bg-black/20 border-t border-gray-100 dark:border-white/10 flex justify-end">
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 bg-gray-200 dark:bg-white/10 text-gray-800 dark:text-white rounded-xl hover:bg-gray-300 dark:hover:bg-white/20 transition text-sm font-semibold shadow-sm"
                  >
                    ปิดหน้าต่างรายงาน
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
    </section>
  );
}

export default Manage_evaluations;
