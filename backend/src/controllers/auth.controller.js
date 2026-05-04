import { catchAsync } from "../utils/catchAsync.js";
import * as authService from "../services/auth.service.js";

export const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const { token, user } = await authService.login(email, password);
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  };

  res.cookie("token", token, {
    ...cookieOptions,
  });

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user,
    },
  });
});

export const logout = (req, res) => {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  };

  res.clearCookie("token", {
    ...cookieOptions,
  });

  res.status(200).json({
    status: "success",
    message: "ออกจากระบบสำเร็จ",
  });
};

export const getMe = catchAsync(async (req, res) => {
  res.status(200).json({
    status: "success",
    user: req.user,
  });
});
