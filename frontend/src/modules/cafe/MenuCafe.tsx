const MenuCafe = () => {
  const menuItems = [
    { name: "Dirty Coffee", price: "125", img: "/dirty.jpg", desc: "Signature cold milk topped with rich espresso" },
    { name: "Lychee Strawberry", price: "95", img: "/lychee.jpg", desc: "Refreshing fruit mix with a twist of surf vibe" },
    { name: "Chocolate Cake", price: "145", img: "/cake.jpg", desc: "Rich dark chocolate with premium ingredients" },
    // เพิ่มตามที่เจอในเว็บอ้างอิง: ชานม, นมชมพู, ชาเขียว
  ];

  return (
    <section className="bg-[#FAF9F6] pb-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {menuItems.map((item, i) => (
            <div key={i} className="group">
              {/* Image with subtle border like the original site */}
              <div className="relative aspect-square overflow-hidden rounded-sm border border-gray-100 bg-white p-2 transition-all group-hover:shadow-xl">
                <img src={item.img} className="w-full h-full object-cover" alt={item.name} />
              </div>
              
              <div className="mt-4 text-center">
                <h3 className="text-[#261A0D] font-serif text-lg">{item.name}</h3>
                <p className="text-gray-400 text-[10px] mt-1 leading-relaxed uppercase tracking-tighter">
                  {item.desc}
                </p>
                <div className="mt-2 w-8 h-px bg-[#D4A03D] mx-auto"></div>
                <p className="mt-2 text-[#D4A03D] font-bold font-sans">฿{item.price}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MenuCafe

