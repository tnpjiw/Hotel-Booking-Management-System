import type { CreateUserData } from "../../../shared/types/userTypes";

export type EditUserForm = {
  full_name: string;
  email: string;
  phone: string;
};

export type UserFilter = "active" | "inactive";

export const emptyAdminForm: CreateUserData = {
  full_name: "",
  email: "",
  phone: "",
  password: "",
  role: "admin",
};

export const emptyEditForm: EditUserForm = {
  full_name: "",
  email: "",
  phone: "",
};

