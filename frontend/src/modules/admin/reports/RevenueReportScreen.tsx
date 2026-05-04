import React from "react";
import { Ban, CheckCircle2, Clock3, Download, Landmark, Receipt, Wallet } from "lucide-react";
import { RevenueBreakdownSection } from "./RevenueBreakdownSection";
import { RevenueChartSection } from "./RevenueChartSection";
import { downloadReportCsv, formatReportCurrency, type ViewMode } from "./reportPage.utils";
import { useRevenueReportPage } from "./useRevenueReportPage";

const iconMap = {
  landmark: Landmark,
  wallet: Wallet,
  receipt: Receipt,
  check: CheckCircle2,
  ban: Ban,
  clock: Clock3,
} as const;

const RevenueReportScreen: React.FC = () => {
  const {
    bookings,
    loading,
    error,
    viewMode,
    revenueData,
    maxAmount,
    metrics,
    metricCards,
    statusBreakdown,
    paymentBreakdown,
    recentPaidBookings,
    topRevenuePeriods,
    setViewMode,
  } = useRevenueReportPage();

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-4 font-sans text-[#3b2a14] sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold">รายงานภาพรวม</h1>
          <p className="mt-1 text-sm text-gray-500">สรุปรายได้ สถานะการจอง และการชำระเงินจากข้อมูลจริงในระบบ</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex rounded-2xl border border-gray-100 bg-white p-1.5 shadow-sm">
            {(["daily", "monthly", "yearly"] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                  viewMode === mode ? "bg-[#3b2a14] text-white shadow-md" : "text-gray-500 hover:text-[#3b2a14]"
                }`}
              >
                {mode === "daily" ? "รายวัน" : mode === "monthly" ? "รายเดือน" : "รายปี"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => downloadReportCsv(bookings)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#BFA054] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#a98d47]"
          >
            <Download size={18} /> ดาวน์โหลด CSV
          </button>
        </div>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {metricCards.map((card) => {
          const Icon = iconMap[card.icon];
          return (
            <div key={card.label} className={`rounded-2xl border border-gray-100 border-l-4 bg-white p-5 shadow-sm ${card.accent}`}>
              <div className="mb-3 flex items-center justify-between text-gray-400"><Icon size={18} /></div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-gray-400">{card.label}</p>
              <h2 className="mt-2 text-2xl font-serif font-bold text-[#3b2a14]">{card.value}</h2>
              <p className="mt-2 text-sm text-gray-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr,0.9fr]">
        <RevenueChartSection loading={loading} viewMode={viewMode} revenueData={revenueData} maxAmount={maxAmount} />
        <RevenueBreakdownSection totalBookings={metrics.totalBookings} statusBreakdown={statusBreakdown} paymentBreakdown={paymentBreakdown} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[0.95fr,1.05fr]">
        <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="mb-5 text-lg font-bold text-[#3b2a14]">ช่วงเวลาที่สร้างรายได้สูงสุด</h3>
          <div className="space-y-3">
            {topRevenuePeriods.length === 0 ? (
              <div className="rounded-2xl bg-[#fcfbf8] px-4 py-10 text-center text-sm text-gray-400">ยังไม่มีข้อมูล</div>
            ) : (
              topRevenuePeriods.map((item, index) => (
                <div key={`${item.key}-${index}`} className="flex items-center justify-between rounded-2xl bg-[#fcfbf8] px-4 py-4">
                  <div>
                    <p className="text-sm font-bold text-[#3b2a14]">{item.label}</p>
                    <p className="text-xs text-gray-400">{item.count} รายการชำระสำเร็จ</p>
                  </div>
                  <p className="text-base font-serif font-bold">{formatReportCurrency(item.amount)}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="mb-5 text-lg font-bold text-[#3b2a14]">รายการชำระล่าสุด</h3>
          {recentPaidBookings.length === 0 ? (
            <div className="rounded-2xl bg-[#fcfbf8] px-4 py-10 text-center text-sm text-gray-400">ยังไม่มีรายการชำระสำเร็จ</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-50 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
                    <th className="px-3 py-3">รหัสจอง</th>
                    <th className="px-3 py-3">ลูกค้า</th>
                    <th className="px-3 py-3">เช็คอิน</th>
                    <th className="px-3 py-3">ยอดรวม</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPaidBookings.map((booking) => (
                    <tr key={booking.id} className="border-b border-gray-50 last:border-b-0">
                      <td className="px-3 py-4 font-mono text-xs text-gray-500">{booking.booking_code}</td>
                      <td className="px-3 py-4 font-semibold text-[#3b2a14]">{booking.guest_name}</td>
                      <td className="px-3 py-4 text-gray-500">{new Date(booking.check_in).toLocaleDateString("th-TH")}</td>
                      <td className="px-3 py-4 font-serif font-bold">{formatReportCurrency(booking.total_price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default RevenueReportScreen;
