import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from 'react-router-dom';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Pizza, ShoppingBag, ReceiptText, MapPin } from 'lucide-react';
import { getTotalCartQuantity } from './features/cart/cartSlice';
import Menu from './Menu';
import { Cart, Checkout, Orders, Order } from './Orders';
function Layout() {
  const { pathname } = useLocation();
  const count = useSelector(getTotalCartQuantity);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <header>
        <nav>
          <Link className="logo" to="/">
            <Pizza aria-hidden="true" />
            myPizza
          </Link>
          <span className="city">
            <MapPin size={17} /> New Delhi
          </span>
          <Link className="orders" to="/orders">
            <ReceiptText size={19} /> Orders
          </Link>
          <Link className="btn" to="/cart">
            <ShoppingBag size={18} />
            Cart <b>{count}</b>
          </Link>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Menu />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order/new" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/order/:orderId" element={<Order />} />
          <Route path="*" element={<Link to="/">Back to menu</Link>} />
        </Routes>
      </main>
    </>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
