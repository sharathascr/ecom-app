import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import orderService from "../services/orderService";
import { loadCart } from "../store/slices/cartSlice";
import formatCurrency from "../utils/formatCurrency";
import "../styles/OrderConfirmation.css";

function OrderConfirmation() {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    let active = true;
    let timer;
    let attempts = 0;

    async function refreshOrder() {
      try {
        const result = await orderService.getOrder(orderId);
        if (!active) return;
        setOrder(result);
        setError("");
        if (result.status === "confirmed") {
          dispatch(loadCart()).unwrap().catch((cartError) => toast.error(cartError.message));
        }
        if (result.status === "pending" && attempts < 30) {
          attempts += 1;
          timer = setTimeout(refreshOrder, 2000);
        } else if (result.status === "pending") {
          setTimedOut(true);
        }
      } catch (requestError) {
        if (active) setError(requestError.message || "Unable to load this order.");
      }
    }

    refreshOrder();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [dispatch, orderId]);

  if (error) {
    return (
      <section className="order-status-page">
        <h1>We could not load your order</h1>
        <p role="alert">{error}</p>
        <Link className="primary-button" to="/cart">Return to cart</Link>
      </section>
    );
  }

  if (!order) {
    return <p className="order-status-page" role="status">Loading your order...</p>;
  }

  if (order.paymentException === "manual_review") {
    return (
      <section className="order-status-page">
        <p className="hero-eyebrow">PAYMENT NEEDS ATTENTION</p>
        <h1>Your payment is under review</h1>
        <p>
          The reservation expired before payment was confirmed. This order will not be fulfilled
          automatically. Our team must review the payment in Stripe.
        </p>
        <p>Order reference: {order.id}</p>
      </section>
    );
  }

  if (order.status === "confirmed") {
    return (
      <section className="order-status-page">
        <p className="hero-eyebrow">ORDER CONFIRMED</p>
        <h1>Thank you for your order</h1>
        <p>Your payment was confirmed. Order reference: {order.id}</p>
        <ul className="order-confirmation-items">
          {order.items.map((item) => (
            <li key={item.productId}>
              <span>{item.name} × {item.quantity}</span>
              <span>{formatCurrency((item.unitAmount * item.quantity) / 100, order.currency)}</span>
            </li>
          ))}
        </ul>
        <p className="summary-total">
          <span>Total paid</span>
          <strong>{formatCurrency(order.amount / 100, order.currency)}</strong>
        </p>
        <Link className="primary-button" to="/">Continue shopping</Link>
      </section>
    );
  }

  if (order.status === "cancelled") {
    return (
      <section className="order-status-page">
        <p className="hero-eyebrow">CHECKOUT EXPIRED</p>
        <h1>Your reservation has ended</h1>
        <p>Your payment was not confirmed before the 15-minute reservation expired.</p>
        <Link className="primary-button" to="/cart">Return to cart</Link>
      </section>
    );
  }

  return (
    <section className="order-status-page">
      <p className="hero-eyebrow">PAYMENT PROCESSING</p>
      <h1>We’re confirming your payment</h1>
      <p role="status">
        {timedOut
          ? "Payment confirmation is taking longer than expected. Refresh this page shortly."
          : "This page will update when the payment provider confirms your order."}
      </p>
      <p>Order reference: {order.id}</p>
    </section>
  );
}

export default OrderConfirmation;
