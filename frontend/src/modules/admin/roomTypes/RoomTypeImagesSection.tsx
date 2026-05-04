import { ImagePlus, Trash2, Upload } from "lucide-react";
import { resolveImageUrl } from "../../../shared/utils/imageUrl";
import { hasImageContent, type EditableRoomImage, type RoomTypeFormState } from "./roomTypeManagement.utils";

type RoomTypeImagesSectionProps = {
  form: RoomTypeFormState;
  previewImages: string[];
  uploading: boolean;
  onRemoveImage: (index: number) => void;
  onAppendFiles: (files: FileList | File[]) => Promise<void>;
  onUploadImage: (index: number, file?: File | null) => Promise<void>;
};

type RoomTypeImageCardProps = {
  image: EditableRoomImage;
  index: number;
  previewUrl: string;
  uploading: boolean;
  onRemoveImage: (index: number) => void;
  onUploadImage: (index: number, file?: File | null) => Promise<void>;
};

const RoomTypeImageCard = ({
  image,
  index,
  previewUrl,
  uploading,
  onRemoveImage,
  onUploadImage,
}: RoomTypeImageCardProps) => (
  <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
    <div className="mb-3 flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-[#3b2a14]">รูปที่ {index + 1}</p>
        <p className="text-xs text-gray-400">{index === 0 ? "รูปหลักของประเภทห้องพัก" : "รูปประกอบเพิ่มเติม"}</p>
      </div>

      <button
        type="button"
        onClick={() => onRemoveImage(index)}
        className="rounded-lg p-2 text-gray-400 transition-all hover:bg-red-50 hover:text-red-500"
      >
        <Trash2 size={16} />
      </button>
    </div>

    <div className="grid gap-4 sm:grid-cols-[140px,1fr] sm:items-center">
      <div className="overflow-hidden rounded-2xl border border-dashed border-[#d8c59b] bg-[#f9f5ec]">
        {previewUrl ? (
          <img src={previewUrl} alt={`preview-${index + 1}`} className="aspect-[4/3] h-full w-full object-cover" />
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center px-3 text-center text-xs text-gray-400">
            ยังไม่ได้เลือกรูปสำหรับรายการนี้
          </div>
        )}
      </div>

      <div className="space-y-3">
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#d8c59b] bg-white px-4 py-3 text-sm font-semibold text-[#3b2a14] transition-all hover:bg-[#f8f2e4]">
          <Upload size={16} />
          {uploading ? "กำลังอัปโหลด..." : previewUrl ? "เปลี่ยนรูป" : "อัปโหลดรูป"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              void onUploadImage(index, event.target.files?.[0]);
              event.currentTarget.value = "";
            }}
          />
        </label>

        <p className="text-xs leading-relaxed text-gray-500">รองรับไฟล์ JPG, PNG, WEBP และ GIF</p>

        {image.file_name && <p className="text-xs font-medium text-[#3b2a14]">ไฟล์ล่าสุด: {image.file_name}</p>}
      </div>
    </div>
  </div>
);

export const RoomTypeImagesSection = ({
  form,
  previewImages,
  uploading,
  onRemoveImage,
  onAppendFiles,
  onUploadImage,
}: RoomTypeImagesSectionProps) => (
  <div className="rounded-[1.75rem] border border-gray-100 bg-[#fcfcf9] p-4 sm:p-5">
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="text-lg font-bold">รูปภาพประเภทห้องพัก</h3>
        <p className="mt-1 text-sm text-gray-500">
          อัปโหลดได้หลายรูป เพื่อใช้ทั้งในหน้าจัดการและหน้าลูกค้า โดยรูปแรกจะถูกใช้เป็นรูปหลัก
        </p>
      </div>

      <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#3b2a14] px-4 py-2.5 text-sm font-semibold text-white">
        <ImagePlus size={16} />
        {uploading ? "กำลังอัปโหลด..." : "เพิ่มหลายรูปพร้อมกัน"}
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => {
            void onAppendFiles(event.target.files || []);
            event.currentTarget.value = "";
          }}
        />
      </label>
    </div>

    {form.images.length === 1 && !hasImageContent(form.images[0]) ? (
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-[#d8c59b] bg-white px-6 py-10 text-center transition-all hover:bg-[#f8f2e4]">
        <Upload size={24} className="mb-3 text-[#BFA054]" />
        <p className="text-base font-semibold text-[#3b2a14]">เริ่มต้นด้วยการอัปโหลดรูปประเภทห้องพัก</p>
        <p className="mt-2 text-sm text-gray-500">
          เลือกได้หลายรูปในครั้งเดียว และยังสามารถเปลี่ยนหรือลบแต่ละรูปภายหลังได้
        </p>
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => {
            void onAppendFiles(event.target.files || []);
            event.currentTarget.value = "";
          }}
        />
      </label>
    ) : (
      <div className="max-h-[44vh] space-y-3 overflow-y-auto pr-1">
        {form.images.map((image, index) => (
          <RoomTypeImageCard
            key={image.local_id}
            image={image}
            index={index}
            previewUrl={image.upload_data || resolveImageUrl(image.image_url)}
            uploading={uploading}
            onRemoveImage={onRemoveImage}
            onUploadImage={onUploadImage}
          />
        ))}
      </div>
    )}

    {previewImages.length > 0 && (
      <div className="mt-6 rounded-2xl border border-[#eadfc4] bg-white p-4">
        <p className="mb-3 text-sm font-semibold text-[#3b2a14]">ตัวอย่างภาพรวมที่จะแสดงบนหน้าเว็บ</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {previewImages.slice(0, 4).map((imageUrl, index) => (
            <div key={`${imageUrl}-${index}`} className="overflow-hidden rounded-xl border border-gray-100 bg-white">
              <img src={imageUrl} alt={`preview-grid-${index + 1}`} className="aspect-[4/3] h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);
