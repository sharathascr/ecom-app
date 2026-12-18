import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  minPrice: 0,
  maxPrice: 1000,
  sortByPrice: null,
  category: "",
};

export const filterSlice = createSlice({
  name: "filter",
  initialState,
  reducers: {
    setMaxPrice(state, action) {
      state.maxPrice = action.payload;
    },
    setMinPrice(state, action) {
      state.minPrice = action.payload;
    },
    setSortByPrice(state, action){
      state.sortByPrice=action.payload;
    },
    setCategory(state, action) {
      state.category = action.payload;
    },
    resetFilters() {
      return initialState;
    },
  },
});

export const {
  setMinPrice,
  setMaxPrice,
  setSortByPrice,
  setCategory,
  resetFilters,
} = filterSlice.actions;
