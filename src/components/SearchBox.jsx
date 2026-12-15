import "../styles/SearchBox.css";
import { IoIosSearch } from "react-icons/io";
import { RxCross2 } from "react-icons/rx";

function SearchBox({ inputVal, handleInputChange }) {
  return (
    <div className="searchBox-container">
      <span className="search-box">
        <input
          className="search-input-field"
          value={inputVal}
          onChange={(e) => handleInputChange(e.target.value)}
        />
        <span className="search-icons">
          {inputVal.length > 0 ? (
            <RxCross2 onClick={() => handleInputChange("")} />
          ) : (
            <IoIosSearch />
          )}
        </span>
      </span>
    </div>
  );
}

export default SearchBox;
