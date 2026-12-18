import "../styles/Sidebar.css";
import { useDispatch, useSelector } from "react-redux";
import {
  setMinPrice,
  setMaxPrice,
  setSortByPrice,
  setCategory,
  resetFilters,
} from "../store/slices/filterSlice";

function Sidebar({ categories = [] }) {
  const { minPrice, maxPrice, sortByPrice, category } = useSelector(
    (state) => state.filter,
  );
  const dispatch = useDispatch();

  return (
    <div className="sidebar-container">
      <p className="sidebar-header">Filter</p>
      <label className="filter-label-header" htmlFor="category-filter">Category</label>
      <select
        id="category-filter"
        className="category-filter"
        value={category}
        onChange={(event) => dispatch(setCategory(event.target.value))}
      >
        <option value="">All categories</option>
        {categories.map((categoryName) => (
          <option value={categoryName} key={categoryName}>{categoryName}</option>
        ))}
      </select>
      <label className="filter-label-header" htmlFor="max-price-range">
        Price range
      </label>
      <input
        id="max-price-range"
        type="range"
        value={maxPrice}
        step={10}
        min={0}
        max={1000}
        onChange={(e) => dispatch(setMaxPrice(e.target.value))}
      />
      <div className="price-range-input-section">
        <div className="price-min-section">
          <label htmlFor="min-price">Min</label>
          <input
          id="min-price"
            type="number"
            value={minPrice}
            min={0}
            max={1000}
            onChange={(e) => dispatch(setMinPrice(e.target.value))}
          />
        </div>
        <div className="price-max-section">
          <label htmlFor="max-price">Max</label>
          <input
          id="max-price"
            type="number"
            value={Number(maxPrice)}
            onChange={(e) => dispatch(setMaxPrice(e.target.value))}
            min={0}
            max={1000}
          />
        </div>
      </div>
      <div className="sort-by-price">
        <label className="filter-label-header">Sort By Price </label>
        <div className="sortByPrice-radio-section">
          <label htmlFor="sort-asc">Low to High</label>
          <input
            id="sort-asc"
            name="sortPrice"
            type="radio"
            value="asc"
            checked={sortByPrice === "asc"}
            onChange={(e) => dispatch(setSortByPrice(e.target.value))}
          />
          <label htmlFor="sort-desc">High to Low</label>
          <input
            id="sort-desc"
            name="sortPrice"
            type="radio"
            value="desc"
            checked={sortByPrice === "desc"}
            onChange={(e) => dispatch(setSortByPrice(e.target.value))}
          />
        </div>
      </div>
      <button
        className="filter-reset-button"
        type="button"
        onClick={() => dispatch(resetFilters())}
      >
        Reset
      </button>
    </div>
  );
}

export default Sidebar;
