import { makeLine } from '../pizza.js';
import { read, save } from './storage';
import { configureStore } from '@reduxjs/toolkit';
import userReducer from './features/user/userSlice';
import cartReducer from './features/cart/cartSlice';

const store = configureStore({
  preloadedState: { cart: { cart: read('cart').map(makeLine) } },
  reducer: {
    user: userReducer,
    cart: cartReducer,
  },
});

export default store;
store.subscribe(() => save('cart', store.getState().cart.cart));
