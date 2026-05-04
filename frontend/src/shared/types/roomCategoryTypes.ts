export interface RoomTypeImage {
  id?: number;
  image_url: string;
  sort_order?: number;
  upload_data?: string;
  file_name?: string;
  mime_type?: string;
}

export interface RoomType {
  id: number;
  name: string;
  price: number;
  description: string;
  is_active: boolean;
  images: RoomTypeImage[];
}

export interface CreateRoomTypeData {
  name: string;
  price: number;
  description: string;
  is_active?: boolean;
  images: RoomTypeImage[];
}
