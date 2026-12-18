import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import authenticate from "../middlewares/authenticate.js";
import validate from "../middlewares/validate.js";
import {
  changePasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  updateProfileSchema,
} from "../validators/schemas.js";
import {
  changePassword,
  getProfile,
  login,
  logout,
  refresh,
  register,
  updateProfile,
} from "../controllers/authController.js";

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Try again later.",
    errors: [],
  },
});

router.post("/register", loginLimiter, validate(registerSchema), register);
router.post("/login", loginLimiter, validate(loginSchema), login);
router.post("/refresh", loginLimiter, validate(refreshSchema), refresh);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getProfile);
router.patch("/me", authenticate, validate(updateProfileSchema), updateProfile);
router.patch("/password", authenticate, validate(changePasswordSchema), changePassword);

export default router;
