import { Outlet } from "react-router-dom";
import { CartDrawer } from "./CartDrawer.jsx";
import { Footer } from "./Footer.jsx";
import { Navbar } from "./Navbar.jsx";

export const Layout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
};
