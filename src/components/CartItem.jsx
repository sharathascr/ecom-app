import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import calculatePrice from "../utils/calculateDiscountPrice";
import formatCurrency from "../utils/formatCurrency";
import { removeCartItem, updateCartItem } from "../store/slices/cartSlice";
import "../styles/CartItem.css";

function CartItem({ item }) {
  const dispatch = useDispatch();
  const isLoading = useSelector((state) => state.cart.isLoading);
  const stockLimit = Math.min(Number(item.stock || 0), 5);
  const quantities = Array.from({ length: stockLimit }, (_, index) => index + 1);
  if (item.quantity > stockLimit) quantities.push(item.quantity);

  const handleUpdateQuantity = (event) => {
    dispatch(updateCartItem({ productId: item.id, quantity: event.target.value }))
      .unwrap()
      .catch((error) => toast.error(error.message || "Could not update quantity."));
  };

  const handleRemove = () => {
    dispatch(removeCartItem(item.id))
      .unwrap()
      .catch((error) => toast.error(error.message || "Could not remove this product."));
  };

  return (
    <li className="cart-item">
      <img src={item.image} alt={item.name} loading="lazy" />
      <div className="cart-item-details">
        <p className="product-category">{item.category}</p>
        <h2 className="cart-item-name">{item.name}</h2>
        <p className="cart-item-description">{item.description}</p>
        <p className="cart-item-price">
          <strong>
            {formatCurrency(
              calculatePrice(item.price, item.discountPercentage),
              item.currency,
            )}
          </strong>
          {item.discountPercentage > 0 && (
            <span className="original-price">{formatCurrency(item.price, item.currency)}</span>
          )}
        </p>
        <div className="cart-item-actions">
          <label htmlFor={`quantity-${item.id}`}>Qty</label>
          <select
            id={`quantity-${item.id}`}
            className="quantity-select"
            value={item.quantity}
            disabled={isLoading || stockLimit === 0}
            onChange={handleUpdateQuantity}
          >
            {quantities.map((quantity) => (
              <option value={quantity} key={quantity}>{quantity}</option>
            ))}
          </select>
          {stockLimit === 0 && <span className="out-of-stock">Out of stock</span>}
          <button
            className="remove-from-cart-button"
            type="button"
            disabled={isLoading}
            onClick={handleRemove}
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

export default CartItem;
