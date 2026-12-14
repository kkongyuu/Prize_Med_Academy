import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import { useAuth } from "../../../context/AuthContext";
import { getEvaluation } from "../../../function/event";
// นำเข้าไอคอนเพื่อความสวยงามและเข้าใจง่าย
import { ClipboardCheck, Calendar, MapPin, ArrowRight } from "lucide-react";

// แจ้งเตือนเบาๆ มุมขวาล่าง (toast) ไม่บังหน้าจอ ใช้เมื่อดึงแบบประเมินไม่ได้ (API มีปัญหา/ไม่มีข้อมูล)
// ไม่ใช้ modal และไม่ใช้ไอคอนผิดพลาด เพื่อไม่ให้ผู้ใช้ตกใจ
const showNoEvaluationToast = () => {
  Swal.fire({
    toast: true,
    position: "bottom-end",
    icon: "info",
    title: "ยังไม่มีแบบประเมินในตอนนี้",
    showConfirmButton: false,
    timer: 4000,
    timerProgressBar: true,
  });
};

function List_Evaluation() {
  const navigate = useNavigate();

  // สร้าง State สำหรับเก็บข้อมูลแบบประเมินที่กรองแล้ว
  const [completedEvaluations, setCompletedEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);

  const { enroll, evaluations } = useAuth();
  useEffect(() => {
    const fetchEvaluations = async () => {
      try {
        setLoading(true);
        const res = await getEvaluation();
        console.log("Evaluations data from API:", res.data?.data);
        if (res.data && res.data.data) {
          console.log(
            "Filtering evaluations for user's completed and paid events...",
          );
          console.log("Raw evaluations data:", res.data.data);
          console.log("User enroll data:", enroll);
          console.log("User evaluations from context:", evaluations);

          // 1. ดึงเฉพาะ event_id ที่ผู้ใช้ลงทะเบียน "และชำระเงินเสร็จสิ้นแล้ว" เท่านั้น
          const userPaidEventIds = Array.isArray(enroll)
            ? enroll
                .filter((e) => e.payment_status === "confirmed") // กรองเอาเฉพาะรายการที่จ่ายเงินสำเร็จ
                .map((e) => e.event_id) // ดึงมาเฉพาะรหัส event_id
            : [];

          console.log("User's completed payment event IDs:", userPaidEventIds);

          // 2. ทำการกรองแบบประเมินทั้งหมด (res.data.data)
          const filtered = res.data.data.filter((item) => {
            // เงื่อนไขที่ 1: สถานะกิจกรรมในแบบประเมินต้องเป็น "completed"
            const isCompleted = item.eventDetails?.event_status === "completed";

            // เงื่อนไขที่ 2: event_id ต้องตรงกับกิจกรรมที่ user ลงทะเบียนและ "จ่ายเงินสำเร็จแล้ว"
            const isUserRegisteredAndPaid = userPaidEventIds.includes(
              item.event_id,
            );

            // ต้องผ่านทั้ง 2 เงื่อนไข
            return isCompleted && isUserRegisteredAndPaid;
          });

          console.log(
            "Filtered evaluations for this user (Paid only):",
            filtered,
          );
          setCompletedEvaluations(filtered);
        } else {
          // API ตอบกลับมาแต่ไม่มีข้อมูลแบบประเมิน
          setCompletedEvaluations([]);
          showNoEvaluationToast();
        }
      } catch (error) {
        // API มีปัญหา/ดึงข้อมูลไม่ได้: เก็บรายละเอียดไว้ใน console สำหรับนักพัฒนา
        // ส่วนผู้ใช้เห็นแค่ข้อความเบาๆ มุมขวาล่าง และหน้าแสดงสถานะ "ยังไม่มีแบบประเมิน"
        console.error("Error fetching evaluations:", error);
        setCompletedEvaluations([]);
        showNoEvaluationToast();
      } finally {
        setLoading(false);
      }
    };

    fetchEvaluations();
  }, [enroll]);

  return (
    <section className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-900 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-3xl mx-auto bg-white dark:bg-zinc-900 shadow-2xl shadow-indigo-900/10 dark:shadow-black/40 rounded-[2rem] overflow-hidden border border-gray-50 dark:border-zinc-800 transition-colors duration-300">
        {/* Header - Navy & Gold Theme (ยังคงเอกลักษณ์เดิมแต่ปรับ border ใน dark mode) */}
        <div className="bg-[#2C2D6D] dark:bg-[#1E1F4B] py-8 px-10 border-b-4 border-[#AA832D] flex items-center justify-between transition-colors duration-300">
          <div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              แบบประเมินโครงการ
            </h2>
            <p className="text-slate-300 dark:text-zinc-400 text-sm mt-1">
              โปรดเลือกโครงการที่สิ้นสุดแล้วเพื่อทำแบบประเมินหลังการอบรม
            </p>
          </div>
          <ClipboardCheck
            className="text-[#DFAE25] hidden sm:block"
            size={40}
          />
        </div>

        {/* Content Section */}
        <div className="p-6 md:p-10 space-y-4">
          {loading ? (
            <div className="text-center py-10 text-slate-500 dark:text-zinc-400 font-medium">
              กำลังโหลดข้อมูล...
            </div>
          ) : completedEvaluations.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-zinc-800 rounded-2xl bg-slate-50 dark:bg-zinc-900/50 transition-colors duration-300">
              <ClipboardCheck
                className="mx-auto text-slate-300 dark:text-zinc-700 mb-3"
                size={48}
              />
              <p className="text-slate-500 dark:text-zinc-300 font-semibold text-lg">
                ยังไม่มีแบบประเมินที่เปิดให้ทำในขณะนี้
              </p>
              <p className="text-slate-400 dark:text-zinc-500 text-sm mt-1">
                ระบบจะแสดงแบบประเมินเฉพาะโครงการที่สิ้นสุดกิจกรรมแล้วเท่านั้น
              </p>
            </div>
          ) : (
            completedEvaluations.map((item) => {
              // ⭐️ เช็กว่าผู้ใช้เคยทำแบบประเมินนี้ไปแล้วหรือยังจาก Auth Context
              const isAlreadyEvaluated = Array.isArray(evaluations)
                ? evaluations.some(
                    (e) => e.evaluation_id === item.evaluation_id,
                  )
                : false;

              return (
                <div
                  key={item.id}
                  className="group p-5 md:p-6 bg-white dark:bg-zinc-900/50 border border-slate-100 dark:border-zinc-800/80 rounded-2xl shadow-sm hover:shadow-md hover:border-[#DBBD40]/40 dark:hover:border-[#DBBD40]/60 transition-all duration-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                >
                  <div className="space-y-2 flex-1">
                    {/* สถานะการเปิดระบบ / ทำแล้ว */}
                    {isAlreadyEvaluated ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700">
                        <span className="w-2 h-2 bg-slate-400 dark:bg-zinc-500 rounded-full" />
                        ประเมินเรียบร้อยแล้ว
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/50">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        เปิดระบบประเมิน
                      </span>
                    )}

                    <h3 className="text-lg font-bold text-[#2C2D6D] dark:text-zinc-100 leading-snug group-hover:text-[#AA832D] dark:group-hover:text-[#DBBD40] transition-colors line-clamp-2">
                      {item.eventDetails?.event_name || "ไม่ระบุชื่อโครงการ"}
                    </h3>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs text-slate-500 dark:text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {item.eventDetails?.event_date || "-"}
                      </span>
                      <span className="flex items-center gap-1 capitalize">
                        <MapPin size={14} />
                        {item.eventDetails?.meeting_type || "Online/Onsite"}
                      </span>
                    </div>
                  </div>

                  {/* ⭐️ สลับปุ่มและข้อความตามเงื่อนไขการประเมิน */}
                  {isAlreadyEvaluated ? (
                    <button
                      disabled
                      className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-slate-400 dark:text-zinc-500 bg-slate-100 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-800 cursor-not-allowed transition-all"
                    >
                      ทำแบบประเมินแล้ว
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        navigate(`/Form_evaluation`, {
                          state: { evaluation: item },
                        })
                      }
                      className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-[#2C2D6D] dark:bg-[#373985] hover:bg-[#1E1F4B] dark:hover:bg-[#2C2D6D] shadow-md transition-all group-hover:translate-x-0.5"
                    >
                      ทำแบบประเมิน
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}

export default List_Evaluation;
