import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { setAuthToken } from "../api/axios";

function Header() {
  const { user, setUser, logout, setAccessToken } = useAuth();
  const { cart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const routeKey = `${location.pathname}${location.search}${location.hash}`;
  const [menuOpenForRoute, setMenuOpenForRoute] = useState(null);
  const mobileMenuOpen = menuOpenForRoute === routeKey;

  const cartCount = (cart.items ?? []).reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0,
  );

  function closeMobileMenu() {
    setMenuOpenForRoute(null);
  }

  function handleLogout(event) {
    event.preventDefault();
    setUser(null);
    setAccessToken(null);
    setAuthToken(null);
    logout();
    closeMobileMenu();
    navigate("/login");
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const query = formData.get("q")?.toString().trim() || "";
    closeMobileMenu();
    navigate({
      pathname: "/",
      search: query ? `?q=${encodeURIComponent(query)}` : "",
      hash: "products",
    });
  }

  const navLinkClass =
    "whitespace-nowrap text-[14px] font-medium text-[#5f6770] no-underline transition-colors duration-150 hover:text-[#2563eb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563eb]";

  return (
    <header className="sticky top-0 z-30 border-b border-[#dce3ea] bg-white">
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:gap-8">
        {/* Left: Mobile trigger + Wordmark + Primary nav */}
        <div className="flex items-center gap-3 lg:gap-9">
          <button
            type="button"
            onClick={() =>
              setMenuOpenForRoute((current) =>
                current === routeKey ? null : routeKey,
              )
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="-ml-1.5 inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#252b33] transition-colors hover:bg-[#f7f8fa] hover:text-[#2563eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/15 lg:hidden"
          >
            {mobileMenuOpen ? (
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path d="M4 7.5h16M4 16.5h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            )}
          </button>

          <Link
            to="/"
            aria-label="AUREN home"
            className="shrink-0 whitespace-nowrap text-[19px] font-bold tracking-[-0.02em] text-[#2563eb] no-underline transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/15"
          >
            AUREN
          </Link>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
            <Link to="/" className={navLinkClass}>
              Home
            </Link>
            <Link to="/#products" className={navLinkClass}>
              Shop
            </Link>
            {user && (
              <Link to="/orders" className={navLinkClass}>
                Orders
              </Link>
            )}
          </nav>
        </div>

        {/* Right: Search + Account + Cart */}
        <div className="flex items-center gap-4 lg:gap-6">
          <form
            role="search"
            onSubmit={handleSearchSubmit}
            key={location.search}
            className="hidden h-9 w-56 items-center gap-2 rounded-xl border border-[#dce3ea] bg-[#f7f8fa] px-3.5 transition-all duration-150 focus-within:border-[#2563eb] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2563eb]/12 lg:flex xl:w-64"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4 shrink-0 text-[#78818b]"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              name="q"
              defaultValue={new URLSearchParams(location.search).get("q") || ""}
              placeholder="Search products"
              aria-label="Search products"
              className="min-w-0 flex-1 bg-transparent text-[13px] text-[#252b33] outline-none placeholder:text-[#78818b]"
            />
            <button type="submit" className="sr-only">
              Search
            </button>
          </form>

          <div className="hidden items-center gap-5 lg:flex">
            {user ? (
              <>
                <span
                  className="max-w-36 truncate text-[13px] font-medium text-[#5f6770]"
                  title={`Signed in as ${user.username}`}
                >
                  Hi, {user.username}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`${navLinkClass} bg-transparent p-0`}
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link to="/login" className={navLinkClass}>
                Sign in
              </Link>
            )}
          </div>

          <Link
            to="/cart"
            aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-[#dce3ea] bg-white px-3.5 text-[13px] font-semibold text-[#252b33] no-underline transition-colors duration-150 hover:border-[#2563eb] hover:text-[#2563eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/15"
          >
            <span>Cart</span>
            <span
              className={`tabular inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold leading-none ${
                cartCount > 0
                  ? "bg-[#2563eb] text-white"
                  : "bg-[#f7f8fa] text-[#5f6770]"
              }`}
            >
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <div
        id="mobile-navigation"
        className={`overflow-hidden border-t border-[#dce3ea] bg-white transition-[max-height,opacity] duration-200 ease-out lg:hidden ${
          mobileMenuOpen ? "max-h-[420px] opacity-100" : "max-h-0 border-t-0 opacity-0"
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="container-page space-y-5 py-5">
          <form
            role="search"
            onSubmit={handleSearchSubmit}
            key={`mobile-${location.search}`}
            className="flex h-10 items-center gap-2 rounded-xl border border-[#dce3ea] bg-[#f7f8fa] px-3.5 focus-within:border-[#2563eb] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2563eb]/12"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4 shrink-0 text-[#78818b]"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              name="q"
              tabIndex={mobileMenuOpen ? 0 : -1}
              defaultValue={new URLSearchParams(location.search).get("q") || ""}
              placeholder="Search products"
              aria-label="Search products"
              className="min-w-0 flex-1 bg-transparent text-[14px] text-[#252b33] outline-none placeholder:text-[#78818b]"
            />
            <button
              type="submit"
              tabIndex={mobileMenuOpen ? 0 : -1}
              className="text-[13px] font-medium text-[#2563eb]"
            >
              Go
            </button>
          </form>

          <nav className="flex flex-col divide-y divide-[#dce3ea]" aria-label="Mobile navigation">
            <Link
              to="/"
              tabIndex={mobileMenuOpen ? 0 : -1}
              className="py-3 text-[14px] font-medium text-[#252b33] no-underline hover:text-[#2563eb]"
            >
              Home
            </Link>
            <Link
              to="/#products"
              tabIndex={mobileMenuOpen ? 0 : -1}
              className="py-3 text-[14px] font-medium text-[#252b33] no-underline hover:text-[#2563eb]"
            >
              Shop
            </Link>
            {user ? (
              <>
                <Link
                  to="/orders"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  className="py-3 text-[14px] font-medium text-[#252b33] no-underline hover:text-[#2563eb]"
                >
                  Orders
                </Link>
                <div className="flex items-center justify-between py-3">
                  <span className="text-[13px] text-[#5f6770]">
                    Signed in as {user.username}
                  </span>
                  <button
                    type="button"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    onClick={handleLogout}
                    className="bg-transparent text-[13px] font-medium text-[#9b3b35]"
                  >
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  className="py-3 text-[14px] font-medium text-[#252b33] no-underline hover:text-[#2563eb]"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  className="py-3 text-[14px] font-medium text-[#2563eb] no-underline"
                >
                  Create account
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Header;
