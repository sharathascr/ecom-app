import ProductCard from "./ProductCard";
import "../styles/ProductGrid.css";
import SearchBox from "./SearchBox";
import { useEffect, useRef } from "react";

function ProductsGrid({
  products,
  hasMore,
  totalItems,
  loadingMore,
  loadMore,
  loadMoreError,
  searchInput,
  onSearchInputChange,
}) {
  const loadMoreRef = useRef(null);

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (
      !sentinel ||
      !hasMore ||
      loadingMore ||
      loadMoreError ||
      typeof IntersectionObserver === "undefined"
    ) {
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadMore();
    }, { rootMargin: "400px 0px" });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadMore, loadingMore, loadMoreError]);

  return (
    <div className="productGrid-container">
      <div className="search-container">
        <SearchBox
          inputVal={searchInput}
          handleInputChange={onSearchInputChange}
          resultCount={totalItems}
        />
      </div>
      {products.length === 0 ? (
        <div className="empty-results">
          <h2>No products match those filters</h2>
          <p>Try a different search or widen your price range.</p>
        </div>
      ) : (
        <div className="products-grid" aria-live="polite">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
      <div className="catalog-load-more" ref={loadMoreRef}>
        {loadingMore && <p role="status">Loading more products...</p>}
        {loadMoreError && (
          <div role="alert">
            <p>More products could not be loaded.</p>
            <button type="button" onClick={loadMore}>Try again</button>
          </div>
        )}
        {!loadingMore && hasMore && !loadMoreError && (
          <button type="button" onClick={loadMore}>Load more products</button>
        )}
        {!hasMore && products.length > 0 && (
          <p className="catalog-end-message">You&apos;ve reached the end.</p>
        )}
      </div>
    </div>
  );
}

export default ProductsGrid;
