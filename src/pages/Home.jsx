import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import ProductsGrid from "../components/ProductsGrid";
import useFetch from "../custom-hooks/useFetch";
import Sidebar from "../components/Sidebar";
import "../styles/Home.css";
import Shimmer from "../components/Shimmer";
import productService from "../services/productService";

const PRODUCTS_PER_PAGE = 12;

function Home() {
  const filters = useSelector((state) => state.filter);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = useMemo(
    () => ({
      search,
      category: filters.category,
      minPrice: Number(filters.minPrice),
      maxPrice: Number(filters.maxPrice),
      sortBy: filters.sortByPrice ? "price" : "createdAt",
      order: filters.sortByPrice || "desc",
    }),
    [filters.category, filters.maxPrice, filters.minPrice, filters.sortByPrice, search],
  );
  const queryKey = JSON.stringify(query);

  const { data: categories } = useFetch(productService.getCategories);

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
      <CatalogResults
        key={queryKey}
        query={query}
        categories={categories || []}
        searchInput={searchInput}
        onSearchInputChange={setSearchInput}
      />
    </div>
  );
}

function CatalogResults({ query, categories, searchInput, onSearchInputChange }) {
  const fetchFirstProductPage = useCallback(
    () => productService.getProducts({ ...query, page: 1, limit: PRODUCTS_PER_PAGE }),
    [query],
  );
  const { data: firstPage, loading, error } = useFetch(fetchFirstProductPage);
  const [additionalProducts, setAdditionalProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMoreAfterLoad, setHasMoreAfterLoad] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(null);
  const loadingMoreRef = useRef(false);

  const hasMore = hasMoreAfterLoad ?? firstPage?.hasMore ?? false;

  const loadMore = useCallback(async () => {
    if (!firstPage || loading || !hasMore || loadingMoreRef.current) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    setLoadMoreError(null);

    try {
      const requestedPage = page + 1;
      const result = await productService.getProducts({
        ...query,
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
  }, [firstPage, hasMore, loading, page, query]);

  if (loading) return <Shimmer />;
  if (error) {
    return (
      <div className="catalog-error" role="alert">
        <p>We couldn&apos;t load the catalog. Check the API connection and backend configuration.</p>
        <span>{error.message}</span>
      </div>
    );
  }

  const products = [...(firstPage?.products || []), ...additionalProducts];

  return (
    <div className="main-section" id="catalog">
      <Sidebar categories={categories} />
      <ProductsGrid
        products={products}
        hasMore={hasMore}
        totalItems={firstPage?.total ?? products.length}
        loadingMore={loadingMore}
        loadMore={loadMore}
        loadMoreError={loadMoreError}
        searchInput={searchInput}
        onSearchInputChange={onSearchInputChange}
      />
    </div>
  );
}

export default Home;
