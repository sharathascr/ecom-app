import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import formatCurrency from "../utils/formatCurrency";
import { loadCart } from "../store/slices/cartSlice";
import "../styles/Checkout.css";

function Checkout() {
  const { cart, totals, isRemote } = useSelector((state) => state.cart);
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const dispatch = useDispatch();
  const currency = cart[0]?.currency || "USD";
  const guestTotals = cart.reduce(
    (result, item) => {
      const quantity = Number(item.quantity) || 0;
      const original = Number(item.price) * quantity;
      const discounted =
        Number(item.price) * (1 - Number(item.discountPercentage || 0) / 100) * quantity;
      result.itemCount += quantity;
      result.originalTotal += original;
      result.subtotal += discounted;
      return result;
    },
    { itemCount: 0, originalTotal: 0, subtotal: 0 },
  );
  const summary = isRemote && totals
    ? totals
    : {
        ...guestTotals,
        discountTotal: guestTotals.originalTotal - guestTotals.subtotal,
      };

  return (
    <aside className="checkout-container" aria-label="Cart summary">
      <p className="summary-eyebrow">YOUR ORDER</p>
      <h2>Order summary</h2>
      <div className="summary-line">
        <span>Items</span><span>{summary.itemCount}</span>
      </div>
      <div className="summary-line">
        <span>Subtotal</span>
        <span>{formatCurrency(summary.originalTotal, currency)}</span>
      </div>
      {summary.discountTotal > 0 && (
        <div className="summary-line discount-line">
          <span>You save</span>
          <span>−{formatCurrency(summary.discountTotal, currency)}</span>
        </div>
      )}
      <div className="summary-total">
        <span>Total</span>
        <strong>{formatCurrency(summary.subtotal, currency)}</strong>
      </div>
      {isRemote ? (
        <p className="cart-sync-note">Cart synced to your account.</p>
      ) : isLoggedIn ? (
        <div className="cart-sync-note">
          <p>Your cart has not synced yet.</p>
          <button
            className="text-button"
            type="button"
            onClick={() => dispatch(loadCart()).unwrap().catch((error) => toast.error(error.message))}
          >
            Try syncing again
          </button>
        </div>
      ) : (
        <p className="cart-sync-note">
          Sign in to sync this cart to your account. Checkout and payment are not enabled yet.
        </p>
      )}
      {!isRemote && !isLoggedIn && <Link className="summary-action" to="/signin">Sign in to sync</Link>}
      <Link className="continue-shopping" to="/">Continue shopping</Link>
    </aside>
  );
}

export default Checkout;
