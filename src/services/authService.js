import apiClient from "./apiClient";
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  saveAuthSession,
} from "./authSession";

const authService = {
  async signup(userData) {
    const result = await apiClient.post("/auth/register", userData);
    saveAuthSession(result);
    return result.user;
  },

  async signin(email, password) {
    const result = await apiClient.post("/auth/login", { email, password });
    saveAuthSession(result);
    return result.user;
  },

  async logout() {
    try {
      await apiClient.post("/auth/logout", {});
    } finally {
      clearAuthSession();
    }
  },

  getProfile() {
    return apiClient.get("/auth/me");
  },

  updateProfile(changes) {
    return apiClient.patch("/auth/me", changes).then((user) => {
      saveAuthSession({
        user,
        accessToken: getAccessToken(),
        refreshToken: getRefreshToken(),
      });
      return user;
    });
  },
};

export default authService;
