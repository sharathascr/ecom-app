import ProductCard from "./ProductCard";
import "../styles/ProductGrid.css";
import SearchBox from "./SearchBox";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import calculatePrice from "../utils/calculateDiscountPrice";

function ProductsGrid({ products, hasMore, loadingMore, loadMore, loadMoreError }) {
  const [inputVal, setInputVal] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState({
    inputVal: "",
    minPrice: 0,
    maxPrice: 1000,
    sortByPrice: null,
  });
  const loadMoreRef = useRef(null);
  const { minPrice, maxPrice, sortByPrice, category } = useSelector((state) => state.filter);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch({ inputVal, minPrice, maxPrice, sortByPrice, category });
    }, 1000);
    return () => clearTimeout(timer);
  }, [inputVal, minPrice, maxPrice, sortByPrice, category]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchTerm = debouncedSearch.inputVal.trim().toLowerCase();
      const search = [
        product.name,
        product.description,
        product.brand,
        ...(product.tags || []),
      ].some((value) => value?.toLowerCase().includes(searchTerm));
      const matchesCategory =
        !debouncedSearch.category ||
        product.category.toLowerCase() === debouncedSearch.category.toLowerCase();
      const price =
        Number(calculatePrice(product.price, product.discountPercentage)) <=
          Number(debouncedSearch.maxPrice) &&
        Number(calculatePrice(product.price, product.discountPercentage)) >=
          Number(debouncedSearch.minPrice);
      return search && price && matchesCategory;
    }).sort((a,b)=>{
      if(debouncedSearch.sortByPrice){
        const priceA = Number(calculatePrice(a.price, a.discountPercentage));
        const priceB = Number(calculatePrice(b.price, b.discountPercentage));
        if(debouncedSearch.sortByPrice==="asc"){
          return priceA-priceB;
        }
        else{
          return priceB-priceA;
        }
      }
      else{
        return 0;
      }
    })
  }, [products, debouncedSearch]);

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
          inputVal={inputVal}
          handleInputChange={setInputVal}
          resultCount={filteredProducts.length}
        />
      </div>
      {filteredProducts.length === 0 ? (
        <div className="empty-results">
          <h2>No products match those filters</h2>
          <p>Try a different search or widen your price range.</p>
        </div>
      ) : (
        <div className="products-grid" aria-live="polite">
          {filteredProducts.map((product) => (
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
