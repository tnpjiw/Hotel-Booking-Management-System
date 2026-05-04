import BlueSurfCafeLogo from "../../assets/BlueSurfCafe.jpg";
import Hero_Cafe from "../../assets/Hero_Cafe.jpg";

const HeroCafe = () => {
  return (
    <section className="relative flex h-[50vh] w-full items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-10 bg-black/40" />
      <img
        src={Hero_Cafe}
        className="absolute inset-0 h-full w-full object-cover"
        alt="Blue Surf Cafe"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = BlueSurfCafeLogo;
          event.currentTarget.className = "absolute inset-0 h-full w-full bg-[#1A1108] p-8 object-contain";
        }}
      />

      <div className="relative z-20 text-center">
        <p className="mb-4 text-xs uppercase tracking-[0.4em] text-[#D4A03D]">Sichon Cabana Experience</p>
        <div className="mx-auto w-fit rounded-[1.75rem] bg-white/90 px-5 py-4 shadow-xl backdrop-blur-sm">
          <img
            src={BlueSurfCafeLogo}
            alt="Blue Surf Cafe Logo"
            className="mx-auto h-24 w-auto object-contain sm:h-28"
          />
        </div>
        <p className="mt-5 text-sm font-light tracking-widest text-white/85">EVERYDAY 09:00 - 18:00</p>
      </div>
    </section>
  );
};

export default HeroCafe;

