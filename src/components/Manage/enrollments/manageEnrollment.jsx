import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  manageEnrollments,
  updateEnrollmentStatus,
} from "../../../function/event";
import Swal from "sweetalert2";

function ManageEnrollments() {
  const location = useLocation();
  const navigate = useNavigate();
  const { items } = location.state || {};

  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(null);

  // จัดการตัวแปร Dark Mode
  const [darkMode, setDarkMode] = useState(() => {
    return (
      localStorage.getItem("theme") === "dark" ||
      (!("theme" in localStorage) &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  useEffect(() => {
    if (!items?.event_id) {
      Swal.fire({
        title: "ข้อผิดพลาด",
        text: "ไม่พบข้อมูลโครงการ",
        icon: "error",
        background: darkMode ? "#09090b" : "#FFFFFF", // ปรับเป็น Zinc 950
        color: darkMode ? "#f4f4f5" : "#0F172A", // ปรับเป็น Zinc 100
      });
      navigate(-1);
      return;
    }
    fetchData();
  }, [items]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await manageEnrollments(items.event_id);
      if (res.data.success) {
        setEnrollments(res.data.data);
      }
    } catch (error) {
      console.error(error);
      // Swal.fire({
      //   title: "Error",
      //   text: "โหลดข้อมูลไม่สำเร็จ",
      //   icon: "error",
      //   background: darkMode ? "#09090b" : "#FFFFFF",
      //   color: darkMode ? "#f4f4f5" : "#0F172A",
      // });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (enrollmentId, newStatus) => {
    try {
      let rejectionReason = "";

      if (newStatus === "rejected") {
        const { value: text, isConfirmed } = await Swal.fire({
          title: "ระบุเหตุผลที่ปฏิเสธ",
          input: "textarea",
          inputPlaceholder: "เช่น รูปสลิปไม่ชัดเจน, ยอดเงินไม่ถูกต้อง...",
          showCancelButton: true,
          confirmButtonColor: "#2C2D6D",
          confirmButtonText: "ยืนยันการปฏิเสธ",
          cancelButtonText: "ยกเลิก",
          background: darkMode ? "#09090b" : "#FFFFFF",
          color: darkMode ? "#f4f4f5" : "#0F172A",
          inputValidator: (value) => {
            if (!value) return "กรุณากรอกเหตุผลก่อนยืนยัน";
          },
        });
        if (!isConfirmed) return;
        rejectionReason = text;
      } else {
        const result = await Swal.fire({
          title: `ยืนยันการเปลี่ยนสถานะ?`,
          text: `คุณต้องการปรับสถานะเป็น "${newStatus === "confirmed" ? "อนุมัติแล้ว" : "รอตรวจสอบ"}"`,
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#2C2D6D",
          cancelButtonColor: "#AA832D",
          confirmButtonText: "ยืนยัน",
          cancelButtonText: "ยกเลิก",
          background: darkMode ? "#09090b" : "#FFFFFF",
          color: darkMode ? "#f4f4f5" : "#0F172A",
        });
        if (!result.isConfirmed) return;
      }

      const res = await updateEnrollmentStatus({
        enrollment_id: enrollmentId,
        payment_status: newStatus,
        remark: rejectionReason,
      });

      if (res.data.success) {
        Swal.fire({
          title: "สำเร็จ!",
          text: "อัปเดตสถานะเรียบร้อยแล้ว",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
          background: darkMode ? "#09090b" : "#FFFFFF",
          color: darkMode ? "#f4f4f5" : "#0F172A",
        });
        fetchData();
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: "ไม่สามารถอัปเดตสถานะได้",
        icon: "error",
        background: darkMode ? "#09090b" : "#FFFFFF",
        color: darkMode ? "#f4f4f5" : "#0F172A",
      });
    }
  };

  const renderStatusSelector = (row) => {
    const statusStyles = {
      pending:
        "bg-[#F9F7F2] text-[#AA832D] border-[#DBBD40]/30 focus:ring-[#AA832D]/20 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-500/30",
      confirmed:
        "bg-emerald-50 text-emerald-700 border-emerald-200 focus:ring-emerald-500/20 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-500/30",
      rejected:
        "bg-rose-50 text-rose-700 border-rose-200 focus:ring-rose-500/20 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-500/30",
    };

    return (
      <div className="flex flex-col items-center gap-2">
        <div className="relative inline-block w-full max-w-[150px]">
          <select
            value={row.payment_status}
            onChange={(e) =>
              handleStatusChange(row.enrollment_id, e.target.value)
            }
            className={`appearance-none w-full px-4 py-2 pr-10 rounded-xl border text-[12px] font-bold cursor-pointer transition-all outline-none focus:ring-4 shadow-sm ${
              statusStyles[row.payment_status] || statusStyles.pending
            }`}
          >
            <option
              value="pending"
              className="dark:bg-zinc-800 dark:text-zinc-200"
            >
              🕒 รอตรวจสอบ
            </option>
            <option
              value="confirmed"
              className="dark:bg-zinc-800 dark:text-zinc-200"
            >
              ✅ อนุมัติแล้ว
            </option>
            <option
              value="rejected"
              className="dark:bg-zinc-800 dark:text-zinc-200"
            >
              ❌ ปฏิเสธ
            </option>
          </select>
          <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none opacity-60">
            <svg
              className="w-4 h-4 text-current"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
        {row.payment_status === "rejected" && row.remark && (
          <div
            className="text-[10px] text-rose-500 dark:text-rose-400 font-medium max-w-[140px] truncate italic"
            title={row.remark}
          >
            เหตุผล: {row.remark}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-6 md:p-10 bg-[#F8FAFC] dark:bg-zinc-950 min-h-screen font-sans transition-colors duration-300">
      {/* Modal View Image ในรูปแบบ Zinc Theme */}
      {selectedImg && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 dark:bg-black/90 p-4 backdrop-blur-md cursor-zoom-out"
          onClick={() => setSelectedImg(null)}
        >
          <div
            className="relative max-w-4xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute -top-10 right-0 text-white hover:text-rose-400 font-bold text-sm transition-colors cursor-pointer bg-zinc-900/50 px-3 py-1 rounded-lg"
              onClick={() => setSelectedImg(null)}
            >
              ปิดหน้าต่าง [X]
            </button>
            <img
              src={selectedImg}
              alt="Slip Full"
              className="max-h-[85vh] rounded-2xl shadow-2xl object-contain border-4 border-white/10"
            />
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Toggle Theme Button */}
        <div className="flex justify-end mb-4">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-800 font-bold text-xs shadow-sm hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all cursor-pointer"
          >
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>
        </div>

        {/* Header Section */}
        <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-8 mb-8 shadow-xl shadow-slate-200/60 dark:shadow-none border border-slate-100 dark:border-zinc-800/50 flex flex-col md:flex-row justify-between items-center gap-6 transition-all">
          <div className="text-center md:text-left">
            <h1 className="text-3xl font-black text-[#2C2D6D] dark:text-zinc-100 tracking-tight">
              {items?.event_name}
            </h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-3">
              <span className="bg-[#2C2D6D] dark:bg-zinc-800 text-white px-3 py-1 rounded-lg text-xs font-bold shadow-sm border dark:border-zinc-700">
                ID: {items?.event_id}
              </span>
              <span className="bg-[#F9F7F2] dark:bg-zinc-800/60 text-[#AA832D] dark:text-amber-400 border border-[#DBBD40]/20 dark:border-amber-500/20 px-3 py-1 rounded-lg text-xs font-bold shadow-sm">
                🗓️ {items?.event_date}
              </span>
            </div>
          </div>
          <div className="bg-gradient-to-br from-[#2C2D6D] to-[#2D3C90] dark:from-zinc-800 dark:to-zinc-900 px-10 py-4 rounded-3xl shadow-2xl shadow-indigo-900/20 dark:shadow-none border-b-4 border-[#1c1d45] dark:border-zinc-950">
            <p className="text-[#DFAE25] dark:text-amber-400 text-xs font-black uppercase tracking-[0.2em] text-center mb-1">
              ผู้สมัครทั้งหมด
            </p>
            <p className="text-white text-3xl font-black text-center">
              {enrollments.length}{" "}
              <span className="text-sm font-light text-indigo-200 dark:text-zinc-400">
                ราย
              </span>
            </p>
          </div>
        </div>

        {/* Table Section */}
        <div className="bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-zinc-800/50 overflow-hidden transition-all">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#2C2D6D] dark:bg-zinc-950">
                  <th className="px-8 py-6 text-[12px] font-bold text-indigo-100 dark:text-zinc-400 uppercase tracking-[0.15em]">
                    ข้อมูลการสมัคร
                  </th>
                  <th className="px-8 py-6 text-[12px] font-bold text-indigo-100 dark:text-zinc-400 uppercase tracking-[0.15em]">
                    รายชื่อผู้สมัคร
                  </th>
                  <th className="px-8 py-6 text-[12px] font-bold text-indigo-100 dark:text-zinc-400 uppercase tracking-[0.15em] text-center">
                    หลักฐานการเงิน
                  </th>
                  <th className="px-8 py-6 text-[12px] font-bold text-indigo-100 dark:text-zinc-400 uppercase tracking-[0.15em] text-center">
                    สถานะสิทธิ์
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="text-center py-24">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-10 h-10 border-4 border-[#AA832D] dark:border-zinc-500 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-slate-400 dark:text-zinc-500 font-bold italic">
                          กำลังดึงข้อมูลผู้เข้าร่วม...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : enrollments.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="text-center py-16 text-slate-400 dark:text-zinc-500 font-medium"
                    >
                      📭 ยังไม่มีผู้สมัครในโครงการนี้
                    </td>
                  </tr>
                ) : (
                  enrollments.map((row) => (
                    <tr
                      key={row.enrollment_id}
                      className="hover:bg-[#F9F7F2]/40 dark:hover:bg-zinc-800/30 transition-all group"
                    >
                      <td className="px-8 py-6">
                        <div className="text-sm font-black text-[#2C2D6D] dark:text-zinc-400">
                          #{row.enrollment_id}
                        </div>
                        <div className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium mt-1">
                          ลงทะเบียน:{" "}
                          {row.enrollmentAT
                            ? new Date(row.enrollmentAT).toLocaleDateString(
                                "th-TH",
                              )
                            : "-"}
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="text-base font-bold text-slate-800 dark:text-zinc-200">
                          {`${row.prefix || ""} ${row.fullname || ""}`}
                        </div>
                        <div className="flex flex-wrap gap-2 mt-1">
                          <span className="text-[11px] bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-slate-600 dark:text-zinc-300 font-medium">
                            📞 {row.phone || "-"}
                          </span>
                          <span className="text-[11px] bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-slate-600 dark:text-zinc-300 font-medium">
                            ✉️ {row.email || "-"}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex justify-center">
                          {row.slip_url ? (
                            <div
                              className="relative w-20 h-24 bg-slate-200 dark:bg-zinc-800 rounded-2xl overflow-hidden border-4 border-white dark:border-zinc-900 shadow-lg cursor-pointer hover:scale-110 hover:rotate-2 transition-all duration-300 group/slip"
                              onClick={() => setSelectedImg(row.slip_url)}
                            >
                              <img
                                src={row.slip_url}
                                alt="slip"
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-[#2C2D6D]/40 opacity-0 group-hover/slip:opacity-100 flex items-center justify-center transition-opacity">
                                <span className="text-white text-[10px] font-bold">
                                  ขยายรูป
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="w-20 h-24 bg-slate-50 dark:bg-zinc-900/30 rounded-2xl border-2 border-dashed border-slate-200 dark:border-zinc-800 flex flex-col items-center justify-center opacity-50">
                              <span className="text-[10px] text-slate-400 dark:text-zinc-600 font-bold tracking-tighter">
                                NO SLIP
                              </span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center">
                        {renderStatusSelector(row)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManageEnrollments;
