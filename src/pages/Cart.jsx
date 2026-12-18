import { useSelector } from "react-redux";
import CartItem from "../components/CartItem";
import "../styles/Cart.css";
import Checkout from "../components/Checkout";
import { Link } from "react-router-dom";
import { BsCart3 } from "react-icons/bs";

function Cart() {
  const { cart, isLoading } = useSelector((state) => state.cart);
  return (
    <div className="cart-container">
      <header className="cart-heading">
        <p className="hero-eyebrow">GOOD CHOICES, ALL IN ONE PLACE</p>
        <h1>Your cart</h1>
      </header>
      {isLoading && <p className="cart-loading" role="status">Syncing your cart...</p>}
      {cart.length === 0 ? (
        <div className="empty-cart">
          <span className="empty-cart-icon" aria-hidden="true"><BsCart3 /></span>
          <h2>Your cart is waiting for something good.</h2>
          <p>Explore the collection and add something you love.</p>
          <Link className="primary-button" to="/">Explore the store</Link>
        </div>
      ) : (
        <section className="cart-section">
          <ul className="cart-items-list">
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
