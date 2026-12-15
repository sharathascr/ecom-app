import ProductsGrid from "../components/ProductsGrid";
import useFetch from "../custom-hooks/useFetch";
import Sidebar from "../components/Sidebar";
import "../styles/Home.css";
import Shimmer from "../components/Shimmer";

function Home() {
  const { data, loading, error } = useFetch("http://localhost:7071/products");
  return (
    <div className="home-container">
      {loading && <Shimmer/>}
      {error && <p>Error: {error.message}</p>}
      {data && (
        <div className="main-section">
          <Sidebar /> <ProductsGrid products={data} />
        </div>
      )}
    </div>
  );
}

export default Home;
