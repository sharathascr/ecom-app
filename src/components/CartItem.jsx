import { useDispatch } from "react-redux";
import "../styles/CartItem.css";
import calculatePrice from "../utils/calculateDiscountPrice";
import { removeProduct, updateQuantity } from "../store/slices/cartSlice";

function CartItem({ item }) {
    const dispatch = useDispatch();
    const handleRemoveFromCart = (productId) => {
       dispatch(removeProduct(productId));
      }
      const handleUpdateQuantity = (productId, quantity) => {
        dispatch(updateQuantity({ productId, quantity }));
      }
  return (
    <div className="cart-item">
      <img src={item.image} alt={item.name} />
      <div className="cart-item-details">
        <h3 className="cart-item-name">{item.name}</h3>
        <p className="cart-item-description">{item.description}</p>
        <p className="cart-item-price">
          {item.discountPercentage > 0 ? (
            <>
              <span className="discount-price">
                ${calculatePrice(item.price, item.discountPercentage)}
              </span>
              <span className="original-price">${item.price.toFixed(2)}</span>
              <span className="discount-percentage">
                -{item.discountPercentage}%
              </span>
            </>
          ) : (
            <>
              <span className="original-price">${item.price.toFixed(2)}</span>
            </>
          )}
        </p>
        <p className="cart-item-quantity">
          Quantity:
          <select className="quantity-select" defaultValue="1" onChange={(event) => handleUpdateQuantity(item.id, event.target.value)}>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
          </select>
        </p>
        <button className="remove-from-cart-button" onClick={() => handleRemoveFromCart(item.id)}>
          Remove
        </button>
      </div>
    </div>
  );
}

export default CartItem;
