import { createSlice } from "@reduxjs/toolkit";

const DEFAULT_CATEGORIES = [
  { catName: "Fruits & Vegetables", catIcon: "🥕" },
  { catName: "Dairy & Bakery", catIcon: "🍞" },
  { catName: "Snacks & Beverages", catIcon: "🥤" },
  { catName: "Rice, Atta & Pulses", catIcon: "🌾" },
  { catName: "Spices & Oils", catIcon: "🌶️" },
  { catName: "Packaged Foods", catIcon: "📦" },
  { catName: "Cleaning & Household", catIcon: "🧹" },
  { catName: "Personal Care", catIcon: "🧴" },
];

const initialState = {
  categories: DEFAULT_CATEGORIES,
  showAllCategoryEnable: false,
};

const categorySlice = createSlice({
  name: "category",
  initialState,
  reducers: {
    toggleShowAllCategoryEnable: (state) => {
      state.showAllCategoryEnable = !state.showAllCategoryEnable;
    },
  },
});

export const { toggleShowAllCategoryEnable } = categorySlice.actions;

export default categorySlice.reducer;
