import type { RoomType, RoomTypeImage } from "../../../shared/types/roomCategoryTypes";

export type EditableRoomImage = RoomTypeImage & {
  local_id: string;
};

export type RoomTypeFormState = {
  name: string;
  price: number;
  description: string;
  is_active: boolean;
  images: EditableRoomImage[];
};

export const MAX_ROOM_TYPE_IMAGES = 12;
export const MAX_ROOM_TYPE_IMAGE_BYTES = 8 * 1024 * 1024;

export const createImageItem = (image?: Partial<RoomTypeImage>): EditableRoomImage => ({
  local_id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  image_url: image?.image_url || "",
  sort_order: image?.sort_order ?? 0,
  upload_data: image?.upload_data,
  file_name: image?.file_name,
  mime_type: image?.mime_type,
});

export const createEmptyRoomTypeForm = (): RoomTypeFormState => ({
  name: "",
  price: 0,
  description: "",
  is_active: true,
  images: [createImageItem()],
});

export const withSequentialSortOrder = <T extends { sort_order?: number }>(images: T[]) =>
  images.map((image, index) => ({
    ...image,
    sort_order: index,
  }));

export const createRoomTypeFormFromRoomType = (roomType: RoomType): RoomTypeFormState => ({
  name: roomType.name,
  price: roomType.price,
  description: roomType.description,
  is_active: roomType.is_active,
  images:
    roomType.images.length > 0
      ? roomType.images.map((image, index) =>
          createImageItem({
            image_url: image.image_url,
            sort_order: image.sort_order ?? index,
            file_name: image.image_url.split("/").pop(),
          }),
        )
      : [createImageItem()],
});

export const hasImageContent = (image?: Partial<RoomTypeImage>) =>
  Boolean(image?.image_url?.trim() || image?.upload_data?.trim());

export const normalizeRoomTypeImages = (images: EditableRoomImage[]): RoomTypeImage[] =>
  withSequentialSortOrder(
    images
      .map((image) => ({
        image_url: image.image_url,
        upload_data: image.upload_data,
        file_name: image.file_name,
        mime_type: image.mime_type,
        sort_order: image.sort_order,
      }))
      .filter((image) => hasImageContent(image)),
  );

export const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("อ่านไฟล์รูปภาพไม่สำเร็จ"));
    reader.readAsDataURL(file);
  });

