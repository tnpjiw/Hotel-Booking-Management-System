export interface Room {
  id: number;
  room_number: string;
  room_type_id: number;
  status: "available" | "maintenance";
  is_active: boolean;
}

export interface CreateRoomData {
  room_number: string;
  room_type_id: number;
  status?: Room["status"];
  is_active?: boolean;
}
