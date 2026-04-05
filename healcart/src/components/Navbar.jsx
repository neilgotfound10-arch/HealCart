import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

const linkClass = ({ isActive }) =>
  [
    "px-3 py-2 rounded-xl text-sm font-medium transition",
    isActive ? "bg-white/10 text-white" : "text-white/70 hover:text-white hover:bg-white/5",
  ].join(" ");

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const nav = useNavigate();

  const cartCount = cart.reduce((sum, it) => sum + Number(it.quantity || 0), 0);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-neutral-950/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="text-xl font-extrabold tracking-wide text-sky-300">
            HealCart
          </Link>
          <span className="hidden md:inline text-xs text-white/50">Smart health & medicine box</span>
        </div>

        <nav className="hidden lg:flex items-center gap-1">
          <NavLink to="/dashboard" className={linkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/inventory" className={linkClass}>
            Expiry Tracker
          </NavLink>
          <NavLink to="/store" className={linkClass}>
            Store
          </NavLink>
          <NavLink to="/kit" className={linkClass}>
            Health Kit
          </NavLink>
          <NavLink to="/orders" className={linkClass}>
            Orders
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <NavLink
            to="/cart"
            className="relative rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white/85 hover:bg-white/10"
          >
            Cart
            {cartCount > 0 ? (
              <span className="ml-2 rounded-full bg-sky-500 px-2 py-0.5 text-xs text-neutral-950">
                {cartCount}
              </span>
            ) : null}
          </NavLink>
          <NavLink
            to="/profile"
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white/85 hover:bg-white/10"
          >
            {user?.name ? user.name.split(" ")[0] : "Profile"}
          </NavLink>
          <button
            type="button"
            onClick={() => {
              logout();
              nav("/");
            }}
            className="hidden md:inline rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

