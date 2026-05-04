import { BarChart3, Calendar } from "lucide-react";
import { formatReportCurrency, type ChartItem, type ViewMode } from "./reportPage.utils";

type RevenueChartSectionProps = {
  loading: boolean;
  viewMode: ViewMode;
  revenueData: ChartItem[];
  maxAmount: number;
};

export const RevenueChartSection = ({
  loading,
  viewMode,
  revenueData,
  maxAmount,
}: RevenueChartSectionProps) => (
  <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 lg:p-8">
    <div className="mb-8 flex items-start justify-between gap-4">
      <div>
        <h3 className="flex items-center gap-2 text-xl font-bold">
          <BarChart3 size={20} className="text-[#BFA054]" />
          แนวโน้มรายได้
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          แสดงเฉพาะยอดจากรายการที่ชำระเงินสำเร็จ
        </p>
      </div>

      <div className="inline-flex items-center gap-2 rounded-xl border border-gray-100 bg-[#fcfbf8] px-3 py-2 text-sm font-semibold text-gray-500">
        <Calendar size={14} />
        <span>
          {viewMode === "daily"
            ? "7 วันล่าสุด"
            : viewMode === "monthly"
              ? "12 เดือนล่าสุด"
              : "5 ปีล่าสุด"}
        </span>
      </div>
    </div>

    {loading ? (
      <div className="flex h-80 items-center justify-center text-sm text-gray-400">
        กำลังโหลดข้อมูล...
      </div>
    ) : revenueData.length === 0 ? (
      <div className="flex h-80 items-center justify-center text-sm text-gray-400">
        ยังไม่มีข้อมูลรายได้ที่ชำระแล้ว
      </div>
    ) : (
      <div className="flex h-80 items-end justify-between gap-3 border-b border-gray-50 px-2 pb-4">
        {revenueData.map((item, index) => {
          const height = (item.amount / maxAmount) * 100;
          const highlight = index === revenueData.length - 1;

          return (
            <div
              key={item.key}
              className="group relative flex h-full flex-1 flex-col items-center justify-end"
            >
              <div className="absolute -top-16 rounded-xl bg-[#3b2a14] px-3 py-2 text-center text-xs font-semibold text-white opacity-0 shadow-xl transition-all duration-300 group-hover:opacity-100">
                <div>{formatReportCurrency(item.amount)}</div>
                <div className="mt-1 text-[11px] text-white/75">{item.count} รายการ</div>
              </div>
              <div
                className={`w-full max-w-12 rounded-t-xl transition-all duration-500 ${
                  highlight ? "bg-[#BFA054]" : "bg-[#f0e3cb] hover:bg-[#e5d4b3]"
                }`}
                style={{ height: `${Math.max(height, 6)}%` }}
              />
              <span
                className={`mt-4 text-center text-sm font-semibold ${
                  highlight ? "text-[#3b2a14]" : "text-gray-400"
                }`}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    )}
  </section>
);

