import { Outlet } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ToastContainer, toast } from "react-toastify";
import AppNavbar from "./AppNavbar";
import { loadCart } from "../store/slices/cartSlice";

function AppLayout() {
  const dispatch = useDispatch();
  const { isLoggedIn, user } = useSelector((state) => state.auth);
  const cartLoadedFor = useRef(null);

  useEffect(() => {
    if (!isLoggedIn) {
      cartLoadedFor.current = null;
    } else if (cartLoadedFor.current !== user?.id) {
      cartLoadedFor.current = user?.id;
      dispatch(loadCart()).unwrap().catch((error) => toast.error(error.message));
    }
  }, [dispatch, isLoggedIn, user?.id]);

  return (
    <div className="app">
      <header className="app-header">
        <AppNavbar />
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        <p>&copy; {new Date().getFullYear()} Everyday Finds. Thoughtful gear, made easy.</p>
      </footer>
      <ToastContainer position="bottom-right" autoClose={2500} />
    </div>
  );
}

export default AppLayout;