import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { getEnv } from "../config/env.js";

const SALT_ROUNDS = 12;

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function issueTokens(user) {
  const { jwtAccessSecret, jwtRefreshSecret } = getEnv();
  if (!jwtAccessSecret || !jwtRefreshSecret) {
    throw new AppError(500, "Authentication is not configured");
  }

  const tokenData = { sub: user.id, role: user.role, tokenVersion: user.tokenVersion };
  return {
    accessToken: jwt.sign(
      { ...tokenData, type: "access" },
      jwtAccessSecret,
      { expiresIn: "15m", issuer: "ecom-app" },
    ),
    refreshToken: jwt.sign(
      { ...tokenData, type: "refresh" },
      jwtRefreshSecret,
      { expiresIn: "7d", issuer: "ecom-app" },
    ),
  };
}

const authService = {
  async register({ name, email, password }) {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ name, email, passwordHash });
    return { user: publicUser(user), ...issueTokens(user) };
  },

  async login({ email, password }) {
    const user = await User.findOne({ email }).select("+passwordHash +tokenVersion");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new AppError(401, "Invalid email or password");
    }

    return { user: publicUser(user), ...issueTokens(user) };
  },

  async refresh(refreshToken) {
    const { jwtRefreshSecret } = getEnv();
    if (!jwtRefreshSecret) throw new AppError(500, "Authentication is not configured");

    let payload;
    try {
      payload = jwt.verify(refreshToken, jwtRefreshSecret, { issuer: "ecom-app" });
    } catch {
      throw new AppError(401, "Invalid or expired refresh token");
    }
    if (payload.type !== "refresh" || !payload.sub) {
      throw new AppError(401, "Invalid refresh token");
    }

    const user = await User.findById(payload.sub).select("+tokenVersion");
    if (!user || user.tokenVersion !== payload.tokenVersion) {
      throw new AppError(401, "Session is no longer valid");
    }
    return { user: publicUser(user), ...issueTokens(user) };
  },

  async logout(userId) {
    await User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });
  },

  async updateProfile(user, changes) {
    Object.assign(user, changes);
    await user.save();
    return publicUser(user);
  },

  async changePassword(user, { currentPassword, newPassword }) {
    const passwordUser = await User.findById(user.id).select("+passwordHash +tokenVersion");
    if (!passwordUser || !(await bcrypt.compare(currentPassword, passwordUser.passwordHash))) {
      throw new AppError(401, "Current password is incorrect");
    }

    passwordUser.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    passwordUser.tokenVersion += 1;
    await passwordUser.save();
  },

  publicUser,
  issueTokens,
};

export default authService;
