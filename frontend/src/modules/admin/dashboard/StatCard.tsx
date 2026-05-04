import React from "react";
import type { StatData } from "../../../shared/types/dashboardTypes";

const StatCard: React.FC<StatData> = ({ label, value, detail, border }) => (
  <div className={`rounded-2xl border border-gray-100 border-l-4 bg-white p-5 sm:p-6 ${border} shadow-sm transition-transform hover:scale-[1.01]`}>
    <p className="text-xs font-bold uppercase tracking-[0.18em] text-gray-400">{label}</p>
    <div className="mt-2 flex flex-wrap items-baseline gap-2">
      <h3 className="text-2xl font-bold text-[#3b2a14] sm:text-[1.75rem]">{value}</h3>
      {detail && <span className="text-sm font-medium text-green-500">{detail.split(" ")[0]}</span>}
    </div>
    {detail && <p className="mt-2 text-sm text-gray-500">{detail}</p>}
  </div>
);

export default StatCard;

