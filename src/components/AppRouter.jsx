import { createBrowserRouter } from "react-router-dom";
import Home from "../pages/Home";
import Signin from "../pages/Signin";
import Signup from "../pages/Signup";
import Cart from "../pages/Cart";
import Profile from "../pages/Profile";
import AppLayout from "./AppLayout";
import TestPage from "../pages/TestPage";


export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "signin", element: <Signin /> },
      { path: "signup", element: <Signup /> },
      { path: "cart", element: <Cart /> },
      { path: "profile", element: <Profile /> },
      {path:"/test", element:<TestPage/>}
    ],
  },
]);