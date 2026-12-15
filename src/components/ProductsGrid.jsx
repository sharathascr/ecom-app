import ProductCard from "./ProductCard";
import "../styles/ProductGrid.css";
import SearchBox from "./SearchBox";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import calculatePrice from "../utils/calculateDiscountPrice";

function ProductsGrid({ products }) {
  const [inputVal, setInputVal] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState({
    inputVal: "",
    minPrice: 0,
    maxPrice: 1000,
    sortByPrice:null
  });
  const { minPrice, maxPrice,sortByPrice  } = useSelector((state) => state.filter);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch({ inputVal, minPrice, maxPrice, sortByPrice });
    }, 1000);
    return () => clearTimeout(timer);
  }, [inputVal, minPrice, maxPrice, sortByPrice]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const search = product.name
        .toLowerCase()
        .includes(debouncedSearch.inputVal.toLowerCase());
      let price =
        calculatePrice(product.price, product.discountPercentage) <
          Number(debouncedSearch.maxPrice) &&
        calculatePrice(product.price, product.discountPercentage) >
          Number(debouncedSearch.minPrice);
      return search && price;
    }).sort((a,b)=>{
      if(debouncedSearch.sortByPrice){
        if(debouncedSearch.sortByPrice==="asc"){
          return a.price-b.price;
        }
        else{
          return b.price-a.price;
        }
      }
      else{
        return 0;
      }
    })
  }, [products, debouncedSearch]);

  return (
    <div className="productGrid-container">
      <div className="search-container">
        <SearchBox inputVal={inputVal} handleInputChange={setInputVal} />
      </div>
      <div className="products-grid">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default ProductsGrid;
