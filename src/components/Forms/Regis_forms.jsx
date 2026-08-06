import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import { createEnrollment } from "../../function/enrollment";

// ==== useAuth =====
import { useAuth } from "../../context/AuthContext";

// แปลงไฟล์รูปเป็น base64 data URL (ใช้ตอนอัปโหลดสลิปการโอนเงิน)
const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

function Regis_Forms() {
  const navigate = useNavigate();
  const location = useLocation();
  const { form: items } = location.state || {};
  const { user } = useAuth();

  // 1. ดึงค่าเริ่มต้นและตรวจสอบว่ามีข้อมูลอยู่แล้วหรือไม่
  const initialFullname =
    `${user?.first_name || ""} ${user?.last_name || ""}`.trim();
  const initialPhone = user?.phonenumber || "";
  const initialEmail = user?.email_address || "";

  const [formData, setFormData] = useState({
    event_id: items?.event_id,
    prefix: "นาย",
    user_id: user?.user_id || "",
    fullname: initialFullname,
    phone: initialPhone,
    line_id: "",
    email: initialEmail,
    professional_license: "",
    billing_info: "",
    additional_comments: "",
    slip_image: null, // <-- base64 ของไฟล์สลิป (แทน slip_url เดิม)
    slip_fileName: "", // <-- ชื่อไฟล์ต้นฉบับ ใช้ตอน save ฝั่ง backend
    event_onlinemeet: items?.event_onlinemeet || "",
    event_link: items?.event_link || "",
    event_lecturer: items?.event_lecturer || "",
  });

  // 2. State สำหรับควบคุมการล็อคฟิลด์ (ถ้ามีข้อมูลดึงมาตอนแรก จะสั่งล็อกเป็น true ทันที)
  const [isLocked, setIsLocked] = useState({
    fullname: !!initialFullname, // เป็น true ถ้ามีชื่อส่งมา
    phone: !!initialPhone, // เป็น true ถ้ามีเบอร์ส่งมา
    email: !!initialEmail, // เป็น true ถ้ามีอีเมลส่งมา
  });

  const [previewImage, setPreviewImage] = useState(null);

  // โหมดการเข้าร่วม — ใช้กับ hybrid ให้ผู้ใช้เลือกว่าจะจ่ายแบบ online หรือ onsite
  const [attendType, setAttendType] = useState(
    items?.meeting_type === "onsite" ? "onsite" : "online",
  );

  // ยอดที่ต้องชำระจริง คำนวณตาม meeting_type / โหมดที่เลือก
  const payableFee =
    items?.meeting_type === "online"
      ? Number(items?.online_fee || 0)
      : items?.meeting_type === "onsite"
        ? Number(items?.onsite_fee || 0)
        : attendType === "onsite"
          ? Number(items?.onsite_fee || 0)
          : Number(items?.online_fee || 0); // hybrid เลือกได้

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ฟังก์ชันสำหรับสลับสถานะล็อก/ปลดล็อก
  const toggleLock = (field) => {
    setIsLocked((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  // ⭐ แปลงไฟล์สลิปที่เลือกเป็น base64 แล้วเก็บลง formData (แทนการ hardcode slip_url เดิม)
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const base64Image = await fileToBase64(file);
      setFormData((prev) => ({
        ...prev,
        slip_image: base64Image,
        slip_fileName: file.name,
      }));
      setPreviewImage(URL.createObjectURL(file));
    } catch (error) {
      console.error("Error converting slip image:", error);
      Swal.fire({
        icon: "error",
        title: "อัปโหลดไม่สำเร็จ",
        text: "ไม่สามารถอ่านไฟล์รูปภาพได้ กรุณาลองใหม่อีกครั้ง",
        confirmButtonColor: "#AA832D",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    Swal.fire({
      title: "กำลังส่งข้อมูล...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const result = await createEnrollment(items.event_id, {
        ...formData,
        attend_type: attendType, // online / onsite
        paid_amount: payableFee, // ยอดที่จ่ายจริง
      });
      if (result.success) {
        await Swal.fire({
          icon: "success",
          title: "ลงทะเบียนสำเร็จ",
          text: result.message || "ระบบได้รับข้อมูลการสมัครของคุณเรียบร้อยแล้ว",
          confirmButtonColor: "#2C2D6D",
        });
        navigate("/"); // เด้งกลับหน้าแรกหลังผู้ใช้กดปิด popup สำเร็จ
      }
    } catch (error) {
      console.error("Submit Error:", error);
      const status = error.response?.status;
      const serverMessage = error.response?.data?.message;

      let errorTitle = "เกิดข้อผิดพลาด";
      let errorText = serverMessage || "ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้";

      if (status === 400) errorTitle = "ข้อมูลไม่ถูกต้อง";
      else if (status === 404) errorTitle = "ไม่พบข้อมูลโครงการ";
      else if (status === 500) {
        errorTitle = "เซิร์ฟเวอร์ขัดข้อง";
        errorText = "เกิดข้อผิดพลาดที่ระบบหลังบ้าน โปรดติดต่อเจ้าหน้าที่";
      }

      Swal.fire({
        icon: "error",
        title: errorTitle,
        text: errorText,
        confirmButtonColor: "#AA832D",
      });
    }
  };

  // Reusable style classes รองรับ Dark Mode (โทน zinc ให้ตรงกับหน้าอื่น)
  const labelStyle =
    "block text-sm font-bold text-gray-700 dark:text-zinc-300 mb-2";

  // ปรับการแต่งสีของฟิลด์ที่โดนล็อกและไม่โดนล็อกใน Dark Mode (โทน zinc)
  const getInputStyle = (locked) =>
    `w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#AA832D] dark:focus:ring-zinc-700 focus:border-transparent transition-all outline-none ${
      locked
        ? "bg-gray-200 text-gray-500 cursor-not-allowed border-gray-200 dark:bg-zinc-800 dark:text-zinc-500 dark:border-zinc-700"
        : "bg-gray-50 text-gray-900 border-gray-200 dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800"
    }`;

  return (
    <section className="min-h-screen bg-[#F9F7F2] dark:bg-zinc-950 py-12 px-4 font-noto transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-[#2C2D6D] dark:bg-zinc-900 rounded-t-3xl shadow-xl p-8 text-white relative overflow-hidden border-b-4 border-[#AA832D] dark:border-zinc-700">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#AA832D] opacity-10 rounded-full -mr-20 -mt-20"></div>

          <div className="relative z-10">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="bg-[#AA832D] dark:bg-zinc-800 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm dark:border dark:border-zinc-700">
                ID: {items?.event_id}
              </span>
              <span className="bg-white/20 backdrop-blur-md text-white px-4 py-1 rounded-full text-xs font-bold uppercase border border-white/30">
                {items?.meeting_type}
              </span>
              <span className="bg-red-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase shadow-sm animate-pulse">
                หมดเขตสมัคร: {items?.event_limit_regis}
              </span>
            </div>

            <h1 className="text-3xl font-bold mb-4 leading-tight">
              {items?.event_name}
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm bg-white/10 dark:bg-black/20 rounded-xl p-4 backdrop-blur-md border border-white/20 dark:border-zinc-700/60">
              <div className="flex items-center gap-2">
                <span className="text-lg">🗓️</span>
                <span className="font-semibold">{items?.event_date}</span>
              </div>

              {/* ค่าลงทะเบียน */}
              <div className="flex items-center gap-2 md:border-l md:border-white/30 dark:md:border-zinc-700 md:pl-6">
                <span className="text-lg">💰</span>
                <span className="text-white/80 mr-1">ค่าลงทะเบียน:</span>
                <span className="font-bold text-lg flex flex-wrap gap-x-4 items-baseline">
                  {(items?.meeting_type === "online" ||
                    items?.meeting_type === "hybrid") && (
                    <span>
                      <span className="text-xs text-white/70 font-normal mr-1">
                        Online
                      </span>
                      {Number(items?.online_fee || 0) > 0
                        ? `${Number(items?.online_fee).toLocaleString()} ฿`
                        : "ฟรี"}
                    </span>
                  )}
                  {(items?.meeting_type === "onsite" ||
                    items?.meeting_type === "hybrid") && (
                    <span>
                      <span className="text-xs text-white/70 font-normal mr-1">
                        Onsite
                      </span>
                      {Number(items?.onsite_fee || 0) > 0
                        ? `${Number(items?.onsite_fee).toLocaleString()} ฿`
                        : "ฟรี"}
                    </span>
                  )}
                </span>
              </div>

              {/* วิทยากร (แสดงเฉพาะเมื่อมีข้อมูล) */}
              {items?.event_lecturer && (
                <div className="flex items-center gap-2 col-span-full border-t border-white/10 dark:border-zinc-700/60 pt-2 mt-2">
                  <span className="text-lg">🎤</span>
                  <span className="text-white/80 mr-1">วิทยากร:</span>
                  <span className="font-semibold text-[#DFAE25] dark:text-amber-400">
                    {items?.event_lecturer}
                  </span>
                </div>
              )}

              {/* คะแนนที่จะได้รับ */}
              {Number(items?.event_score) > 0 && (
                <div className="flex items-center gap-2 col-span-full border-t border-white/10 dark:border-zinc-700/60 pt-2 mt-2">
                  <span className="text-lg">⭐</span>
                  <span className="text-white/80 mr-1">คะแนนที่จะได้รับ:</span>
                  <span className="font-bold text-[#DFAE25] dark:text-amber-400">
                    {Number(items?.event_score).toLocaleString()} คะแนน
                  </span>
                </div>
              )}

              <div className="flex items-start gap-2 col-span-full border-t border-white/10 dark:border-zinc-700/60 pt-2 mt-2">
                <span className="text-lg">📍</span>
                <span className="text-white/80 italic leading-relaxed">
                  {items?.meeting_type === "online" && (
                    <span>ช่องทางบรรยาย: {items?.event_onlinemeet}</span>
                  )}

                  {items?.meeting_type === "onsite" && (
                    <span>สถานที่: {items?.event_meeting}</span>
                  )}

                  {items?.meeting_type === "hybrid" && (
                    <div className="flex flex-col">
                      <span>สถานที่: {items?.event_meeting}</span>
                      <span className="text-[#DFAE25] dark:text-amber-400 text-xs mt-1">
                        (รองรับการเข้าชมออนไลน์ผ่าน: {items?.event_onlinemeet})
                      </span>
                    </div>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Form Body Container */}
        <div className="bg-white dark:bg-zinc-900 rounded-b-3xl shadow-xl p-8 md:p-10 border-x border-b border-gray-100 dark:border-zinc-800 transition-colors duration-300">
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12"
          >
            {/* Left Column: Personal Info */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-[#2C2D6D] dark:text-zinc-100 border-l-4 border-[#AA832D] pl-4">
                ข้อมูลผู้สมัคร
              </h2>

              <div className="flex gap-3">
                <div className="w-32">
                  <label className={labelStyle}>คำนำหน้า</label>
                  <select
                    name="prefix"
                    value={formData.prefix}
                    onChange={handleInputChange}
                    className={getInputStyle(false)}
                  >
                    <option value="นาย" className="dark:bg-zinc-900">
                      นาย
                    </option>
                    <option value="นาง" className="dark:bg-zinc-900">
                      นาง
                    </option>
                    <option value="นางสาว" className="dark:bg-zinc-900">
                      นางสาว
                    </option>
                  </select>
                </div>

                {/* 3. ฟิลด์ ชื่อ-นามสกุล พร้อมปุ่มแก้ไขด้านข้าง */}
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <label className={labelStyle}>
                      ชื่อ - นามสกุล <span className="text-red-500">*</span>
                    </label>
                    {initialFullname && (
                      <button
                        type="button"
                        onClick={() => toggleLock("fullname")}
                        className="text-xs text-[#AA832D] dark:text-amber-400 hover:underline font-bold mb-2 flex items-center gap-1"
                      >
                        {isLocked.fullname ? "✏️ แก้ไขข้อมูล" : "🔒 ล็อกข้อมูล"}
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    name="fullname"
                    value={formData.fullname}
                    onChange={handleInputChange}
                    disabled={isLocked.fullname}
                    required
                    className={getInputStyle(isLocked.fullname)}
                    placeholder="กรอกชื่อ - นามสกุล"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 4. ฟิลด์ เบอร์โทรศัพท์ พร้อมปุ่มแก้ไขด้านข้าง */}
                <div>
                  <div className="flex justify-between items-center">
                    <label className={labelStyle}>
                      เบอร์โทรศัพท์ <span className="text-red-500">*</span>
                    </label>
                    {initialPhone && (
                      <button
                        type="button"
                        onClick={() => toggleLock("phone")}
                        className="text-xs text-[#AA832D] dark:text-amber-400 hover:underline font-bold mb-2 flex items-center gap-1"
                      >
                        {isLocked.phone ? "✏️ แก้ไขข้อมูล" : "🔒 ล็อกข้อมูล"}
                      </button>
                    )}
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={isLocked.phone}
                    required
                    className={getInputStyle(isLocked.phone)}
                    placeholder="0XX-XXX-XXXX"
                  />
                </div>
                <div>
                  <label className={labelStyle}>ID Line</label>
                  <input
                    type="text"
                    name="line_id"
                    value={formData.line_id}
                    onChange={handleInputChange}
                    className={getInputStyle(false)}
                    placeholder="กรอก Line ID"
                  />
                </div>
              </div>

              {/* 5. ฟิลด์ อีเมล พร้อมปุ่มแก้ไขด้านข้าง */}
              <div>
                <div className="flex justify-between items-center">
                  <label className={labelStyle}>
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  {initialEmail && (
                    <button
                      type="button"
                      onClick={() => toggleLock("email")}
                      className="text-xs text-[#AA832D] dark:text-amber-400 hover:underline font-bold mb-2 flex items-center gap-1"
                    >
                      {isLocked.email ? "✏️ แก้ไขข้อมูล" : "🔒 ล็อกข้อมูล"}
                    </button>
                  )}
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled={isLocked.email}
                  required
                  className={getInputStyle(isLocked.email)}
                  placeholder="example@email.com"
                />
              </div>

              <div>
                <label className={`${labelStyle} leading-relaxed`}>
                  เลขที่ใบประกอบวิชาชีพ ก.{" "}
                  <span className="text-[#AA832D] dark:text-amber-400 font-medium text-xs">
                    (เฉพาะตัวเลขไม่ต้องพิมพ์ ก.)
                  </span>{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="professional_license"
                  value={formData.professional_license}
                  onChange={handleInputChange}
                  required
                  className={getInputStyle(false)}
                  placeholder="เช่น 5976"
                />
              </div>
            </div>

            {/* Right Column: Payment & Billing */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-[#2C2D6D] dark:text-zinc-100 border-l-4 border-[#DFAE25] pl-4">
                การชำระเงิน
              </h2>

              <div className="bg-gradient-to-br from-[#fdf8e6] to-[#f7f0d5] dark:from-zinc-900/60 dark:to-zinc-900/20 border border-[#DBBD40]/30 dark:border-zinc-800 rounded-2xl p-6 shadow-inner relative overflow-hidden">
                {/* ตัวเลือกโหมดเข้าร่วม — แสดงเฉพาะ hybrid */}
                {items?.meeting_type === "hybrid" && (
                  <div className="mb-4">
                    <p className="text-[13px] font-bold text-[#2C2D6D] dark:text-zinc-200 mb-2">
                      เลือกรูปแบบการเข้าร่วม:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        {
                          key: "online",
                          label: "💻 Online",
                          fee: items?.online_fee,
                        },
                        {
                          key: "onsite",
                          label: "📍 Onsite",
                          fee: items?.onsite_fee,
                        },
                      ].map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setAttendType(opt.key)}
                          className={`px-3 py-2 rounded-xl text-sm font-bold border transition-all ${
                            attendType === opt.key
                              ? "bg-[#AA832D] text-white border-[#AA832D]"
                              : "bg-white/60 dark:bg-zinc-800 text-[#2C2D6D] dark:text-zinc-300 border-[#DBBD40]/40 dark:border-zinc-700"
                          }`}
                        >
                          {opt.label}
                          <span className="block text-[11px] font-medium mt-0.5">
                            {Number(opt.fee || 0) > 0
                              ? `${Number(opt.fee).toLocaleString()} ฿`
                              : "ฟรี"}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center mb-4 font-bold text-[#AA832D] dark:text-amber-400">
                  <span className="text-lg">ยอดที่ต้องชำระ:</span>
                  <span className="text-3xl font-black">
                    {payableFee > 0
                      ? `${payableFee.toLocaleString()} ฿`
                      : "ฟรี"}
                  </span>
                </div>

                <div className="space-y-3 border-t border-[#DBBD40]/20 dark:border-zinc-800 pt-4">
                  <p className="text-[13px] font-bold text-[#2C2D6D] dark:text-zinc-200 flex items-center gap-2">
                    <span className="w-2 h-2 bg-[#AA832D] dark:bg-amber-400 rounded-full"></span>
                    ธนาคารไทยพาณิชย์ (SCB)
                  </p>
                  <p className="text-[13px] text-gray-600 dark:text-zinc-400 font-medium pl-4">
                    บจก.เดอะไพร์ส แอนด์ ดรีมส์ เอ็นเตอร์ไพร์ส
                  </p>
                  <div className="flex items-center gap-3 text-[#2C2D6D] dark:text-zinc-100 pl-4">
                    <span className="text-xs font-semibold text-gray-500 dark:text-zinc-400">
                      เลขที่บัญชี:
                    </span>
                    <span className="text-2xl font-black tracking-widest text-[#2C2D6D] dark:text-white">
                      434-1-23659-6
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className={labelStyle}>
                  อัพโหลดสลิปการโอนเงิน <span className="text-red-500">*</span>
                </label>
                <div className="relative border-2 border-dashed border-[#DBBD40]/40 dark:border-zinc-700 rounded-2xl p-4 text-center hover:bg-[#AA832D]/5 dark:hover:bg-zinc-800/40 transition-all cursor-pointer group">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="payment-upload"
                    required
                  />
                  <label htmlFor="payment-upload" className="cursor-pointer">
                    {previewImage ? (
                      <div className="space-y-2">
                        <img
                          src={previewImage}
                          alt="slip preview"
                          className="max-h-52 mx-auto rounded-lg shadow-md border-2 border-white dark:border-zinc-800"
                        />
                        <p className="text-xs text-[#AA832D] dark:text-amber-400 font-bold mt-2">
                          คลิกเพื่อเปลี่ยนรูปภาพ
                        </p>
                      </div>
                    ) : (
                      <div className="py-8">
                        <div className="text-3xl mb-2">📸</div>
                        <p className="text-gray-400 dark:text-zinc-500 text-sm font-medium">
                          คลิกเพื่ออัพโหลดสลิป{" "}
                          <span className="text-[#AA832D] dark:text-amber-400">
                            (.jpg, .png)
                          </span>
                        </p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div>
                <label className={labelStyle}>
                  ที่อยู่สำหรับการออกใบเสร็จ{" "}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="billing_info"
                  value={formData.billing_info}
                  onChange={handleInputChange}
                  required
                  rows="3"
                  className={getInputStyle(false)}
                  placeholder="ระบุชื่อและที่อยู่ที่ต้องการให้ปรากฏบนใบเสร็จ"
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full py-4 bg-[#2C2D6D] hover:bg-[#2D3C90] dark:bg-zinc-800 dark:hover:bg-zinc-700 text-[#DFAE25] dark:text-amber-400 rounded-xl font-bold text-lg hover:shadow-xl hover:scale-[1.01] transition-all flex items-center justify-center gap-2 border-b-4 border-[#1c1d45] dark:border-zinc-600"
                >
                  ยืนยันการสมัครและส่งข้อมูล
                </button>
                <p className="text-center text-[10px] text-gray-400 dark:text-zinc-500 mt-3 italic">
                  * กรุณาตรวจสอบข้อมูลให้ถูกต้องก่อนกดยืนยัน
                </p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Regis_Forms;
