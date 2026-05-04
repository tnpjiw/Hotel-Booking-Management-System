

const Categories = () => {
  const categories = ["ทั้งหมด", "Coffee", "Signature", "Tea & Milk", "Bakery"];
  return (
    <div className="bg-[#FAF9F6] py-10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex gap-8 border-b border-gray-200 overflow-x-auto pb-4 no-scrollbar">
          {categories.map((cat, i) => (
            <button
              key={i}
              className="whitespace-nowrap text-xs tracking-widest uppercase text-[#261A0D] font-bold hover:text-[#D4A03D] transition-colors"
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Categories;

