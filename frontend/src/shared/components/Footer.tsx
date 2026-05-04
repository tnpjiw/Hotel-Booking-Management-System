const Footer = () => {
  return (
    // 1. ลด py-16 เหลือ py-8 เพื่อลดความสูงลงครึ่งหนึ่ง
    <footer className="bg-[#261A0D] text-white py-8 px-6 border-t border-white/5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* ส่วน Logo: ปรับขนาดให้เล็กลงและชิดซ้ายในจอใหญ่ */}
        <div className="flex flex-col items-center md:items-start">
          <h2 className="text-lg font-serif tracking-widest text-[#BFA054]">SICHON CABANA</h2>
          <p className="text-[8px] tracking-[0.3em] uppercase opacity-60">Beach Resort </p>
        </div>
        
        {/* ส่วน Contact: ปรับเป็นแนวนอนในจอใหญ่เพื่อให้ประหยัดพื้นที่แนวตั้ง */}
        <div className="flex flex-col items-center md:text-right text-[10px] opacity-70 font-light tracking-wide leading-relaxed">
          <p className="text-[14px]">625 หมู่ 3 ต.สิชล อ.สิชล จ.นครศรีธรรมราช 80120</p>
          <p className="mt-1 text-[14px]">TEL: 063 525 7177  | <span className="text-[#BFA054]">LINE: @sichoncabana</span></p>
        </div>

        {/* ส่วน Copyright: ย้ายมาไว้ข้างๆ หรือล่างสุดแบบบางๆ */}
        <div className="text-[9px] opacity-40 uppercase tracking-[0.2em] md:order-last">
          © 2026 All Rights Reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer
