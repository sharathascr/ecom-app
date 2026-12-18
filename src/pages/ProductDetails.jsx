import { useCallback, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import useFetch from "../custom-hooks/useFetch";
import productService from "../services/productService";
import { addCartItem } from "../store/slices/cartSlice";
import calculatePrice from "../utils/calculateDiscountPrice";
import formatCurrency from "../utils/formatCurrency";
import "../styles/ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();
  const getProduct = useCallback(() => productService.getProduct(id), [id]);
  const { data: product, loading, error } = useFetch(getProduct);
  const [quantity, setQuantity] = useState(1);
  const dispatch = useDispatch();
  const isCartLoading = useSelector((state) => state.cart.isLoading);

  const handleAddToCart = () => {
    if (!product) return;
    dispatch(addCartItem({ product, quantity }))
      .unwrap()
      .then(() => toast.success(`${quantity} × ${product.name} added to cart`))
      .catch((requestError) => toast.error(requestError.message || "Could not add this product."));
  };

  if (loading) {
    return <div className="product-details-state" role="status">Loading product details...</div>;
  }
  if (error || !product) {
    return (
      <div className="product-details-state" role="alert">
        <h1>We couldn&apos;t find that product</h1>
        <p>{error?.message || "It may have been removed from the catalog."}</p>
        <Link className="text-link" to="/">Back to the store</Link>
      </div>
    );
  }

  const availableStock = Number(product.stock || 0);
  const discountedPrice = Number(calculatePrice(product.price, product.discountPercentage));

  return (
    <article className="product-details-page">
      <Link className="back-link" to="/">← Back to all finds</Link>
      <div className="product-details-section">
        <div className="product-details-img">
          <img src={product.image} alt={product.name} />
          {product.discountPercentage > 0 && (
            <span className="product-badge">-{product.discountPercentage}%</span>
          )}
        </div>
        <div className="product-details-info">
          <p className="product-category">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="product-rating" aria-label={`Rated ${product.rating} out of 5`}>
            <span aria-hidden="true">★</span> {Number(product.rating || 0).toFixed(1)}
            <span className="review-count">({product.reviews || 0} reviews)</span>
          </p>
          <p className="product-detail-description">{product.description}</p>
          <p className="product-detail-price">
            <strong>{formatCurrency(discountedPrice, product.currency)}</strong>
            {product.discountPercentage > 0 && (
              <span className="original-price">{formatCurrency(product.price, product.currency)}</span>
            )}
          </p>
          <p className={availableStock > 0 ? "detail-stock" : "detail-stock out-of-stock"}>
            {availableStock > 0 ? `${availableStock} available` : "Currently unavailable"}
          </p>
          <div className="product-details-actions">
            <label htmlFor="product-quantity">Quantity</label>
            <div className="quantity-control">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              >
                −
              </button>
              <output id="product-quantity" aria-live="polite">{quantity}</output>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= availableStock}
                onClick={() => setQuantity((value) => Math.min(availableStock, value + 1))}
              >
                +
              </button>
            </div>
            <button
              className="primary-button detail-add-button"
              type="button"
              disabled={availableStock === 0 || isCartLoading}
              onClick={handleAddToCart}
            >
              {isCartLoading ? "Adding..." : "Add to cart"}
            </button>
          </div>
          <p className="detail-note">Your cart total and availability are confirmed by the store API.</p>
        </div>
      </div>
    </article>
  );
}

export default ProductDetails;
