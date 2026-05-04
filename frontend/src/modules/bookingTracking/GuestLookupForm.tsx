import { Search } from "lucide-react";
import type { FormEvent } from "react";

type LookupFormState = {
  booking_code: string;
  guest_email: string;
};

type GuestLookupFormProps = {
  lookupLoading: boolean;
  lookupForm: LookupFormState;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void> | void;
  onChange: (next: LookupFormState) => void;
};

export const GuestLookupForm = ({
  lookupLoading,
  lookupForm,
  onSubmit,
  onChange,
}: GuestLookupFormProps) => (
  <form
    onSubmit={onSubmit}
    className="mb-5 rounded-[1.75rem] border border-[#eadfc4] bg-[#fcf8ef] p-4 sm:p-5"
  >
    <div className="mb-4 flex items-start gap-3">
      <div className="rounded-2xl bg-white p-3 text-[#BFA054] shadow-sm">
        <Search size={18} />
      </div>
      <div>
        <h2 className="text-base font-bold text-[#261A0D]">ค้นหารายการจองแบบ Guest</h2>
        <p className="mt-1 text-sm text-gray-500">
          ใช้รหัสการจองและอีเมลที่ใช้ตอนจอง หากเข้ามาจากอีเมล ระบบจะกรอกข้อมูลให้โดยอัตโนมัติ
        </p>
      </div>
    </div>

    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-600">รหัสการจอง</label>
        <input
          value={lookupForm.booking_code}
          onChange={(event) =>
            onChange({ ...lookupForm, booking_code: event.target.value })
          }
          placeholder="เช่น AB12CD34"
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#BFA054]"
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-600">อีเมลที่ใช้ตอนจอง</label>
        <input
          type="email"
          value={lookupForm.guest_email}
          onChange={(event) =>
            onChange({ ...lookupForm, guest_email: event.target.value })
          }
          placeholder="example@email.com"
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#BFA054]"
        />
      </div>
    </div>

    <div className="mt-4 flex justify-end">
      <button
        type="submit"
        disabled={lookupLoading}
        className="inline-flex items-center gap-2 rounded-xl bg-[#3b2a14] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Search size={15} /> {lookupLoading ? "กำลังค้นหา..." : "ค้นหารายการจอง"}
      </button>
    </div>
  </form>
);

