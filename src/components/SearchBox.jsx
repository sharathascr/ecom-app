import "../styles/SearchBox.css";
import { IoIosSearch } from "react-icons/io";
import { RxCross2 } from "react-icons/rx";

function SearchBox({ inputVal, handleInputChange, resultCount }) {
  return (
    <div className="searchBox-container">
      <span className="search-box">
        <label className="sr-only" htmlFor="product-search">Search products</label>
        <input
          id="product-search"
          className="search-input-field"
          placeholder="Search products, brands, or categories"
          value={inputVal}
          onChange={(e) => handleInputChange(e.target.value)}
        />
        <span className="search-icons">
          {inputVal.length > 0 ? (
            <button type="button" aria-label="Clear search" onClick={() => handleInputChange("")}>
              <RxCross2 />
            </button>
          ) : (
            <IoIosSearch />
          )}
        </span>
      </span>
      <span className="search-result-count" aria-live="polite">
        {resultCount} items
      </span>
    </div>
  );
}

export default SearchBox;
