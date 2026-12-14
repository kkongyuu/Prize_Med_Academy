import { Link } from "react-router-dom";
import { Map as MapIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { user } = useAuth();
  const isLoggedIn = !!user; // ผู้ใช้ที่ login แล้ว

  // ปรับ href ให้ตรงกับ route จริงในโปรเจกต์ (ตอนนี้ตรงกับ App.jsx)
  // ลิงก์ที่ต้อง login จะแสดงเฉพาะตอนที่ผู้ใช้ login แล้วเท่านั้น
  const footerColumns = [
    {
      title: "โครงการ",
      links: [
        { name: "โครงการอบรมและสัมมนา", href: "/" },
        ...(isLoggedIn
          ? [
              { name: "ค้นหาการลงทะเบียน", href: "/find_enroll" },
              { name: "แบบประเมินกิจกรรม", href: "/ListEvaluations" },
            ]
          : []),
      ],
    },
    {
      title: "บัญชีผู้ใช้",
      links: isLoggedIn
        ? [
            { name: "โปรไฟล์ของฉัน", href: "/profile" },
            { name: "เปลี่ยนรหัสผ่าน", href: "/Changepassword" },
          ]
        : [
            { name: "เข้าสู่ระบบ", href: "/login" },
            { name: "สมัครสมาชิก", href: "/register" },
            { name: "ลืมรหัสผ่าน", href: "/forgetpassword" },
          ],
    },
    // TODO: เมื่อมีข้อมูลติดต่อ ให้เปิดคอลัมน์นี้ (แล้วปรับ grid ด้านล่างเป็น 4 คอลัมน์)
    // {
    //   title: "ติดต่อเรา",
    //   links: [
    //     { name: "เบอร์โทร ...", href: "tel:..." },
    //     { name: "อีเมล ...", href: "mailto:..." },
    //   ],
    // },
  ];

  const linkClass =
    "text-sm text-gray-500 dark:text-gray-400 hover:text-[#AA832D] dark:hover:text-[#DFAE25] transition-colors";

  return (
    <footer className="bg-white dark:bg-zinc-950 border-t border-[#DBBD40]/30 dark:border-white/10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="md:col-span-6">
            <Link to="/" className="inline-block">
              <h2 className="text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#AA832D] via-[#DFAE25] to-[#AA832D] uppercase tracking-widest">
                Prize Med Academy
              </h2>
            </Link>
            <div className="h-1 w-16 bg-[#DFAE25] mt-3 mb-4 rounded-full"></div>
            <p className="text-sm text-gray-600 dark:text-gray-400 font-light leading-relaxed max-w-md">
              ระบบแพลตฟอร์มเพื่อบริหารจัดการงานด้านสุขภาพและบุคลากรการแพทย์
              โครงการอบรมและสัมมนา
            </p>
          </div>

          {/* Link columns */}
          <div className="md:col-span-6 grid grid-cols-2 gap-8">
            {footerColumns.map((column) => (
              <div key={column.title}>
                <h3 className="font-bold text-[#2C2D6D] dark:text-zinc-100 mb-4">
                  {column.title}
                </h3>
                <ul className="space-y-3">
                  {column.links.map((link) => (
                    <li key={link.name}>
                      <Link to={link.href} className={linkClass}>
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar: ลิขสิทธิ์ + Sitemap (เห็นเฉพาะผู้ใช้ที่ login แล้ว) */}
        <div className="mt-12 pt-6 border-t border-[#DBBD40]/20 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            © {currentYear} Prize Med Academy. All rights reserved.
          </p>

          {isLoggedIn && (
            <Link
              to="/sitemap"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-[#AA832D] dark:hover:text-[#DFAE25] transition-colors"
            >
              <MapIcon size={14} />
              แผนผังเว็บไซต์
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
