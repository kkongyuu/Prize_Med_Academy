import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ArrowLeft,
  Send,
  ClipboardCheck,
  User,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext"; // ปรับ path ตามจริงของโครงการคุณนะครับ
import { collectEvaluation } from "../../../function/event"; // ปรับ path ตามจริงของโครงการคุณนะครับ

function Evaluation_form() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const evaluation = location.state?.evaluation || null;
  const [gender, setGender] = useState("");
  const [licenseId, setLicenseId] = useState("");
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    if (!evaluation) {
      Swal.fire({
        icon: "warning",
        title: "ไม่พบข้อมูลแบบประเมิน",
        text: "กรุณาเลือกแบบประเมินจากหน้ารายการ",
        confirmButtonColor: "#2C2D6D",
      }).then(() => {
        navigate(-1);
      });
      return;
    }
  }, [evaluation, navigate]);

  if (!evaluation) return null;

  const questions = evaluation.evaluation_form?.items || [];
  const eventInfo = evaluation.eventDetails || {};

  // ฟังก์ชันสำหรับบันทึกการเปลี่ยนแปลงเมื่อผู้ใช้ตอบคำถาม
  const handleAnswerChange = (questionNo, value) => {
    setAnswers((prev) => ({
      ...prev,
      [questionNo]: value,
    }));
  };

  // ฟังก์ชันส่งแบบประเมิน
  const handleSubmit = async (e) => {
    e.preventDefault();

    // ตรวจสอบข้อมูลผู้ใช้งานเพิ่มเติม (เพศ และ เลขใบประกอบวิชาชีพ)
    if (!gender) {
      Swal.fire({
        icon: "error",
        title: "ข้อมูลไม่ครบถ้วน",
        text: "กรุณาเลือกเพศของคุณ",
        confirmButtonColor: "#2C2D6D",
      });
      return;
    }

    if (!licenseId.trim()) {
      Swal.fire({
        icon: "error",
        title: "ข้อมูลไม่ครบถ้วน",
        text: "กรุณากรอกเลขใบประกอบวิชาชีพ",
        confirmButtonColor: "#2C2D6D",
      });
      return;
    }

    // ค้นหาคำถามทั้งหมดที่เป็นประเภท "score" (ที่ต้องบังคับตอบ)
    const requiredScoreQuestions = questions.filter(
      (item) => item.type === "score",
    );

    // ตรวจสอบว่าคำถามประเภท score ถูกตอบครบทุกข้อไหม
    const isAllScoreAnswered = requiredScoreQuestions.every(
      (item) => answers[item.no] !== undefined && answers[item.no] !== "",
    );

    if (!isAllScoreAnswered) {
      Swal.fire({
        icon: "error",
        title: "ทำแบบประเมินไม่ครบ",
        text: "กรุณาเลือกคะแนนประเมินให้ครบทุกข้อก่อนส่งแบบประเมิน",
        confirmButtonColor: "#2C2D6D",
      });
      return;
    }

    // จัดการแปลงข้อมูลที่จะถูกส่งไปหลังบ้าน (Payload)
    const payload = {
      evaluation_id: evaluation.evaluation_id,
      event_id: evaluation.event_id,
      user_id: user?.user_id || "UNKNOWN",
      full_name: `${user?.first_name || ""} ${user?.last_name || ""}`.trim(),
      gender: gender,
      email: user?.email_address || "UNKNOWN",
      license_number: licenseId,
      evaluation_form: questions.map((item) => ({
        question_no: parseInt(item.no),
        answer: answers[item.no] !== undefined ? answers[item.no] : "",
      })),
    };

    console.log("Submitting Evaluation Data:", payload);
    try {
      // แสดง Loading ระหว่างส่งข้อมูล
      Swal.fire({
        title: "กำลังส่งข้อมูล...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      // ยิง API ไปที่หลังบ้าน (เปลี่ยน URL เป็นของระบบคุณเอง)
      const response = await collectEvaluation(payload);

      if (response.data.success) {
        // ปิด Loading และแสดงแจ้งเตือนสำเร็จ
        Swal.fire({
          icon: "success",
          title: "ส่งแบบประเมินสำเร็จ",
          text: response.data.message || "ขอบพระคุณสำหรับความคิดเห็นของท่าน",
          confirmButtonColor: "#2C2D6D",
        }).then(() => {
          navigate(-1);
        });
      }
    } catch (error) {
      // จัดการ Error ที่ส่งมาจากหลังบ้าน เช่น 400 (เคยประเมินไปแล้ว) หรือ 500 (Server พัง)
      const errorMessage =
        error.response?.data?.message || "เกิดข้อผิดพลาดในการส่งข้อมูล";

      Swal.fire({
        icon: "error",
        title: "ไม่สามารถส่งแบบประเมินได้",
        text: errorMessage,
        confirmButtonColor: "#2C2D6D",
      });
    }
  };

  return (
    <section className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-3xl mx-auto bg-white dark:bg-zinc-900 shadow-2xl shadow-indigo-900/5 dark:shadow-black/40 rounded-[2rem] overflow-hidden border border-gray-100 dark:border-zinc-800 transition-colors duration-300">
        {/* Header - Navy & Gold Theme */}
        <div className="bg-[#2C2D6D] dark:bg-[#1E1F4B] py-8 px-10 border-b-4 border-[#AA832D] flex items-center justify-between transition-colors duration-300">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-slate-300 hover:text-white text-base font-medium mb-3 transition-colors"
            >
              <ArrowLeft size={18} /> ย้อนกลับ
            </button>
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">
              แบบประเมินโครงการ
            </h2>
            <p className="text-slate-300 dark:text-zinc-400 text-base md:text-lg mt-1.5 font-medium">
              {eventInfo.event_name || "กำลังโหลดข้อมูล..."}
            </p>
          </div>
          <ClipboardCheck
            className="text-[#AA832D] hidden sm:block"
            size={54}
          />
        </div>

        {/* 🌟 กล่องคำอธิบายแบบประเมิน (ขยายฟอนต์เป็น text-base) */}
        <div className="bg-slate-50 dark:bg-zinc-800/20 px-10 py-5 border-b border-gray-100 dark:border-zinc-800/60">
          <p className="text-base text-gray-700 dark:text-zinc-300 font-medium leading-relaxed">
            <span className="font-bold text-[#2C2D6D] dark:text-zinc-200">
              คำอธิบาย:{" "}
            </span>
            ขอให้ผู้ตอบแบบประเมิน
            เพื่อให้การดำเนินโครงการเป็นไปตามวัตถุประสงค์และเพื่อเป็นประโยชน์ในการนำไปใช้ต่อไป
          </p>
        </div>

        {/* 📅 รายละเอียดโครงการแบบ Column (ขยายฟอนต์หัวข้อและเนื้อหา) */}
        <div className="bg-amber-50/20 dark:bg-zinc-800/10 px-10 py-6 border-b border-gray-100 dark:border-zinc-800 transition-colors">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-base md:text-lg">
            {/* คอลัมน์ที่ 1: วิทยากร / ผู้จัดโครงการ */}
            <div className="space-y-1">
              <div className="text-sm font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                วิทยากร / ผู้จัดโครงการ
              </div>
              <p className="font-extrabold text-gray-900 dark:text-zinc-200 text-xl leading-snug">
                {eventInfo.organizer_name || "-"}
              </p>
            </div>

            {/* คอลัมน์ที่ 2: วันที่จัดโครงการ */}
            <div className="space-y-1 md:border-l md:border-slate-200/60 dark:md:border-zinc-800 md:pl-6">
              <div className="text-sm font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                วันที่จัดโครงการ
              </div>
              <p className="font-extrabold text-gray-800 dark:text-zinc-200 text-xl leading-snug">
                {eventInfo.event_date || "-"}
              </p>
            </div>
          </div>
        </div>

        {/* 👤 ส่วนบน: ข้อมูลของ User และฟิลด์กรอกข้อมูลเพิ่มเติม */}
        <div className="p-8 pb-4 space-y-6">
          {/* ข้อมูลพื้นฐานจากระบบ */}
          <div className="bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800/80 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-5">
            <div className="relative">
              <img
                src={
                  user?.imageURL ||
                  "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"
                }
                alt="User Profile"
                className="w-20 h-20 rounded-full object-cover border-2 border-[#2C2D6D] dark:border-zinc-600 bg-white"
              />
              {user?.role && (
                <span className="absolute bottom-0 right-0 bg-[#AA832D] text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
                  {user.role}
                </span>
              )}
            </div>

            <div className="flex-1 text-center sm:text-left space-y-2">
              <div className="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                ข้อมูลผู้ให้การประเมิน
              </div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-zinc-200 flex items-center justify-center sm:justify-start gap-1.5">
                <User size={20} className="text-[#2C2D6D] dark:text-zinc-400" />
                {user?.first_name || "ไม่ระบุชื่อ"} {user?.last_name || ""}
              </h3>
              <p className="text-base text-gray-500 dark:text-zinc-400 flex items-center justify-center sm:justify-start gap-1.5">
                <Mail size={16} />
                {user?.email_address || "ไม่มีข้อมูลอีเมล"}
              </p>
            </div>
          </div>

          {/* ฟิลด์เพิ่มเติม: เลือกเพศ & เลขใบประกอบวิชาชีพ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* เลือกเพศ */}
            <div className="space-y-2">
              <label className="text-base font-bold text-gray-700 dark:text-zinc-300 flex items-center gap-1">
                เพศสภาพ <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {["ชาย", "หญิง"].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-3 px-5 rounded-xl text-base font-bold border-2 transition-all duration-200
                      ${
                        gender === g
                          ? "bg-[#2C2D6D] border-[#2C2D6D] text-white dark:bg-[#373985] dark:border-[#373985]"
                          : "bg-white border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-600"
                      }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* เลขใบประกอบวิชาชีพ */}
            <div className="space-y-2">
              <label className="text-base font-bold text-gray-700 dark:text-zinc-300 flex items-center gap-1.5">
                <ShieldCheck size={18} className="text-slate-400" />
                เลขใบประกอบวิชาชีพ <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={licenseId}
                onChange={(e) => setLicenseId(e.target.value)}
                placeholder="กรุณากรอกเลขใบประกอบวิชาชีพ"
                className="w-full py-3 px-4 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-800 dark:text-zinc-200 placeholder-slate-400 text-base focus:outline-none focus:ring-2 focus:ring-[#2C2D6D] dark:focus:ring-[#373985] focus:border-transparent transition-all"
              />
            </div>
          </div>
        </div>

        <hr className="mx-8 border-dashed border-slate-200 dark:border-zinc-800" />

        {/* 📝 ส่วนล่าง: ฟอร์มแบบประเมิน */}
        <form onSubmit={handleSubmit} className="p-8 md:p-10 pt-4 space-y-8">
          {questions.map((item, index) => (
            <div
              key={item.no}
              className="p-6 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-800 transition-all duration-200"
            >
              <h4 className="text-lg font-bold text-gray-800 dark:text-zinc-200 mb-5 leading-relaxed">
                {index + 1}. {item.question}
                {item.type === "score" && (
                  <span className="text-red-500 ml-1">*</span>
                )}
                {item.type === "text" && (
                  <span className="text-slate-400 text-sm font-normal ml-2">
                    (ไม่บังคับกรอก)
                  </span>
                )}
              </h4>

              {/* คำถามแบบเลือกคะแนน (Score) */}
              {item.type === "score" && (
                <div className="pt-4 pb-2">
                  <div className="flex justify-between items-center max-w-md mx-auto sm:mx-0 px-2">
                    {[1, 2, 3, 4, 5].map((score) => (
                      <label
                        key={score}
                        className="flex flex-col items-center gap-4 cursor-pointer group select-none relative"
                      >
                        <input
                          type="radio"
                          name={`question_${item.no}`}
                          value={score}
                          checked={answers[item.no] == score}
                          onChange={() => handleAnswerChange(item.no, score)}
                          className="sr-only"
                        />
                        <span
                          className={`text-lg font-black transition-all duration-200 
                            ${
                              answers[item.no] == score
                                ? "text-[#2C2D6D] dark:text-[#5356FF] scale-125"
                                : "text-slate-400 group-hover:text-slate-600 dark:text-zinc-500 dark:group-hover:text-zinc-300"
                            }`}
                        >
                          {score}
                        </span>
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200
                            ${
                              answers[item.no] == score
                                ? "border-[#2C2D6D] bg-[#2C2D6D] dark:border-[#5356FF] dark:bg-[#5356FF] scale-110 shadow-md shadow-indigo-900/20"
                                : "border-slate-300 bg-white group-hover:border-slate-400 dark:border-zinc-600 dark:bg-zinc-900 dark:group-hover:border-zinc-500"
                            }`}
                        >
                          {answers[item.no] == score && (
                            <div className="w-2.5 h-2.5 rounded-full bg-white" />
                          )}
                        </div>
                        {(score === 1 || score === 5) && (
                          <span className="absolute -bottom-6 text-xs font-medium text-slate-400 dark:text-zinc-500 whitespace-nowrap">
                            {score === 1 ? "น้อยที่สุด" : "มากที่สุด"}
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                  <div className="h-4"></div>
                </div>
              )}

              {/* คำถามแบบเติมข้อความ (Text) */}
              {item.type === "text" && (
                <textarea
                  rows={4}
                  value={answers[item.no] || ""}
                  onChange={(e) => handleAnswerChange(item.no, e.target.value)}
                  placeholder="พิมพ์ข้อเสนอแนะหรือความคิดเห็นของคุณที่นี่..."
                  className="w-full p-4 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-800 dark:text-zinc-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2C2D6D] dark:focus:ring-[#373985] focus:border-transparent transition-all  text-base"
                />
              )}
            </div>
          ))}

          {/* ปุ่มบันทึกข้อมูล */}
          <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-end">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-3 rounded-xl text-base font-bold border-2 border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 text-center transition-all"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl text-base font-bold text-white bg-[#2C2D6D] dark:bg-[#373985] hover:bg-[#1E1F4B] dark:hover:bg-[#2C2D6D] shadow-lg shadow-indigo-900/10 dark:shadow-black/30 transition-all transform active:scale-[0.98]"
            >
              <Send size={18} />
              ส่งแบบประเมิน
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Evaluation_form;
