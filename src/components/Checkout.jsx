import { useSelector } from "react-redux";
import "../styles/Checkout.css";

function Checkout() {
  const { cart } = useSelector((state) => state.cart);
  const totalPrice = cart.reduce((total, item) => {
    const discountedPrice = item.discountPercentage
      ? item.price - (item.price * item.discountPercentage) / 100
      : item.price;
    return total + discountedPrice * item.quantity;
  }, 0);
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  const totalDiscount = cart.reduce((total, item) => {
    const discount = item.discountPercentage
      ? (item.price * item.discountPercentage) / 100
      : 0;
    return total + discount * item.quantity;
  }, 0);
  const originalTotalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>
      <p className="total-items">
        Total Items: <span>{totalItems}</span>
      </p>
      <p className="original-total">
        Original Total Price: <span> ${originalTotalPrice.toFixed(2)}</span>
      </p>
      <p className="total-discount">
        Total Discount: <span>-${totalDiscount.toFixed(2)}</span>
      </p>
      <p className="total-price">
        Total Price: <span> ${totalPrice.toFixed(2)}</span>
      </p>
    </div>
  );
}

export default Checkout;
