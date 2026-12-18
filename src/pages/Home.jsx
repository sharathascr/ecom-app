import { useCallback, useRef, useState } from "react";
import ProductsGrid from "../components/ProductsGrid";
import useFetch from "../custom-hooks/useFetch";
import Sidebar from "../components/Sidebar";
import "../styles/Home.css";
import Shimmer from "../components/Shimmer";
import productService from "../services/productService";

const PRODUCTS_PER_PAGE = 12;
const fetchFirstProductPage = () => productService.getProducts({
  page: 1,
  limit: PRODUCTS_PER_PAGE,
});

function Home() {
  const { data: firstPage, loading, error } = useFetch(fetchFirstProductPage);
  const [additionalProducts, setAdditionalProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMoreAfterLoad, setHasMoreAfterLoad] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(null);
  const loadingMoreRef = useRef(false);

  const products = [...(firstPage?.products || []), ...additionalProducts];
  const hasMore = hasMoreAfterLoad ?? firstPage?.hasMore ?? false;

  const loadMore = useCallback(async () => {
    if (!firstPage || loading || !hasMore || loadingMoreRef.current) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    setLoadMoreError(null);

    try {
      const requestedPage = page + 1;
      const result = await productService.getProducts({
        page: requestedPage,
        limit: PRODUCTS_PER_PAGE,
      });
      setAdditionalProducts((current) => [...current, ...result.products]);
      setPage(requestedPage);
      setHasMoreAfterLoad(result.hasMore);
    } catch (requestError) {
      setLoadMoreError(requestError);
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [firstPage, hasMore, loading, page]);

  return (
    <div className="home-container">
      <section className="store-hero">
        <div className="store-hero-copy">
          <p className="hero-eyebrow">EVERYDAY GOODS, BETTER CHOSEN</p>
          <h1>Good gear for<br /><span>every kind of day.</span></h1>
          <p>Thoughtful tech and essentials, picked to make daily life feel a little easier.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-orbit hero-orbit-one" />
          <span className="hero-orbit hero-orbit-two" />
          <span className="hero-spark">✦</span>
          <span className="hero-disc" />
        </div>
      </section>
      {loading && <Shimmer />}
      {error && (
        <div className="catalog-error" role="alert">
          <p>We couldn&apos;t load the catalog. Check the API connection and backend configuration.</p>
          <span>{error.message}</span>
        </div>
      )}
      {!loading && !error && (
        <div className="main-section" id="catalog">
          <Sidebar categories={[...new Set(products.map((product) => product.category))].sort()} />
          <ProductsGrid
            products={products}
            hasMore={hasMore}
            loadingMore={loadingMore}
            loadMore={loadMore}
            loadMoreError={loadMoreError}
          />
        </div>
      )}
    </div>
  );
}

export default Home;
