import "../styles/ProductCard.css";
import calculatePrice from "../utils/calculateDiscountPrice";
import { useDispatch } from "react-redux";
import {addProduct} from "../store/slices/cartSlice.js";


function ProductCard({ product }) {
    const dispatch = useDispatch();
  return (
    <div className="product-card">
      <img src={product.image} alt={product.name} />
      <div className="product-details">
      <h3 className="product-name">{product.name}</h3>
      <p className="product-description">{product.description}</p>
      <p className="product-price">{product.discountPercentage>0 ? <><span className="discount-price">${calculatePrice(product.price, product.discountPercentage)}</span><span className="original-price">${product.price.toFixed(2)}</span><span className="discount-percentage">-{product.discountPercentage}%</span></> : <><span className="original-price">${product.price.toFixed(2)}</span></>}</p>
      <button className="add-to-cart-button" onClick={() => dispatch(addProduct(product))}>
        Add to Cart
      </button>
      </div>
    </div>
  );
}

export default ProductCard;
