export interface Booking {
  id: number;
  booking_code: string;
  users_id?: number | null;
  guest_name: string;
  guest_email: string;
  guest_phone?: string | null;
  room_type_name?: string | null;
  room_quantity?: number | string | null;
  check_in: string;
  check_out: string;
  total_price: number;
  payment_status: "pending" | "paid" | "failed" | "refunded";
  status: "booked" | "checked_in" | "completed" | "cancelled";
  booking_rooms?: BookingRoom[];
  cancelled_at?: string | null;
  cancellation_reason?: string | null;
  checked_in_at?: string | null;
  checked_out_at?: string | null;
  created_at?: string;
  payment_slip_url?: string | null;
  payment_submitted_at?: string | null;
  payment_confirmed_by?: number | null;
  payment_confirmed_at?: string | null;
  payment_confirmed_by_name?: string | null;
  cancelled_by?: number | null;
  cancelled_by_name?: string | null;
}

export interface BookingRoom {
  id: number;
  room_id: number;
  room_type_id?: number;
  room_number?: string;
  room_type_name?: string;
  price: number;
  nights: number;
  subtotal?: number;
  booking_id?: number;
}

export interface BookingItemInput {
  room_type_id: number;
  quantity: number;
}

export interface CreateBookingData {
  guest_name: string;
  guest_email: string;
  guest_phone?: string;
  check_in: string;
  check_out: string;
  booking_items?: BookingItemInput[];
  room_type_id?: number;
  quantity?: number;
  payment_slip_upload?: string;
  payment_slip_file_name?: string;
}

export interface UpdateGuestInfoData {
  guest_name?: string;
  guest_email?: string;
  guest_phone?: string;
}

export interface UpdateBookingRoomData {
  booking_id?: number;
  room_id?: number;
  price?: number;
  night?: number;
}

export interface BookingActionResponse<T = Booking> {
  success: boolean;
  message: string;
  data: T;
}

export interface BookingLookupData {
  booking_code: string;
  guest_email?: string;
  guest_phone?: string;
}

export interface SubmitPaymentSlipData {
  payment_slip_upload: string;
  payment_slip_file_name?: string;
}
