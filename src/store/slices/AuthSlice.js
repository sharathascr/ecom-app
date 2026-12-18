import { createSlice } from "@reduxjs/toolkit";
import { getAccessToken, getStoredUser } from "../../services/authSession";

const initialState = (() => {
  const user = getStoredUser();
  return {
    user,
    isLoggedIn: Boolean(user && getAccessToken()),
  };
})();

export const AuthSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setLogin(state, action) {
      state.isLoggedIn = true;
      state.user = action.payload.user;
    },
    setLogout() {
      return initialState;
    },
  },
});

export const { setLogin, setLogout } = AuthSlice.actions;
