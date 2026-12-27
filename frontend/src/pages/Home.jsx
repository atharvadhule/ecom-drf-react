import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import Header from "./Header";
import Footer from "../components/Footer";
import {
  Button,
  EmptyState,
  Notice,
  Surface,
} from "../components/ui";
import { formatCurrency } from "../components/uiUtils";
import { useCart } from "../context/CartContext";

function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartFeedback, setCartFeedback] = useState("");
  const [cartFeedbackIsError, setCartFeedbackIsError] = useState(false);
  const [submittingProductId, setSubmittingProductId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const { addToCart, operationLoading } = useCart();

  const searchQuery = (searchParams.get("q") || "").trim().toLowerCase();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("products/");
        setProducts(response.data);
      } catch (requestError) {
        setError(
          requestError.response?.data?.detail ||
            requestError.message ||
            "Could not load products.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (!loading && location.hash === "#products") {
      const target = document.getElementById("products");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [loading, location.hash]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((product) => product.category).filter(Boolean)),
    );
    return unique.length > 0 ? ["All", ...unique] : [];
  }, [products]);

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchesSearch =
        !searchQuery ||
        [product.name, product.category, product.description]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(searchQuery));

      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    if (sortBy === "price-asc") {
      return [...filtered].sort(
        (a, b) => Number(a.price ?? 0) - Number(b.price ?? 0),
      );
    }
    if (sortBy === "price-desc") {
      return [...filtered].sort(
        (a, b) => Number(b.price ?? 0) - Number(a.price ?? 0),
      );
    }
    return filtered;
  }, [products, searchQuery, selectedCategory, sortBy]);

  async function handleAddToCart(product) {
    if (submittingProductId !== null || operationLoading) return;

    setSubmittingProductId(product.id);
    setCartFeedback("");
    setCartFeedbackIsError(false);
    try {
      await addToCart(product.id, 1);
      setCartFeedback(`${product.name} was added to your cart.`);
    } catch (requestError) {
      setCartFeedbackIsError(true);
      setCartFeedback(
        requestError.response?.status === 401
          ? "Please sign in to add items to your cart."
          : requestError.response?.data?.error ||
              "Could not add that item to your cart.",
      );
    } finally {
      setSubmittingProductId(null);
    }
  }

  function handleResetFilters() {
    setSelectedCategory("All");
    setSortBy("default");
    if (searchParams.get("q")) {
      const next = new URLSearchParams(searchParams);
      next.delete("q");
      setSearchParams(next);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8fa] text-[#252b33]">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="home-hero flex min-h-[calc(100svh-4rem)] w-full items-center justify-center border-b border-[#dce3ea]">
          <div
            aria-hidden="true"
            className="hero-orbit hero-orbit-left"
          />
          <div
            aria-hidden="true"
            className="hero-orbit hero-orbit-right"
          />
          <div className="container-page relative z-10 py-16 text-center">
            <div className="mx-auto max-w-2xl">
              <p className="mb-4 text-[16px] font-bold tracking-[-0.01em] text-[#2563eb]">
                AUREN
              </p>
              <h1 className="m-0 text-[38px] font-bold leading-[1.1] tracking-[-0.03em] text-[#252b33] sm:text-[50px] lg:text-[58px]">
                Everyday goods, simply made.
              </h1>
              <p className="mx-auto mt-5 max-w-md text-[15px] leading-[1.6] text-[#5f6770] sm:text-[17px]">
                Browse our current store catalog.
              </p>
              <div className="mt-9 flex flex-col items-center gap-3">
                <a
                  href="#products"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-[#2563eb] px-7 text-[14px] font-medium text-white no-underline transition-colors duration-150 hover:bg-[#1d4ed8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/30 focus-visible:ring-offset-1"
                >
                  Shop the collection
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Product Listing */}
        <section
          id="products"
          className="container-page scroll-mt-20 py-10 sm:py-12"
          aria-label="Products"
        >
          <div className="flex flex-col gap-5 border-b border-[#dce3ea] pb-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="m-0 text-[24px] font-semibold tracking-[-0.02em] text-[#252b33] sm:text-[26px]">
                {searchQuery
                  ? `Search: “${searchParams.get("q")}”`
                  : selectedCategory === "All"
                    ? "All products"
                    : selectedCategory}
              </h2>
              {!loading && !error && (
                <p className="tabular mt-1 text-[13px] text-[#78818b]">
                  Showing {visibleProducts.length}{" "}
                  {visibleProducts.length === 1 ? "product" : "products"}
                </p>
              )}
            </div>

            {!loading && !error && (
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-[13px] text-[#5f6770]">
                  <span>Sort</span>
                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    aria-label="Sort products"
                    className="h-9 rounded-xl border border-[#dce3ea] bg-white px-3.5 text-[13px] font-medium text-[#252b33] outline-none transition-colors focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
                  >
                    <option value="default">Featured</option>
                    <option value="price-asc">Price: Low to high</option>
                    <option value="price-desc">Price: High to low</option>
                  </select>
                </label>
              </div>
            )}
          </div>

          {/* Category Filter Tabs */}
          {!loading && !error && categories.length > 2 && (
            <div
              className="mt-5 flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Filter by category"
            >
              {categories.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`h-9 rounded-xl border px-4 text-[13px] font-medium transition-colors duration-150 ${
                      active
                        ? "border-[#2563eb] bg-[#2563eb] text-white"
                        : "border-[#dce3ea] bg-white text-[#5f6770] hover:border-[#2563eb] hover:text-[#2563eb]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          )}

          {cartFeedback && (
            <Notice
              tone={cartFeedbackIsError ? "error" : "info"}
              className="mt-6"
            >
              {cartFeedback}
            </Notice>
          )}

          {loading ? (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {[0, 1, 2, 3].map((index) => (
                <Surface key={index} className="overflow-hidden">
                  <div className="aspect-square w-full bg-[#f7f8fa]" />
                  <div className="space-y-2.5 p-3.5">
                    <div className="h-3.5 w-3/4 rounded-lg bg-[#dce3ea]" />
                    <div className="h-3 w-1/3 rounded-lg bg-[#f7f8fa]" />
                    <div className="h-9 w-full rounded-xl bg-[#f7f8fa]" />
                  </div>
                </Surface>
              ))}
            </div>
          ) : error ? (
            <Surface className="mt-8 px-6 py-14 text-center">
              <p className="text-[14px] text-[#9b3b35]" role="alert">
                Error loading products: {error}
              </p>
            </Surface>
          ) : visibleProducts.length === 0 ? (
            <EmptyState
              className="mt-8"
              title={
                searchQuery || selectedCategory !== "All"
                  ? "No matching products"
                  : "No products available"
              }
              description={
                searchQuery
                  ? `No products match “${searchParams.get("q")}”. Try another search term.`
                  : "Please check back later for new arrivals."
              }
              action={
                (searchQuery || selectedCategory !== "All") && (
                  <Button variant="secondary" onClick={handleResetFilters}>
                    Clear filters
                  </Button>
                )
              }
            />
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {visibleProducts.map((product) => (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#dce3ea] bg-white transition-colors duration-150 hover:border-[#c5ced7]"
                >
                  <Link
                    to={`/products/${product.id}`}
                    className="block aspect-square w-full overflow-hidden border-b border-[#dce3ea] bg-[#f7f8fa] no-underline"
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center px-4 text-center text-[11px] font-medium uppercase tracking-[0.16em] text-[#78818b]">
                        {product.category || "AUREN"}
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-3.5">
                    <h3 className="m-0 line-clamp-1 text-[14px] font-semibold leading-snug text-[#252b33]">
                      <Link
                        to={`/products/${product.id}`}
                        className="text-inherit no-underline transition-colors hover:text-[#2563eb]"
                      >
                        {product.name}
                      </Link>
                    </h3>

                    <div className="mt-1 flex items-baseline justify-between gap-2">
                      <p className="tabular m-0 text-[14px] font-medium text-[#252b33]">
                        {product.price == null
                          ? "—"
                          : formatCurrency(product.price)}
                      </p>
                      {product.category && (
                        <span className="truncate text-[12px] text-[#78818b]">
                          {product.category}
                        </span>
                      )}
                    </div>

                    <div className="mt-auto pt-3">
                      <Button
                        variant="secondary"
                        size="sm"
                        fullWidth
                        onClick={() => handleAddToCart(product)}
                        disabled={
                          operationLoading ||
                          submittingProductId !== null ||
                          product.stock === 0
                        }
                        className="h-8 text-[12px] hover:border-[#2563eb] hover:bg-[#2563eb] hover:text-white"
                      >
                        {submittingProductId === product.id
                          ? "Adding..."
                          : product.stock === 0
                            ? "Out of stock"
                            : "Add to cart"}
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;
