import authService from "../services/authService.js";
import asyncHandler from "../utils/asyncHandler.js";
import { success } from "../utils/response.js";

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.validated.body);
  return success(res, 201, "Account created successfully", result);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.validated.body);
  return success(res, 200, "Signed in successfully", result);
});

export const refresh = asyncHandler(async (req, res) => {
  const result = await authService.refresh(req.validated.body.refreshToken);
  return success(res, 200, "Tokens refreshed successfully", result);
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user.id);
  return success(res, 200, "Signed out successfully", null);
});

export const getProfile = asyncHandler(async (req, res) =>
  success(res, 200, "Profile retrieved successfully", authService.publicUser(req.user)),
);

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user, req.validated.body);
  return success(res, 200, "Profile updated successfully", user);
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user, req.validated.body);
  return success(res, 200, "Password changed successfully", null);
});
