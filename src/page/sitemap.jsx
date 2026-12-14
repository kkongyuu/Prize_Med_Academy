import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Home,
  ClipboardList,
  ClipboardCheck,
  User,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

// หน้านี้เข้าได้เฉพาะผู้ใช้ที่ login แล้ว (ครอบด้วย <UserRoute> ใน App.jsx)
const SitemapPage = () => {
  const { user } = useAuth();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  // ⚠️ ผมเดาชื่อ field ของสิทธิ์ผู้ดูแล ถ้าไม่ตรง การ์ด "จัดการระบบ" จะไม่แสดง (ปลอดภัยไว้ก่อน)
  // ปรับให้ตรงกับที่ AdminRoute ใช้เช็กจริง
  const role = String(user?.role ?? user?.user_role ?? "").toLowerCase();
  const isAdmin = role === "admin";

  // แก้ชื่อ/คำอธิบาย/ลิงก์ได้ที่นี่ที่เดียว
  // หมายเหตุ: /regis_forms, /Form_evaluation, /promote/:eventId, /certificate/:eventId
  // ต้องมีข้อมูลโครงการส่งมาด้วย จึงไม่ใส่ในผัง (ผู้ใช้เข้าผ่านปุ่มในแต่ละโครงการ)
  const sections = [
    {
      title: "หน้าหลัก",
      icon: Home,
      links: [
        {
          name: "โครงการอบรมและสัมมนา",
          desc: "ดูรายการโครงการและลงทะเบียน",
          to: "/",
        },
      ],
    },
    // {
    //   title: "การลงทะเบียน",
    //   icon: ClipboardList,
    //   links: [
    //     {
    //       name: "ค้นหาการลงทะเบียน",
    //       desc: "ตรวจสอบรายการที่ลงทะเบียนไว้",
    //       to: "/find_enroll",
    //     },
    //   ],
    // },
    {
      title: "แบบประเมิน",
      icon: ClipboardCheck,
      links: [
        {
          name: "แบบประเมินกิจกรรม",
          desc: "รายการแบบประเมินของโครงการที่เข้าร่วม",
          to: "/ListEvaluations",
        },
      ],
    },
    {
      title: "บัญชีของฉัน",
      icon: User,
      links: [
        {
          name: "โปรไฟล์ของฉัน",
          desc: "ดูและแก้ไขข้อมูลส่วนตัว",
          to: "/profile",
        },
        {
          name: "เปลี่ยนรหัสผ่าน",
          desc: "ตั้งรหัสผ่านใหม่",
          to: "/Changepassword",
        },
      ],
    },
  ];

  // เมนูผู้ดูแลระบบ: แสดงเฉพาะ admin
  if (isAdmin) {
    sections.push({
      title: "จัดการระบบ",
      icon: ShieldCheck,
      links: [
        { name: "หน้าจัดการ", desc: "ภาพรวมการจัดการระบบ", to: "/manage" },
        {
          name: "เพิ่มโครงการ",
          desc: "สร้างโครงการอบรมใหม่",
          to: "/manage/add_event",
        },
        {
          name: "จัดการการลงทะเบียน",
          desc: "ตรวจสอบและยืนยันผู้ลงทะเบียน",
          to: "/manage/manage_enrollment",
        },
        {
          name: "เพิ่มแบบประเมิน",
          desc: "สร้างแบบประเมินสำหรับโครงการ",
          to: "/manage/add_evaluation",
        },
      ],
    });
  }

  return (
    <section className="min-h-screen bg-[#fcfaf5] dark:bg-zinc-950 py-12 px-4 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#AA832D] via-[#DFAE25] to-[#AA832D] mb-3 uppercase tracking-widest">
            Sitemap
          </h1>
          <div className="h-1 w-24 bg-[#DFAE25] mx-auto mb-4 rounded-full"></div>
          <h2 className="text-xl text-[#2C2D6D] dark:text-indigo-400 mb-3 font-semibold">
            แผนผังเว็บไซต์
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto font-light">
            รวมลิงก์ไปยังหน้าต่างๆ ที่คุณใช้งานได้ใน Prize Med Academy
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sections.map(({ title, icon: Icon, links }) => (
            <div
              key={title}
              className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-[#DBBD40]/20 dark:border-white/10 p-6 transition-all duration-300 hover:shadow-xl dark:hover:shadow-zinc-950/50"
            >
              <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100 dark:border-white/5">
                <div className="w-10 h-10 rounded-full bg-[#fdf8e6] dark:bg-zinc-800 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#AA832D] dark:text-amber-500" />
                </div>
                <h3 className="text-lg font-bold text-[#2C2D6D] dark:text-zinc-100">
                  {title}
                </h3>
              </div>

              <ul className="space-y-1">
                {links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="group flex items-center justify-between gap-3 px-3 py-3 rounded-xl hover:bg-[#fdf8e6] dark:hover:bg-zinc-800 transition-colors"
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold text-sm text-[#2C2D6D] dark:text-zinc-200 group-hover:text-[#AA832D] dark:group-hover:text-[#DFAE25] transition-colors">
                          {link.name}
                        </span>
                        {link.desc && (
                          <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {link.desc}
                          </span>
                        )}
                      </span>
                      <ChevronRight
                        size={16}
                        className="shrink-0 text-gray-300 dark:text-zinc-600 group-hover:text-[#AA832D] group-hover:translate-x-0.5 transition-all"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SitemapPage;
