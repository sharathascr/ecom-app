import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  cart: [],
};

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addProduct(state, action) {
      state.cart.push({ ...action.payload, quantity: 1 });
    },
    removeProduct(state, action) {
      state.cart = state.cart.filter(
        (product) => product.id === action.payload.id,
      );
    },
    updateQuantity(state, action) {
      const { productId, quantity } = action.payload;
      const product = state.cart.find((item) => item.id === productId);
      if (product) {
        product.quantity = quantity;
      }
    },
  },
});

export const { addProduct, removeProduct, updateQuantity } = cartSlice.actions;
