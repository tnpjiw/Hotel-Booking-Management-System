import { Percent } from "lucide-react";
import { formatReportCurrency, type PaymentBreakdownItem, type StatusBreakdownItem } from "./reportPage.utils";

type RevenueBreakdownSectionProps = {
  totalBookings: number;
  statusBreakdown: StatusBreakdownItem[];
  paymentBreakdown: PaymentBreakdownItem[];
};

export const RevenueBreakdownSection = ({
  totalBookings,
  statusBreakdown,
  paymentBreakdown,
}: RevenueBreakdownSectionProps) => (
  <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 lg:p-8">
    <h3 className="mb-6 flex items-center gap-2 text-xl font-bold">
      <Percent size={20} className="text-[#BFA054]" />
      สัดส่วนสถานะ
    </h3>

    <div className="space-y-5">
      {statusBreakdown.map((item) => {
        const percentage = totalBookings > 0 ? (item.count / totalBookings) * 100 : 0;

        return (
          <div key={item.label}>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-semibold text-[#3b2a14]">{item.label}</span>
              <span className="text-gray-500">
                {item.count} รายการ ({percentage.toFixed(1)}%)
              </span>
            </div>
            <div className="h-3 rounded-full bg-gray-100">
              <div className={`h-3 rounded-full ${item.color}`} style={{ width: `${percentage}%` }} />
            </div>
          </div>
        );
      })}
    </div>

    <div className="mt-8 rounded-2xl bg-[#fcfbf8] p-4">
      <h4 className="mb-4 text-sm font-bold text-[#3b2a14]">สถานะการชำระเงิน</h4>
      <div className="space-y-3">
        {paymentBreakdown.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-xl bg-white px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <span className={`h-3 w-3 rounded-full ${item.color}`} />
              <div>
                <p className="text-sm font-semibold">{item.label}</p>
                <p className="text-xs text-gray-400">{item.count} รายการ</p>
              </div>
            </div>
            <p className="text-sm font-bold text-[#3b2a14]">{formatReportCurrency(item.amount)}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

