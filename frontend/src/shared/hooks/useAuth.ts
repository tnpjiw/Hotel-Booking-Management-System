import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import type { LoginData, RegisterData } from "../types/authTypes";
import * as authService from "../services/authService";
import { getApiErrorMessage } from "../utils/apiError";
import {
  isStrongPassword,
  passwordRequirementsText,
} from "../utils/passwordPolicy";
import { useAuthContext } from "./useAuthContext";

const useAuth = () => {
  const navigate = useNavigate();
  const { user, setUser, isLoggedIn, checkAuth } = useAuthContext();

  const [form, setForm] = useState<RegisterData>({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
    phone: "",
  });

  const [formLogin, setFormLogin] = useState<LoginData>({
    email: "",
    password: "",
  });

  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleRegisterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormLogin((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!acceptedTerms) {
      await Swal.fire({
        icon: "warning",
        title: "ยังไม่ได้ยอมรับเงื่อนไข",
        text: "กรุณายอมรับข้อกำหนดก่อนสมัครสมาชิก",
      });
      return;
    }

    if (!isStrongPassword(form.password)) {
      await Swal.fire({
        icon: "warning",
        title: "รหัสผ่านยังไม่ปลอดภัยพอ",
        text: passwordRequirementsText,
      });
      return;
    }

    if (form.password !== form.confirm_password) {
      await Swal.fire({
        icon: "warning",
        title: "ยืนยันรหัสผ่านไม่ตรงกัน",
        text: "กรุณาตรวจสอบรหัสผ่านและยืนยันรหัสผ่านให้ตรงกันอีกครั้ง",
      });
      return;
    }

    try {
      await authService.register(form);
      await Swal.fire({
        icon: "success",
        title: "สมัครสมาชิกสำเร็จ",
        text: "สามารถเข้าสู่ระบบได้ทันที",
        confirmButtonColor: "#BFA054",
      });
      navigate("/login");
    } catch (error: unknown) {
      const errorMsg = getApiErrorMessage(error, "สมัครสมาชิกไม่สำเร็จ");
      await Swal.fire({ icon: "error", title: "เกิดข้อผิดพลาด", text: errorMsg });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await authService.login(formLogin);
      const loggedInUser = response.data.user;
      setUser(loggedInUser);
      await checkAuth();

      const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 1200,
        timerProgressBar: true,
      });

      await Toast.fire({ icon: "success", title: "เข้าสู่ระบบสำเร็จ" });

      navigate(loggedInUser.role === "admin" ? "/admin" : "/");
    } catch (error: unknown) {
      const errorMsg = getApiErrorMessage(error, "เข้าสู่ระบบไม่สำเร็จ");
      await Swal.fire({ icon: "error", title: "เข้าสู่ระบบไม่สำเร็จ", text: errorMsg });
    }
  };

  const handleLogout = async (callback?: () => void) => {
    const result = await Swal.fire({
      title: "ต้องการออกจากระบบ?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#D4A03D",
      cancelButtonColor: "#d33",
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      await authService.logout();
      setUser(null);
      if (callback) callback();
      navigate("/login");
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  const handleCheckboxChange = () => setAcceptedTerms((prev) => !prev);

  return {
    user,
    isLoggedIn,
    form,
    formLogin,
    acceptedTerms,
    handleRegisterChange,
    handleLoginChange,
    handleRegister,
    handleLogin,
    handleLogout,
    handleCheckboxChange,
  };
};

export default useAuth;
