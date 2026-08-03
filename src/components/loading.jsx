const Loading_Component = ({ isLoading }) => {
//   // ถ้า isLoading เป็น false ให้คืนค่าว่าง หรือทำ fade out
//   if (!isLoading) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white/40 backdrop-blur-xl transition-all duration-700 ease-in-out ${
        isLoading
          ? "opacity-100 visible"
          : "opacity-0 invisible pointer-events-none"
      }`}
    >
      <div className="relative">
        <div className="absolute -inset-10 animate-pulse rounded-full bg-blue-400/20 blur-3xl"></div>
        <div className="relative flex items-center justify-center">
          <div className="h-20 w-20 animate-spin rounded-full border-[3px] border-slate-200 border-t-blue-600"></div>
          <div className="absolute h-12 w-12 animate-[spin_2s_linear_infinite_reverse] rounded-full border-[2px] border-slate-100 border-b-indigo-400 opacity-60"></div>
        </div>
      </div>

      <div className="mt-8 text-center">
        <p className="text-lg font-bold text-slate-800 animate-pulse">
          กำลังเตรียมความพร้อม
        </p>
        <p className="text-sm text-slate-500">กรุณารอสักครู่...</p>
      </div>
    </div>
  );
};

export default Loading_Component;
