import { X } from "lucide-react";
import { RoomTypeImagesSection } from "./RoomTypeImagesSection";
import type { RoomTypeFormState } from "./roomTypeManagement.utils";

type RoomTypeFormModalProps = {
  isOpen: boolean;
  editId: number | null;
  form: RoomTypeFormState;
  previewImages: string[];
  saving: boolean;
  uploading: boolean;
  onClose: () => void;
  onSave: () => Promise<void>;
  onFieldChange: <K extends keyof RoomTypeFormState>(field: K, value: RoomTypeFormState[K]) => void;
  onRemoveImage: (index: number) => void;
  onAppendFiles: (files: FileList | File[]) => Promise<void>;
  onUploadImage: (index: number, file?: File | null) => Promise<void>;
};

export const RoomTypeFormModal = ({
  isOpen,
  editId,
  form,
  previewImages,
  saving,
  uploading,
  onClose,
  onSave,
  onFieldChange,
  onRemoveImage,
  onAppendFiles,
  onUploadImage,
}: RoomTypeFormModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#3b2a14]/60 p-3 backdrop-blur-sm sm:p-4">
      <div className="flex min-h-full items-start justify-center py-4 sm:items-center sm:py-6">
        <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] bg-white shadow-2xl">
          <div className="shrink-0 border-b border-gray-100 p-5 sm:p-7 lg:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold italic font-serif sm:text-3xl">
                  {editId ? "แก้ไขประเภทห้องพัก" : "เพิ่มประเภทห้องพักใหม่"}
                </h2>
                <p className="mt-1 text-xs font-bold uppercase tracking-widest text-gray-400">
                  Room Type Specification
                </p>
              </div>

              <button type="button" onClick={onClose} className="rounded-full p-2 text-gray-400 hover:bg-gray-100">
                <X size={24} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.95fr,1.05fr] lg:gap-7">
              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">
                    ประเภทห้องพัก
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) => onFieldChange("name", event.target.value)}
                    className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] px-5 py-3.5 text-base outline-none focus:border-[#BFA054]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">
                      ราคาต่อคืน
                    </label>
                    <input
                      type="number"
                      value={form.price || ""}
                      onChange={(event) => onFieldChange("price", Number(event.target.value))}
                      className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] px-5 py-3.5 text-base outline-none focus:border-[#BFA054]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">
                      สถานะการใช้งาน
                    </label>
                    <select
                      value={form.is_active ? "open" : "closed"}
                      onChange={(event) => onFieldChange("is_active", event.target.value === "open")}
                      className="w-full rounded-2xl border border-gray-100 bg-[#fcfcf9] px-5 py-3.5 text-base outline-none focus:border-[#BFA054]"
                    >
                      <option value="open">เปิดใช้งาน</option>
                      <option value="closed">ปิดใช้งาน</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-gray-400">
                    รายละเอียดห้องพัก
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(event) => onFieldChange("description", event.target.value)}
                    rows={5}
                    className="w-full resize-none rounded-2xl border border-gray-100 bg-[#fcfcf9] px-5 py-3.5 text-base outline-none focus:border-[#BFA054]"
                  />
                </div>
              </div>

              <RoomTypeImagesSection
                form={form}
                previewImages={previewImages}
                uploading={uploading}
                onRemoveImage={onRemoveImage}
                onAppendFiles={onAppendFiles}
                onUploadImage={onUploadImage}
              />
            </div>
          </div>

          <div className="mt-auto flex shrink-0 flex-col gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:px-7 lg:px-8">
            <button type="button" onClick={onClose} className="flex-1 py-4 text-base font-semibold text-gray-400 hover:text-[#3b2a14]">
              ปิด
            </button>
            <button
              type="button"
              onClick={() => void onSave()}
              disabled={saving || uploading}
              className="flex-1 rounded-2xl bg-[#BFA054] py-4 text-base font-semibold text-white shadow-xl shadow-[#BFA054]/20 transition-all hover:bg-[#a88d4a] disabled:opacity-50"
            >
              {saving ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
