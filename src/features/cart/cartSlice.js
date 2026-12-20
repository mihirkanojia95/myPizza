import { createSlice } from '@reduxjs/toolkit';
import { makeLine } from '../../../pizza.js';

function setQuantity(line, quantity) {
  line.quantity = Math.min(99, quantity);
  line.totalPrice = line.quantity * line.unitPrice;
}
const cartSlice = createSlice({
  name: 'cart',
  initialState: { cart: [] },
  reducers: {
    addItem(state, { payload }) {
      const line = makeLine(payload);
      const match = state.cart.find((item) => item.lineId === line.lineId);
      if (match) setQuantity(match, match.quantity + line.quantity);
      else state.cart.push(line);
    },
    increaseItemQuantity(state, { payload }) {
      const item = state.cart.find((item) => item.lineId === payload);
      if (item) setQuantity(item, item.quantity + 1);
    },
    decreaseItemQuantity(state, { payload }) {
      const item = state.cart.find((item) => item.lineId === payload);
      if (!item) return;
      if (item.quantity === 1)
        state.cart = state.cart.filter((line) => line.lineId !== payload);
      else setQuantity(item, item.quantity - 1);
    },
    clearCart(state) {
      state.cart = [];
    },
  },
});
export const {
  addItem,
  increaseItemQuantity,
  decreaseItemQuantity,
  clearCart,
} = cartSlice.actions;
export default cartSlice.reducer;
export const getCart = (state) => state.cart.cart;
export const getTotalCartQuantity = (state) =>
  getCart(state).reduce((n, item) => n + item.quantity, 0);
export const getTotalCartPrice = (state) =>
  getCart(state).reduce((n, item) => n + item.totalPrice, 0);
