import { NavLink } from "react-router-dom";
import "../styles/AppNavbar.css";
import { useDispatch, useSelector } from "react-redux";
import { setLogout } from "../store/slices/AuthSlice";
import { clearCart } from "../store/slices/cartSlice";
import { BsCart3 } from "react-icons/bs";
import { toast } from "react-toastify";
import authService from "../services/authService";

function AppNavbar() {
  const { isLoggedIn, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const { cart } = useSelector((state) => state.cart);
  const cartCount = cart.reduce((total, item) => total + Number(item.quantity), 0);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      toast.error(error.message || "Could not contact the server to sign out.");
    } finally {
      dispatch(setLogout());
      dispatch(clearCart());
    }
  };

  return (
    <div className="app-navbar">
      <nav className="navbar" aria-label="Main navigation">
        <NavLink className="app-logo" to="/" aria-label="Everyday Finds home">
          <span className="logo-mark">E</span>
          <span>everyday<span className="logo-accent">finds</span></span>
        </NavLink>
        <div className="nav-links">
          {!isLoggedIn ? (
            <>
              <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")}>
                Discover
              </NavLink>
              <NavLink
                to="/signin"
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                Sign in
              </NavLink>
              <NavLink
                className="nav-signup"
                to="/signup"
              >
                Join free
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")}>
                Discover
              </NavLink>
              <NavLink to="/profile" className={({ isActive }) => (isActive ? "active" : "")}>
                {user?.name?.split(" ")[0] || "Profile"}
              </NavLink>
              <NavLink
                to="/cart"
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                <span className="cart-icon-section">
                  <BsCart3 className="cart-icon" />
                  <span className="cart-count-badge">{cartCount}</span>
                </span>
                Cart
              </NavLink>
              <button className="logout-btn" type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
          {!isLoggedIn && (
            <NavLink to="/cart" className={({ isActive }) => `nav-cart ${isActive ? "active" : ""}`}>
              <BsCart3 className="cart-icon" />
              Cart{cartCount > 0 ? ` (${cartCount})` : ""}
            </NavLink>
          )}
        </div>
      </nav>
    </div>
  );
}

export default AppNavbar;
