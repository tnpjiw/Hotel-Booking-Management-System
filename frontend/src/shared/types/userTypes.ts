export interface AppUser {
  id: number;
  full_name: string;
  email: string;
  phone?: string | null;
  role: "admin" | "customer";
  is_active: boolean;
}

export interface CreateUserData {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  role?: "admin" | "customer";
}

export interface UpdateUserData {
  full_name?: string;
  email?: string;
  phone?: string;
  is_active?: boolean;
  role?: "admin" | "customer";
}
