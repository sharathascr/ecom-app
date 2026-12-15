import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  isLoggedIn: false,
};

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
