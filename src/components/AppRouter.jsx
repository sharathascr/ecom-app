import { createBrowserRouter } from "react-router-dom";
import Home from "../pages/Home";
import Signin from "../pages/Signin";
import Signup from "../pages/Signup";
import Cart from "../pages/Cart";
import Profile from "../pages/Profile";
import AppLayout from "./AppLayout";
import TestPage from "../pages/TestPage";
import { RouteErrorFallback } from "../error-boundary/ErrorBoundary";
import ProductDetails from "../pages/ProductDetails";
import NotFound from "../pages/NotFound";
import OrderConfirmation from "../pages/OrderConfirmation";
import RequireAuth from "./RequireAuth";


export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        index: true,
        element: (
            <Home />
        ),
      },
      { path: "signin", element: <Signin /> },
      { path: "signup", element: <Signup /> },
      { path: "cart", element: <Cart /> },
      {
        path: "orders/:orderId",
        element: (
          <RequireAuth>
            <OrderConfirmation />
          </RequireAuth>
        ),
      },
      {
        path: "profile",
        element: (
          <RequireAuth>
            <Profile />
          </RequireAuth>
        ),
      },
      { path: "products/:id", element: <ProductDetails /> },
      {path:"/test", element:<TestPage/>},
      {path:"*", element:<NotFound/>}
    ],
  },
]);