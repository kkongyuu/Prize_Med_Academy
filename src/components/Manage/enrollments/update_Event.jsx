import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { updateEvent } from "../../../function/event";
import Swal from "sweetalert2";

function Update_Event() {
  const navigate = useNavigate();
  const location = useLocation();
  const { items } = location.state || {};

  const [formData, setFormData] = useState({
    event_name: items?.event_name || "",
    organizer_name: items?.organizer_name || "",
    event_lecturer: items?.event_lecturer || "",
    event_description: items?.event_description || "",
    event_date: items?.event_date || "",
    event_limit_regis: items?.event_limit_regis || "",
    event_meeting: items?.event_meeting || "",
    event_onlinemeet: items?.event_onlinemeet || "",
    event_link: items?.event_link || "", // ⭐ เพิ่ม
    online_fee: items?.online_fee ?? "", // ⭐ เปลี่ยนจาก event_fee
    onsite_fee: items?.onsite_fee ?? "", // ⭐ เพิ่ม
    event_score: items?.event_score ?? "", // ⭐ เพิ่ม
    meeting_type: items?.meeting_type || "",
    event_status: items?.event_status || "draft",
    image_url: items?.image_url || "",
  });

  // 1. ตรวจสอบสถานะ Dark Mode จากระบบ หรือ LocalStorage
  const [darkMode, setDarkMode] = useState(() => {
    return (
      localStorage.getItem("theme") === "dark" ||
      (!("theme" in localStorage) &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  });

  // 2. ซิงก์คลาส 'dark' ไปยังระดับ Document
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
    if (!items) {
      Swal.fire({
        icon: "error",
        title: "ไม่พบข้อมูล",
        text: "กรุณาเลือกกิจกรรมที่ต้องการแก้ไขใหม่",
        background: darkMode ? "#09090b" : "#FFFFFF", // #09090b คือสีของ zinc-950
        color: darkMode ? "#f4f4f5" : "#0F172A",
      });
      navigate(-1);
    }
  }, [items, navigate, darkMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateEvent(items.event_id, formData);

      Swal.fire({
        icon: "success",
        title: "อัปเดตกิจกรรมสำเร็จ",
        text: "ข้อมูลถูกแก้ไขเรียบร้อยแล้ว",
        timer: 2000,
        showConfirmButton: false,
        background: darkMode ? "#09090b" : "#FFFFFF", // #09090b คือสีของ zinc-950
        color: darkMode ? "#f4f4f5" : "#0F172A",
      });
      navigate(-1);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด",
        text: "ไม่สามารถอัปเดตข้อมูลได้",
        background: darkMode ? "#09090b" : "#FFFFFF",
        color: darkMode ? "#f4f4f5" : "#0F172A",
      });
    }
  };

  // 3. ปรับ Class ของ Input และ Label ให้ใช้กลุ่มสี Zinc-950 และสไตล์ที่แมตช์กัน
  const inputClass =
    "w-full px-4 py-2.5 border border-gray-200 dark:border-zinc-800 rounded-xl focus:ring-2 focus:ring-[#DBBD40] dark:focus:ring-zinc-700 focus:border-[#AA832D] dark:focus:border-zinc-600 outline-none transition-all bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-100 shadow-sm";
  const labelClass =
    "block text-sm font-bold text-[#2C2D6D] dark:text-zinc-300 mb-1.5 ml-1";

  return (
    // เปลี่ยนพื้นหลังหลักของหน้าเป็น dark:bg-zinc-950 ตามสั่งเลยครับ!
    <section className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-3xl mx-auto bg-white dark:bg-zinc-900 shadow-2xl shadow-zinc-950/10 dark:shadow-none rounded-[2rem] overflow-hidden border border-gray-100 dark:border-zinc-800/80">
        {/* Header - ปรับเปลี่ยนให้เข้าโทน Zinc ตอนโหมดมืด */}
        <div className="bg-[#2C2D6D] dark:bg-zinc-900 py-8 px-10 border-b-4 border-[#AA832D] dark:border-zinc-700 relative">
          <h2 className="text-3xl font-black text-white tracking-tight">
            แก้ไข{" "}
            <span className="text-[#DFAE25] dark:text-amber-400">โครงการ</span>
          </h2>
          <div className="flex items-center gap-2 mt-2">
            <span className="bg-[#AA832D] dark:bg-zinc-800 text-white text-[10px] font-bold px-2 py-0.5 rounded border dark:border-zinc-700">
              ID: {items?.event_id}
            </span>
            <p className="text-indigo-200 dark:text-zinc-400 text-sm font-medium">
              Update event information
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-10 grid grid-cols-1 md:grid-cols-2 gap-7"
        >
          {/* ชื่อกิจกรรม */}
          <div className="md:col-span-2">
            <label className={labelClass}>ชื่อโครงการอบรม *</label>
            <input
              required
              type="text"
              name="event_name"
              value={formData.event_name}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ผู้จัดงาน */}
          <div>
            <label className={labelClass}>ชื่อผู้จัดงาน *</label>
            <input
              required
              type="text"
              name="organizer_name"
              value={formData.organizer_name}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* วิทยากร */}
          <div>
            <label className={labelClass}>วิทยากร</label>
            <input
              type="text"
              name="event_lecturer"
              value={formData.event_lecturer}
              onChange={handleChange}
              placeholder="เช่น ดร.สมชาย ใจดี"
              className={inputClass}
            />
          </div>

          {/* สถานะ */}
          <div>
            <label className={labelClass}>สถานะกิจกรรม</label>
            <select
              name="event_status"
              value={formData.event_status}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="draft" className="dark:bg-zinc-900">
                Draft (เร็วๆ นี้)
              </option>
              <option value="published" className="dark:bg-zinc-900">
                Published (เปิดรับสมัคร)
              </option>
              <option value="in_progress" className="dark:bg-zinc-900">
                In Progress (กำลังดำเนินการ)
              </option>
              <option value="cancelled" className="dark:bg-zinc-900">
                Cancelled (ยกเลิก)
              </option>
              <option value="completed" className="dark:bg-zinc-900">
                Completed (จบกิจกรรม)
              </option>
            </select>
          </div>

          {/* วันที่จัดงาน */}
          <div>
            <label className={labelClass}>วันที่จัดงาน</label>
            <input
              type="text"
              name="event_date"
              value={formData.event_date}
              onChange={handleChange}
              placeholder="เช่น 25 มกราคม 2567"
              className={inputClass}
            />
          </div>

          {/* หมดเขตลงสมัคร */}
          <div>
            <label className={labelClass}>หมดเขตลงสมัคร</label>
            <input
              type="text"
              name="event_limit_regis"
              value={formData.event_limit_regis}
              onChange={handleChange}
              placeholder="เช่น 13 มีนาคม 2568"
              className={inputClass}
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400 italic">
              * ระบุวันที่และเดือนที่ปิดรับสมัครให้ชัดเจน
            </p>
          </div>

          {/* รูปแบบการบรรยาย */}
          <div>
            <label className={labelClass}> รูปแบบการบรรยาย </label>
            <select
              name="meeting_type"
              value={formData.meeting_type}
              onChange={handleChange}
              className={`${inputClass} cursor-pointer`}
            >
              <option value="onsite" className="dark:bg-zinc-900">
                Onsite
              </option>
              <option value="online" className="dark:bg-zinc-900">
                Online
              </option>
              <option value="hybrid" className="dark:bg-zinc-900">
                Hybrid
              </option>
            </select>
          </div>

          {/* ค่าธรรมเนียม Online (แสดงเมื่อ online หรือ hybrid) */}
          {(formData.meeting_type === "online" ||
            formData.meeting_type === "hybrid") && (
            <div>
              <label className={labelClass}>ค่าธรรมเนียม Online (บาท)</label>
              <input
                type="number"
                min="0"
                name="online_fee"
                value={formData.online_fee}
                onChange={handleChange}
                placeholder="ใส่ 0 ถ้าฟรี"
                className={inputClass}
              />
            </div>
          )}

          {/* ค่าธรรมเนียม Onsite (แสดงเมื่อ onsite หรือ hybrid) */}
          {(formData.meeting_type === "onsite" ||
            formData.meeting_type === "hybrid") && (
            <div>
              <label className={labelClass}>ค่าธรรมเนียม Onsite (บาท)</label>
              <input
                type="number"
                min="0"
                name="onsite_fee"
                value={formData.onsite_fee}
                onChange={handleChange}
                placeholder="ใส่ 0 ถ้าฟรี"
                className={inputClass}
              />
            </div>
          )}

          {/* คะแนน PTCEU */}
          <div>
            <label className={labelClass}>คะแนน (PTCEU)</label>
            <input
              type="number"
              step="1"
              min="0"
              name="event_score"
              value={formData.event_score}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  event_score: e.target.value.replace(/\D/g, ""),
                }))
              }
              placeholder="เช่น 12"
              className={inputClass}
            />
          </div>

          {/* สถานที่ (แสดงเมื่อเป็น onsite หรือ hybrid) */}
          {(formData.meeting_type === "onsite" ||
            formData.meeting_type === "hybrid") && (
            <div className="md:col-span-2">
              <label className={labelClass}>สถานที่</label>
              <input
                type="text"
                name="event_meeting"
                value={formData.event_meeting}
                onChange={handleChange}
                placeholder="ระบุสถานที่จัดงาน"
                className={inputClass}
              />
            </div>
          )}

          {/* ลิงก์ประชุม (แสดงเมื่อเป็น online หรือ hybrid) */}
          {(formData.meeting_type === "online" ||
            formData.meeting_type === "hybrid") && (
            <>
              <div className="md:col-span-2">
                <label className={labelClass}>ช่องทางบรรยาย</label>
                <input
                  type="text"
                  name="event_onlinemeet"
                  value={formData.event_onlinemeet || ""}
                  onChange={handleChange}
                  placeholder="ตัวอย่าง: บรรยาย Online ผ่านระบบ Zoom"
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>ลิงค์บรรยาย (Link)</label>
                <input
                  type="text"
                  name="event_link"
                  value={formData.event_link || ""}
                  onChange={handleChange}
                  placeholder="กรอก URL สำหรับเข้าประชุม (ถ้ามี)"
                  className={inputClass}
                />
              </div>
            </>
          )}

          {/* รูปภาพ */}
          <div className="md:col-span-2">
            <label className={labelClass}>รูปหน้าปกกิจกรรม</label>
            <div className="flex gap-3 mb-4">
              <input
                type="text"
                name="image_url"
                value={
                  typeof formData.image_url === "string"
                    ? formData.image_url
                    : formData.image_url?.name || ""
                }
                onChange={handleChange}
                className={inputClass}
                placeholder="URL รูปภาพ หรือเลือกไฟล์"
              />
              <label className="px-5 py-2.5 bg-[#F9F7F2] dark:bg-zinc-900 text-[#AA832D] dark:text-zinc-300 border border-[#AA832D]/30 dark:border-zinc-800 rounded-xl cursor-pointer hover:bg-[#AA832D] dark:hover:bg-zinc-800 hover:text-white transition shadow-sm font-bold shrink-0 flex items-center">
                เลือกไฟล์
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    setFormData({ ...formData, image_url: e.target.files[0] })
                  }
                />
              </label>
            </div>

            {/* Preview Image */}
            {formData.image_url && (
              <div className="flex items-center gap-5 p-4 bg-[#F9F7F2] dark:bg-zinc-900/40 rounded-2xl border border-[#DBBD40]/20 dark:border-zinc-800 shadow-inner">
                <img
                  src={
                    typeof formData.image_url === "string"
                      ? formData.image_url
                      : URL.createObjectURL(formData.image_url)
                  }
                  alt="Current"
                  className="h-20 w-20 object-cover rounded-xl shadow-md border-2 border-white dark:border-zinc-800"
                />
                <div>
                  <p className="text-xs font-black text-[#AA832D] dark:text-zinc-400 uppercase tracking-wider">
                    Image Preview
                  </p>
                  <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1 font-medium">
                    ภาพหน้าปกที่กำลังจะถูกบันทึก
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* รายละเอียด */}
          <div className="md:col-span-2">
            <label className={labelClass}>รายละเอียดกิจกรรม</label>
            <textarea
              name="event_description"
              rows="4"
              value={formData.event_description}
              onChange={handleChange}
              className={`${inputClass} resize-none`}
            ></textarea>
          </div>

          {/* Action Buttons */}
          <div className="md:col-span-2 flex items-center justify-end gap-4 pt-8 border-t border-gray-100 dark:border-zinc-800/60 mt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-8 py-3 bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-zinc-300 rounded-2xl hover:bg-gray-200 dark:hover:bg-zinc-700 font-bold transition-all"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-12 py-3 bg-gradient-to-r from-[#2C2D6D] to-[#2D3C90] dark:from-zinc-800 dark:to-zinc-700 text-white font-black rounded-2xl hover:shadow-xl dark:hover:shadow-none hover:shadow-indigo-900/20 transition-all transform hover:-translate-y-1 active:scale-95 shadow-lg dark:border dark:border-zinc-600"
            >
              อัปเดตข้อมูล
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Update_Event;
