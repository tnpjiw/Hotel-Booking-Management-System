

import { Waves, Utensils, Coffee, Anchor } from "lucide-react"; // Import icon ที่ต้องการ

const Facilities = () => {
  const items = [
    { 
      title: "สระว่ายน้ำ", 
      desc: "สระว่ายน้ำกลางแจ้งริมทะเล", 
      icon: <Waves size={24} strokeWidth={1.5} /> 
    },
    { 
      title: "ร้านอาหาร", 
      desc: "รสชาติท้องถิ่น ท่ามกลางเสียงคลื่นและลมทะเลสิชล", 
      icon: <Utensils size={24} strokeWidth={1.5} /> 
    },
    { 
      title: "Blue Surf Cafe", 
      desc: "จิบกาแฟรับลมทะเล ในบรรยากาศสุดชิลล์ที่สิชล", 
      icon: <Coffee size={24} strokeWidth={1.5} /> 
    },
    { 
      title: "กิจกรรมทางน้ำ", 
      desc: "พายเรือคายัค และซับบอร์ด", 
      icon: <Anchor size={24} strokeWidth={1.5} /> 
    },
  ];

  return (
    <section className="bg-[#F9F6F0] py-20 px-6">
      <div className="max-w-7xl mx-auto text-center">
        <h2 className="text-3xl font-serif mb-12 text-[#261A0D]">สิ่งอำนวยความสะดวก</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item, i) => (
            <div key={i} className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
              <div className="w-14 h-14 bg-[#F3EAD8] rounded-full mx-auto mb-6 flex items-center justify-center text-[#BFA054]">
                {/* ดึง Icon มาแสดงตรงนี้ */}
                {item.icon}
              </div>
              <h4 className="font-bold text-sm mb-3 text-[#261A0D] tracking-wide">{item.title}</h4>
              <p className="text-[11px] text-gray-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
export default Facilities

