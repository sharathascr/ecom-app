import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import calculatePrice from "../utils/calculateDiscountPrice";
import formatCurrency from "../utils/formatCurrency";
import { addCartItem } from "../store/slices/cartSlice";
import "../styles/ProductCard.css";

function ProductCard({ product }) {
  const dispatch = useDispatch();
  const isLoading = useSelector((state) => state.cart.isLoading);

  const handleAddToCart = () => {
    dispatch(addCartItem({ product, quantity: 1 }))
      .unwrap()
      .then(() => toast.success(`${product.name} added to cart`))
      .catch((error) => toast.error(error.message || "Could not add this product."));
  };

  return (
    <article className="product-card">
      <Link className="product-card-link" to={`/products/${product.id}`}>
        <div className="product-image-wrap">
          <img src={product.image} alt={product.name} loading="lazy" />
          {product.discountPercentage > 0 && (
            <span className="product-badge">-{product.discountPercentage}%</span>
          )}
        </div>
        <div className="product-details">
          <p className="product-category">{product.category}</p>
          <h2 className="product-name">{product.name}</h2>
          <p className="product-description">{product.description}</p>
          <p className="product-rating" aria-label={`Rated ${product.rating} out of 5`}>
            <span aria-hidden="true">★</span> {Number(product.rating || 0).toFixed(1)}
            <span className="review-count">({product.reviews || 0})</span>
          </p>
          <p className="product-price">
            <span className="discount-price">
              {formatCurrency(
                product.discountPercentage > 0
                  ? calculatePrice(product.price, product.discountPercentage)
                  : product.price,
                product.currency,
              )}
            </span>
            {product.discountPercentage > 0 && (
              <span className="original-price">
                {formatCurrency(product.price, product.currency)}
              </span>
            )}
          </p>
        </div>
      </Link>
      <div className="product-card-actions">
        <span className={product.stock > 0 ? "stock-status" : "stock-status out-of-stock"}>
          {product.stock > 0 ? "In stock" : "Sold out"}
        </span>
        <button
          className="add-to-cart-button"
          type="button"
          disabled={product.stock <= 0 || isLoading}
          onClick={handleAddToCart}
        >
          {isLoading ? "Please wait..." : "Add to cart"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
