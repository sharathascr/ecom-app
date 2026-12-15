import { NavLink } from "react-router-dom";
import "../styles/AppNavbar.css";
import { useDispatch, useSelector } from "react-redux";
import { setLogout } from "../store/slices/AuthSlice";

function AppNavbar() {
  const { isLoggedIn } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  return (
    <div className="app-navbar">
      <nav className="navbar">
        <div className="app-logo">
          <h2>My App</h2>
        </div>
        <div className="nav-links">
          <NavLink
            to="/"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Home
          </NavLink>
          {!isLoggedIn ? (
            <>
              <NavLink
                to="/signin"
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                Signin
              </NavLink>
              <NavLink
                to="/signup"
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                Signup
              </NavLink>
            </>
          ) : (
            <>
              <NavLink
                to="/cart"
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                Cart
              </NavLink>
              <NavLink
                className="logout-btn"
                onClick={() => dispatch(setLogout())}
              >
                Logout
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </div>
  );
}

export default AppNavbar;
