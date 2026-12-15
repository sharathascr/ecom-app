import { Outlet } from "react-router-dom";
import AppNavbar from "./AppNavbar";

function AppLayout() {
  return (
    <div className="app">
      <header className="app-header">
        <AppNavbar />
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        <p>&copy; 2024 My App. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default AppLayout;