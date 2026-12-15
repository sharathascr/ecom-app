import { useSelector } from "react-redux";
import CartItem from "../components/CartItem";
import "../styles/Cart.css";
import Checkout from "../components/Checkout";

function Cart() {
  const { cart } = useSelector((state) => state.cart);
  return (
    <div className="cart-container">
      <h1>Cart</h1>
      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <section className="cart-section">
            <ul>
              {cart.map((product) => (
                <CartItem key={product.id} item={product} />
              ))}
            </ul>
          <div className="cart-checkout">
            <Checkout />
          </div>
        </section>
      )}
    </div>
  );
}

export default Cart;
