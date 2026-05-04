export interface RegisterData {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  confirm_password: string;
  role?: "admin" | "customer";
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  phone?: string | null;
  role: "admin" | "customer";
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
}

export interface MeResponse {
  status: string;
  user: AuthUser;
}
