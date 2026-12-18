import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import cartService from "../../services/cartService";

function fromServerCart(data) {
  return {
    cart: data.items.map(({ product, quantity }) => ({ ...product, quantity })),
    totals: {
      itemCount: data.itemCount,
      subtotal: data.subtotal,
      originalTotal: data.originalTotal,
      discountTotal: data.discountTotal,
    },
  };
}

function mergeLocalItem(cart, product, quantity) {
  const existing = cart.find((item) => String(item.id) === String(product.id));
  if (existing) existing.quantity = Number(existing.quantity) + Number(quantity);
  else cart.push({ ...product, quantity: Number(quantity) || 1 });
}

export const loadCart = createAsyncThunk("cart/load", async (_, { getState }) => {
  const { cart } = getState().cart;
  if (!getState().auth.isLoggedIn) {
    return { cart, totals: null, remote: false };
  }

  const response = cart.length
    ? await cartService.mergeItems(cart)
    : await cartService.getCart();
  return { ...fromServerCart(response), remote: true };
});

export const addCartItem = createAsyncThunk(
  "cart/addItem",
  async ({ product, quantity = 1 }, { getState }) => {
    const state = getState();
    if (!state.auth.isLoggedIn || !state.cart.isRemote) {
      const currentQuantity =
        state.cart.cart.find((item) => String(item.id) === String(product.id))?.quantity || 0;
      if (currentQuantity + Number(quantity) > Number(product.stock)) {
        throw new Error("Requested quantity exceeds available stock.");
      }
      return { remote: false, product, quantity };
    }
    return {
      remote: true,
      ...fromServerCart(await cartService.addItem(product.id, Number(quantity))),
    };
  },
);

export const updateCartItem = createAsyncThunk(
  "cart/updateItem",
  async ({ productId, quantity }, { getState }) => {
      const state = getState();
      if (!state.auth.isLoggedIn || !state.cart.isRemote) {
        const product = state.cart.cart.find((item) => String(item.id) === String(productId));
        if (!product || Number(quantity) > Number(product.stock)) {
          throw new Error("Requested quantity is not available.");
        }
      return { remote: false, productId, quantity: Number(quantity) };
    }
    return {
      remote: true,
      ...fromServerCart(await cartService.updateItem(productId, Number(quantity))),
    };
  },
);

export const removeCartItem = createAsyncThunk(
  "cart/removeItem",
  async (productId, { getState }) => {
    const state = getState();
    if (!state.auth.isLoggedIn || !state.cart.isRemote) return { remote: false, productId };
    return {
      remote: true,
      ...fromServerCart(await cartService.removeItem(productId)),
    };
  },
);

const initialState = {
  cart: [],
  totals: null,
  isRemote: false,
  isLoading: false,
  error: null,
};

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addProduct(state, action) {
      mergeLocalItem(
        state.cart,
        action.payload,
        action.payload.quantity ?? 1,
      );
      state.totals = null;
      state.isRemote = false;
    },
    removeProduct(state, action) {
      const productId = action.payload?.id ?? action.payload;
      state.cart = state.cart.filter((product) => String(product.id) !== String(productId));
      state.totals = null;
      state.isRemote = false;
    },
    updateQuantity(state, action) {
      const { productId, quantity } = action.payload;
      const product = state.cart.find((item) => String(item.id) === String(productId));
      if (product) product.quantity = Number(quantity);
      state.totals = null;
      state.isRemote = false;
    },
    clearCart(state) {
      state.cart = [];
      state.totals = null;
      state.isRemote = false;
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(loadCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadCart.fulfilled, (state, action) => {
        state.cart = action.payload.cart;
        state.totals = action.payload.totals;
        state.isRemote = action.payload.remote;
        state.isLoading = false;
      })
      .addCase(loadCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message;
      })
      .addCase(addCartItem.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addCartItem.fulfilled, (state, action) => {
        if (action.payload.remote) {
          state.cart = action.payload.cart;
          state.totals = action.payload.totals;
          state.isRemote = true;
        } else {
          mergeLocalItem(state.cart, action.payload.product, action.payload.quantity);
          state.totals = null;
          state.isRemote = false;
        }
        state.isLoading = false;
      })
      .addCase(addCartItem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message;
      })
      .addCase(updateCartItem.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        if (action.payload.remote) {
          state.cart = action.payload.cart;
          state.totals = action.payload.totals;
          state.isRemote = true;
        } else {
          const item = state.cart.find(
            (product) => String(product.id) === String(action.payload.productId),
          );
          if (item) item.quantity = action.payload.quantity;
          state.totals = null;
        }
        state.isLoading = false;
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message;
      })
      .addCase(removeCartItem.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        if (action.payload.remote) {
          state.cart = action.payload.cart;
          state.totals = action.payload.totals;
          state.isRemote = true;
        } else {
          state.cart = state.cart.filter(
            (product) => String(product.id) !== String(action.payload.productId),
          );
          state.totals = null;
        }
        state.isLoading = false;
      })
      .addCase(removeCartItem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message;
      });
  },
});

export const { addProduct, removeProduct, updateQuantity, clearCart } = cartSlice.actions;
