import { configureStore } from "@reduxjs/toolkit";
import { cartSlice } from "./slices/cartSlice";
import { filterSlice } from "./slices/filterSlice";
import { AuthSlice } from "./slices/AuthSlice";

const store = configureStore({
    reducer:{
        cart:cartSlice.reducer,
        filter:filterSlice.reducer,
        auth:AuthSlice.reducer
    }
});

export default store;