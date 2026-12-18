import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { Provider } from "react-redux";
import store from "./store/store.js";
import ErrorBoundary from "./error-boundary/ErrorBoundary.jsx";
import { setLogout } from "./store/slices/AuthSlice.js";
import { clearCart } from "./store/slices/cartSlice.js";
import { setAuthExpiredHandler } from "./services/apiClient.js";

setAuthExpiredHandler(() => {
  store.dispatch(setLogout());
  store.dispatch(clearCart());
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <App />
      </Provider>
    </ErrorBoundary>
  </StrictMode>,
);
