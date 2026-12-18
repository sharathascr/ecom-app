import { useEffect, useRef, useState } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import formatCurrency from "../utils/formatCurrency";
import { loadCart } from "../store/slices/cartSlice";
import orderService from "../services/orderService";
import "../styles/Checkout.css";

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

function StripePaymentForm({ orderId, expiresAt, onRestartCheckout }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState(
    () => Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 1000)),
  );

  useEffect(() => {
    const updateRemaining = () => {
      setRemainingSeconds(Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 1000)));
    };
    const timer = setInterval(updateRemaining, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!stripe || !elements || isSubmitting) return;

    setIsSubmitting(true);
    setPaymentError("");
    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/orders/${orderId}`,
        },
        redirect: "if_required",
      });

      if (error) {
        setPaymentError(error.message || "Payment could not be completed.");
        return;
      }

      if (paymentIntent?.status === "succeeded" || paymentIntent?.status === "processing") {
        navigate(`/orders/${orderId}`);
        return;
      }

      setPaymentError("Your payment is not complete. Please follow the instructions above.");
    } catch (error) {
      setPaymentError(error.message || "Payment could not be completed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="stripe-payment-form" onSubmit={handleSubmit}>
      <PaymentElement />
      <p className="reservation-note" role="timer">
        {remainingSeconds > 0
          ? `Your items are reserved for ${Math.floor(remainingSeconds / 60)}:${String(remainingSeconds % 60).padStart(2, "0")}.`
          : "Your reservation expired. Start checkout again to reserve available stock."}
      </p>
      {remainingSeconds === 0 && (
        <button className="text-button" type="button" onClick={onRestartCheckout}>
          Start a new checkout
        </button>
      )}
      {paymentError && <p className="payment-error" role="alert">{paymentError}</p>}
      <button
        className="summary-action"
        type="submit"
        disabled={!stripe || isSubmitting || remainingSeconds === 0}
      >
        {isSubmitting ? "Processing payment..." : "Pay securely"}
      </button>
    </form>
  );
}

function Checkout() {
  const { cart, totals, isRemote } = useSelector((state) => state.cart);
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const dispatch = useDispatch();
  const [checkout, setCheckout] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const checkoutKey = useRef(crypto.randomUUID());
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
  const checkoutSummary = checkout
    ? {
        itemCount: checkout.order.items.reduce((sum, item) => sum + item.quantity, 0),
        originalTotal: checkout.order.items.reduce(
          (sum, item) => sum + item.originalUnitAmount * item.quantity,
          0,
        ) / 100,
        subtotal: checkout.order.amount / 100,
        discountTotal: checkout.order.items.reduce(
          (sum, item) => sum + (item.originalUnitAmount - item.unitAmount) * item.quantity,
          0,
        ) / 100,
      }
    : summary;

  async function startCheckout() {
    if (!stripePromise || isStarting) return;
    setIsStarting(true);
    setCheckoutError("");
    try {
      const result = await orderService.createCheckout(checkoutKey.current);
      setCheckout(result);
    } catch (error) {
      checkoutKey.current = crypto.randomUUID();
      setCheckoutError(error.message || "Unable to start checkout.");
    } finally {
      setIsStarting(false);
    }
  }

  function restartCheckout() {
    checkoutKey.current = crypto.randomUUID();
    setCheckout(null);
    setCheckoutError("");
  }

  return (
    <aside className="checkout-container" aria-label="Cart summary">
      <p className="summary-eyebrow">YOUR ORDER</p>
      <h2>Order summary</h2>
      <div className="summary-line">
        <span>Items</span><span>{checkoutSummary.itemCount}</span>
      </div>
      <div className="summary-line">
        <span>Subtotal</span>
        <span>{formatCurrency(checkoutSummary.originalTotal, checkout ? "USD" : currency)}</span>
      </div>
      {checkoutSummary.discountTotal > 0 && (
        <div className="summary-line discount-line">
          <span>You save</span>
          <span>−{formatCurrency(checkoutSummary.discountTotal, checkout ? "USD" : currency)}</span>
        </div>
      )}
      <div className="summary-total">
        <span>Total</span>
        <strong>{formatCurrency(checkoutSummary.subtotal, checkout ? "USD" : currency)}</strong>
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
        <p className="cart-sync-note">Sign in to sync this cart. Checkout requires an account.</p>
      )}
      {!isRemote && !isLoggedIn && <Link className="summary-action" to="/signin">Sign in to sync</Link>}
      {isRemote && isLoggedIn && !checkout && (
        <>
          {!stripePromise && (
            <p className="payment-error" role="status">
              Payments are not configured. Set VITE_STRIPE_PUBLISHABLE_KEY to enable checkout.
            </p>
          )}
          {checkoutError && <p className="payment-error" role="alert">{checkoutError}</p>}
          <button
            className="summary-action"
            type="button"
            disabled={!stripePromise || isStarting || summary.itemCount === 0}
            onClick={startCheckout}
          >
            {isStarting ? "Reserving your items..." : "Continue to payment"}
          </button>
        </>
      )}
      {checkout && stripePromise && (
        <div className="payment-section">
          <h3>Secure payment</h3>
          <p className="cart-sync-note">Prices and total are confirmed for this reservation.</p>
          <p className="cart-sync-note">Shipping and tax are not calculated at this time.</p>
          <Elements stripe={stripePromise} options={{ clientSecret: checkout.clientSecret }}>
            <StripePaymentForm
              orderId={checkout.order.id}
              expiresAt={checkout.order.expiresAt}
              onRestartCheckout={restartCheckout}
            />
          </Elements>
        </div>
      )}
      <Link className="continue-shopping" to="/">Continue shopping</Link>
    </aside>
  );
}

export default Checkout;
