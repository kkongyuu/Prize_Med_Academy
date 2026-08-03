import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getEvent, refreshAccessToken } from "../../../function/event";
// สมมติว่าคุณเก็บฟังก์ชันยิง API ไว้ที่นี่ (ปรับ path ตามจริง)
import { createEvaluation } from "../../../function/event";
import Swal from "sweetalert2";

function Add_evaluation() {
  const navigate = useNavigate();
  const [dataEvent, setDataEvent] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [loading, setLoading] = useState(false);

  // สเตตสำหรับเก็บหัวข้อคำถามในแบบประเมิน (Default มีให้ 1 ข้อ)
  const [questions, setQuestions] = useState([
    { id: Date.now(), question_text: "", type: "score" }, // type: 'score' (1-5) หรือ 'text' (ความคิดเห็น)
  ]);

  // ดึงข้อมูลโครงการทั้งหมดเพื่อนำมาใส่ใน Dropdown ให้เลือก
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        await refreshAccessToken();
        const events = await getEvent();
        if (events.success && events.data) {
          // เลือกเฉพาะโครงการที่สถานะยัง "เปิด" หรือทั้งหมดตามต้องการ
          setDataEvent(events.data);
        }
      } catch (error) {
        console.error("Failed to fetch events:", error);
        Swal.fire("เกิดข้อผิดพลาด", "ไม่สามารถดึงข้อมูลโครงการได้", "error");
      }
    };
    fetchEvents();
  }, []);

  // ฟังก์ชันเพิ่มข้อคำถามใหม่
  const handleAddQuestion = () => {
    setQuestions([
      ...questions,
      { id: Date.now(), question_text: "", type: "score" },
    ]);
  };

  // ฟังก์ชันลบข้อคำถาม
  const handleRemoveQuestion = (id) => {
    if (questions.length === 1) {
      Swal.fire("แจ้งเตือน", "ต้องมีหัวข้อประเมินอย่างน้อย 1 ข้อ", "warning");
      return;
    }
    setQuestions(questions.filter((q) => q.id !== id));
  };

  // ฟังก์ชันอัปเดตข้อมูลในแต่ละข้อคำถาม
  const handleQuestionChange = (id, field, value) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, [field]: value } : q)),
    );
  };

  // ฟังก์ชันบันทึกข้อมูล (Submitไปยัง API)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedEventId) {
      Swal.fire(
        "คำเตือน",
        "กรุณาเลือกโครงการที่ต้องการสร้างแบบประเมิน",
        "warning",
      );
      return;
    }

    // ตรวจสอบว่ากรอกหัวข้อคำถามครบไหม
    const hasEmptyQuestion = questions.some((q) => !q.question_text.trim());
    if (hasEmptyQuestion) {
      Swal.fire("คำเตือน", "กรุณากรอกหัวข้อคำถามประเมินให้ครบถ้วน", "warning");
      return;
    }

    // เตรียมโครงสร้าง Data ตามที่ API กำหนด
    const payload = {
      event_id: selectedEventId,
      evaluation_form_data: {
        total_questions: questions.length,
        items: questions.map((q, index) => ({
          no: index + 1,
          question: q.question_text,
          type: q.type,
        })),
      },
    };

    Swal.fire({
      title: "ยืนยันการสร้างแบบประเมิน?",
      text: "ระบบจะเปิดใช้งานแบบประเมินนี้สำหรับโครงการที่เลือก",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#2C2D6D",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "ยืนยันบันทึก",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          setLoading(true);

          // โค้ดส่งข้อมูลไปยังหลังบ้านของคุณ (ตัวอย่าง)
          const res = await createEvaluation(payload);

          // จำลองการหน่วงเวลาและการทำงานของ API
          console.log("Payload ส่งไป API:", payload);

          Swal.fire({
            title: "สร้างแบบประเมินสำเร็จ!",
            text: "ระบบได้ทำการบันทึกฟอร์มประเมินเรียบร้อยแล้ว",
            icon: "success",
            timer: 2000,
            showConfirmButton: false,
          });

          // สำเร็จแล้วให้เด้งกลับไปหน้าหลักการจัดการ
          navigate("/manage");
        } catch (error) {
          console.error(error);
          Swal.fire("เกิดข้อผิดพลาด!", "ไม่สามารถสร้างแบบประเมินได้", "error");
        } finally {
          setLoading(false);
        }
      }
    });
  };

  return (
    <section className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 py-10 px-4 sm:px-6 lg:px-8 font-noto transition-colors">
      <div className="max-w-3xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-black text-[#2C2D6D] dark:text-slate-100 tracking-tight">
            สร้าง{" "}
            <span className="text-[#AA832D] dark:text-[#DFAE25]">
              แบบประเมินโครงการ
            </span>
          </h1>
          <div className="h-1.5 w-20 bg-[#DFAE25] mt-2 rounded-full"></div>
          <p className="text-gray-500 dark:text-zinc-400 mt-3 font-medium text-lg">
            กำหนดหัวข้อและข้อคำถามสำหรับประเมินผลความพึงพอใจของโครงการ
          </p>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* ส่วนเลือกโครงการ */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl shadow-xl shadow-slate-200/60 dark:shadow-black/30 border border-gray-100 dark:border-zinc-800 transition-colors">
            <label className="block text-lg font-bold text-[#2C2D6D] dark:text-slate-100 mb-3">
              📍 เลือกโครงการที่ต้องการจัดทำแบบประเมิน{" "}
              <span className="text-rose-500 dark:text-rose-400">*</span>
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="block w-full px-4 py-3 text-base border border-gray-300 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-800 shadow-sm focus:ring-2 focus:ring-[#AA832D] dark:focus:ring-[#DFAE25] focus:outline-none transition-all font-semibold text-gray-700 dark:text-zinc-100"
              required
            >
              <option value="">-- กรุณาเลือกโครงการ --</option>
              {dataEvent.map((event) => (
                <option key={event.id} value={event.event_id}>
                  [{event.event_id}] {event.event_name} (
                  {event.event_status || "ไม่ระบุสถานะ"})
                </option>
              ))}
            </select>
          </div>

          {/* ส่วนจัดการหัวข้อคำถาม */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl shadow-xl shadow-slate-200/60 dark:shadow-black/30 border border-gray-100 dark:border-zinc-800 space-y-4 transition-colors">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-zinc-800 pb-4">
              <h2 className="text-xl font-extrabold text-[#2C2D6D] dark:text-slate-100">
                📝 รายการข้อคำถามประเมินผล
              </h2>
              <button
                type="button"
                onClick={handleAddQuestion}
                className="bg-[#2C2D6D] dark:bg-[#DFAE25] text-[#DFAE25] dark:text-[#2C2D6D] hover:bg-[#1c1d45] dark:hover:bg-[#c99f22] px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-md flex items-center gap-1"
              >
                ➕ เพิ่มคำถาม
              </button>
            </div>

            {/* วนลูปแสดงฟิลด์คำถาม */}
            <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
              {questions.map((q, index) => (
                <div
                  key={q.id}
                  className="p-4 bg-slate-50 dark:bg-zinc-800 rounded-2xl border border-gray-200 dark:border-zinc-700 flex flex-col md:flex-row gap-3 items-start md:items-center relative group transition-colors"
                >
                  <div className="flex items-center gap-2 w-full md:w-auto">
                    <span className="bg-[#AA832D] dark:bg-[#DFAE25] text-white dark:text-zinc-900 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold shrink-0">
                      {index + 1}
                    </span>
                    <select
                      value={q.type}
                      onChange={(e) =>
                        handleQuestionChange(q.id, "type", e.target.value)
                      }
                      className="px-2 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-900 text-xs font-bold text-gray-600 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#AA832D] dark:focus:ring-[#DFAE25]"
                    >
                      <option value="score">คะแนน (1-5)</option>
                      <option value="text">ข้อความ/ข้อเสนอแนะ</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    placeholder="ระบุหัวข้อคำถามประเมิน... (เช่น ความพึงพอใจต่อวิทยากร)"
                    value={q.question_text}
                    onChange={(e) =>
                      handleQuestionChange(
                        q.id,
                        "question_text",
                        e.target.value,
                      )
                    }
                    className="block flex-1 w-full px-3 py-2 text-sm border border-gray-300 dark:border-zinc-600 rounded-xl bg-white dark:bg-zinc-900 text-gray-800 dark:text-zinc-100 placeholder-gray-400 dark:placeholder-zinc-500 focus:ring-2 focus:ring-[#AA832D] dark:focus:ring-[#DFAE25] focus:outline-none transition-all"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => handleRemoveQuestion(q.id)}
                    className="text-rose-500 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/10 p-2 rounded-xl transition-colors md:self-center self-end"
                    title="ลบคำถามนี้"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* ปุ่มควบคุมด้านล่างฟอร์ม */}
          <div className="flex gap-4 justify-end">
            <button
              type="button"
              onClick={() => navigate("/manage")}
              className="bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-zinc-200 hover:bg-gray-50 dark:hover:bg-zinc-800 px-6 py-3 rounded-xl font-bold transition-all"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-[#2C2D6D] to-[#2D3C90] dark:from-[#DFAE25] dark:to-[#c99f22] text-[#DFAE25] dark:text-[#2C2D6D] px-8 py-3 rounded-xl font-black shadow-lg hover:shadow-xl transition-all border-b-4 border-[#1c1d45] dark:border-[#a8801b] disabled:opacity-50"
            >
              {loading ? "กำลังบันทึก..." : "💾 บันทึกแบบประเมิน"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Add_evaluation;
