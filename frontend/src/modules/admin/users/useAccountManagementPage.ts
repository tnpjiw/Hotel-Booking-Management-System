import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { useAuthContext } from "../../../shared/hooks/useAuthContext";
import * as usersApi from "../../../shared/services/usersApi";
import type { AppUser, CreateUserData, UpdateUserData } from "../../../shared/types/userTypes";
import { getApiErrorMessage } from "../../../shared/utils/apiError";
import {
  isStrongPassword,
  passwordRequirementsText,
} from "../../../shared/utils/passwordPolicy";
import { emptyAdminForm, emptyEditForm, type EditUserForm, type UserFilter } from "./userManagement.constants";

const normalizeKeyword = (value: string) => value.trim().toLowerCase();
const matchesUserSearch = (user: AppUser, search: string) => {
  const keyword = normalizeKeyword(search);
  if (!keyword) return true;
  return user.full_name.toLowerCase().includes(keyword) || user.email.toLowerCase().includes(keyword) || (user.phone || "").toLowerCase().includes(keyword);
};
const filterUsersByRoleAndStatus = (users: AppUser[], role: AppUser["role"], filter: UserFilter, search: string) =>
  users.filter((user) => user.role === role && user.is_active === (filter === "active") && matchesUserSearch(user, search));
const createEditFormFromUser = (user: AppUser): EditUserForm => ({ full_name: user.full_name, email: user.email, phone: user.phone ?? "" });
const isAdminFormComplete = (form: CreateUserData) => Boolean(form.full_name && form.email && form.password && form.phone);
const isEditFormComplete = (form: EditUserForm) => Boolean(form.full_name.trim() && form.email.trim() && form.phone.trim());
const buildEditUserPayload = (form: EditUserForm): UpdateUserData => ({ full_name: form.full_name.trim(), email: form.email.trim(), phone: form.phone.trim() });

export const useAccountManagementPage = () => {
  const { user: currentUser, setUser } = useAuthContext();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [adminFilter, setAdminFilter] = useState<UserFilter>("active");
  const [customerFilter, setCustomerFilter] = useState<UserFilter>("active");
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [adminForm, setAdminForm] = useState<CreateUserData>(emptyAdminForm);
  const [editForm, setEditForm] = useState<EditUserForm>(emptyEditForm);
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [updatingUser, setUpdatingUser] = useState(false);

  useEffect(() => {
    usersApi
      .getUsers()
      .then(setUsers)
      .catch((loadError: unknown) => setError(getApiErrorMessage(loadError, "โหลดข้อมูลผู้ใช้งานไม่สำเร็จ")))
      .finally(() => setLoading(false));
  }, []);

  const admins = useMemo(() => filterUsersByRoleAndStatus(users, "admin", adminFilter, search), [users, adminFilter, search]);
  const customers = useMemo(() => filterUsersByRoleAndStatus(users, "customer", customerFilter, search), [users, customerFilter, search]);

  const closeAdminModal = () => { setIsAdminModalOpen(false); setAdminForm(emptyAdminForm); };
  const openAdminModal = () => { setIsAdminModalOpen(true); setError(""); };
  const openEditModal = (user: AppUser) => {
    setEditingUser(user);
    setEditForm(createEditFormFromUser(user));
    setError("");
    setIsEditModalOpen(true);
  };
  const closeEditModal = () => {
    setEditingUser(null);
    setEditForm(emptyEditForm);
    setIsEditModalOpen(false);
  };

  const syncCurrentUser = (updated: AppUser) => {
    if (currentUser?.id !== updated.id) return;
    setUser((prev) => prev ? { ...prev, full_name: updated.full_name, email: updated.email, phone: updated.phone, role: updated.role } : prev);
  };

  const updateAdminForm = <K extends keyof CreateUserData>(field: K, value: CreateUserData[K]) => setAdminForm((prev) => ({ ...prev, [field]: value }));
  const updateEditForm = <K extends keyof EditUserForm>(field: K, value: EditUserForm[K]) => setEditForm((prev) => ({ ...prev, [field]: value }));

  const handleCreateAdmin = async () => {
    if (!isAdminFormComplete(adminForm)) return setError("กรุณากรอกข้อมูลให้ครบถ้วน");
    if (!isStrongPassword(adminForm.password)) {
      return setError(passwordRequirementsText);
    }

    setCreatingAdmin(true);
    try {
      const created = await usersApi.createUser(adminForm);
      setUsers((prev) => [...prev, created]);
      closeAdminModal();
      setAdminFilter("active");
    } catch (submitError: unknown) {
      setError(getApiErrorMessage(submitError, "สร้างบัญชีแอดมินไม่สำเร็จ"));
    } finally {
      setCreatingAdmin(false);
    }
  };

  const handleUpdateUser = async () => {
    if (!editingUser) return;
    if (!isEditFormComplete(editForm)) return setError("กรุณากรอกข้อมูลให้ครบถ้วน");

    setUpdatingUser(true);
    try {
      const updated = await usersApi.updateUser(editingUser.id, buildEditUserPayload(editForm));
      setUsers((prev) => prev.map((user) => (user.id === updated.id ? updated : user)));
      syncCurrentUser(updated);
      closeEditModal();
    } catch (submitError: unknown) {
      setError(getApiErrorMessage(submitError, "บันทึกข้อมูลผู้ใช้ไม่สำเร็จ"));
    } finally {
      setUpdatingUser(false);
    }
  };

  const handleDeactivate = async (user: AppUser) => {
    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: "ยืนยันการปิดการใช้งานบัญชี",
      text: `บัญชี ${user.full_name} จะถูกเปลี่ยนเป็นสถานะปิดการใช้งาน`,
      showCancelButton: true,
      confirmButtonText: "ปิดการใช้งาน",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#7f1d1d",
    });
    if (!isConfirmed) return;

    try {
      const updated = await usersApi.deleteUser(user.id);
      setUsers((prev) => prev.map((item) => (item.id === user.id ? updated : item)));
      syncCurrentUser(updated);
    } catch (submitError: unknown) {
      setError(getApiErrorMessage(submitError, "ปิดการใช้งานบัญชีไม่สำเร็จ"));
    }
  };

  const handleReactivate = async (user: AppUser) => {
    const { isConfirmed } = await Swal.fire({
      icon: "question",
      title: "ยืนยันการเปิดใช้งานบัญชี",
      text: `ต้องการเปิดใช้งานบัญชี ${user.full_name} อีกครั้งหรือไม่`,
      showCancelButton: true,
      confirmButtonText: "เปิดใช้งาน",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#166534",
    });
    if (!isConfirmed) return;

    try {
      const updated = await usersApi.updateUser(user.id, { is_active: true });
      setUsers((prev) => prev.map((item) => (item.id === user.id ? updated : item)));
      syncCurrentUser(updated);
    } catch (submitError: unknown) {
      setError(getApiErrorMessage(submitError, "เปิดใช้งานบัญชีกลับไม่สำเร็จ"));
    }
  };

  return {
    loading,
    error,
    search,
    adminFilter,
    customerFilter,
    isAdminModalOpen,
    isEditModalOpen,
    editingUser,
    adminForm,
    editForm,
    creatingAdmin,
    updatingUser,
    admins,
    customers,
    setSearch,
    setAdminFilter,
    setCustomerFilter,
    openAdminModal,
    closeAdminModal,
    openEditModal,
    closeEditModal,
    updateAdminForm,
    updateEditForm,
    handleCreateAdmin,
    handleUpdateUser,
    handleDeactivate,
    handleReactivate,
  };
};
