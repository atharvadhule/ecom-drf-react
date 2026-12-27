import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import Header from "./Header";
import Footer from "../components/Footer";
import {
  Button,
  ButtonLink,
  Notice,
  Surface,
} from "../components/ui";
import { formatCurrency } from "../components/uiUtils";
import { useCart } from "../context/CartContext";

function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [cartFeedback, setCartFeedback] = useState("");
  const [cartFeedbackIsError, setCartFeedbackIsError] = useState(false);
  const { addToCart, operationLoading } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      setProduct(null);
      setQuantity(1);
      setCartFeedback("");

      if (!id) {
        setError("A product ID was not provided in the URL.");
        setLoading(false);
        return;
      }

      try {
        const response = await api.get(`products/${id}/`);
        setProduct(response.data);
      } catch (requestError) {
        const status = requestError.response?.status;
        const detail = requestError.response?.data?.detail;

        if (typeof detail === "string") {
          setError(detail);
        } else if (status === 404) {
          setError("Product not found.");
        } else if (!requestError.response) {
          setError("Could not connect to the server. Please try again.");
        } else {
          setError(`Could not load the product (HTTP ${status}).`);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();

    return () => {
      setProduct(null);
    };
  }, [id]);

  async function handleAddToCart() {
    if (adding || operationLoading || !product) return;

    setAdding(true);
    setCartFeedback("");
    setCartFeedbackIsError(false);
    try {
      await addToCart(product.id, quantity);
      setCartFeedback(
        `${quantity} × ${product.name} ${quantity === 1 ? "was" : "were"} added to your cart.`,
      );
    } catch (requestError) {
      setCartFeedbackIsError(true);
      setCartFeedback(
        requestError.response?.status === 401
          ? "Please sign in to add items to your cart."
          : requestError.response?.data?.error ||
              "Could not add that item to your cart.",
      );
    } finally {
      setAdding(false);
    }
  }

  const maxStock =
    typeof product?.stock === "number" && product.stock > 0
      ? product.stock
      : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8fa] text-[#252b33]">
      <Header />

      <main className="container-page flex-1 py-8 sm:py-12">
        <Link
          to="/#products"
          className="mb-7 inline-flex items-center gap-2 text-[13px] font-medium text-[#5f6770] no-underline transition-colors hover:text-[#2563eb]"
        >
          <span aria-hidden="true">&larr;</span>
          <span>Back to collection</span>
        </Link>

        {loading ? (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
            <Surface className="aspect-square w-full max-h-[620px]" />
            <div className="space-y-4 pt-2">
              <div className="h-4 w-24 rounded-lg bg-[#dce3ea]" />
              <div className="h-9 w-3/4 rounded-lg bg-[#dce3ea]" />
              <div className="h-6 w-28 rounded-lg bg-[#dce3ea]" />
              <div className="h-24 w-full rounded-xl bg-[#dce3ea]/60" />
            </div>  
          </div>
        ) : error ? (
          <Surface className="px-6 py-16 text-center">
            <p className="text-[14px] text-[#9b3b35]" role="alert">
              {error}
            </p>
            <div className="mt-6">
              <ButtonLink to="/" variant="secondary">
                Return home
              </ButtonLink>
            </div>
          </Surface>
        ) : !product ? (
          <Surface className="px-6 py-16 text-center">
            <p className="text-[14px] text-[#5f6770]">
              Product details are unavailable.
            </p>
          </Surface>
        ) : (
          <article className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
            {/* Image Gallery Surface */}
            <Surface className="overflow-hidden">
              {product.image ? (
                <div className="aspect-square w-full max-h-[620px] bg-[#f7f8fa] p-4 sm:p-6">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex aspect-square w-full max-h-[620px] items-center justify-center bg-[#f7f8fa] px-8 text-center text-[14px] font-medium uppercase tracking-[0.22em] text-[#78818b]">
                  {product.category || "AUREN"}
                </div>
              )}
            </Surface>

            {/* Purchasing Surface */}
            <Surface elevated className="p-6 sm:p-8 lg:sticky lg:top-24">
              {product.category && (
                <p className="mb-2 text-[13px] font-medium text-[#2563eb]">
                  {product.category}
                </p>
              )}

              <h1 className="m-0 text-[26px] font-semibold leading-[1.2] tracking-[-0.025em] text-[#252b33] sm:text-[30px]">
                {product.name}
              </h1>

              <p className="tabular mt-3 text-[22px] font-semibold text-[#252b33]">
                {product.price == null
                  ? "Price unavailable"
                  : formatCurrency(product.price)}
              </p>

              <p className="mt-5 border-t border-[#dce3ea] pt-5 text-[15px] leading-[1.65] text-[#5f6770]">
                {product.description || "No description is available."}
              </p>

              {/* Quantity Selector */}
              {product.stock !== 0 && (
                <div className="mt-7">
                  <span className="mb-2 block text-[13px] font-medium text-[#252b33]">
                    Quantity
                  </span>
                  <div className="inline-flex h-11 items-center overflow-hidden rounded-xl border border-[#dce3ea] bg-white">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((current) => Math.max(1, current - 1))
                      }
                      disabled={quantity <= 1 || adding}
                      aria-label="Decrease quantity"
                      className="flex h-full w-11 items-center justify-center text-[16px] text-[#252b33] transition-colors hover:bg-[#f7f8fa] disabled:opacity-35"
                    >
                      &minus;
                    </button>
                    <span className="tabular min-w-10 text-center text-[14px] font-medium text-[#252b33]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((current) =>
                          maxStock
                            ? Math.min(maxStock, current + 1)
                            : current + 1,
                        )
                      }
                      disabled={
                        adding ||
                        (maxStock !== undefined && quantity >= maxStock)
                      }
                      aria-label="Increase quantity"
                      className="flex h-full w-11 items-center justify-center text-[16px] text-[#252b33] transition-colors hover:bg-[#f7f8fa] disabled:opacity-35"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-6 space-y-3">
                <Button
                  size="lg"
                  fullWidth
                  onClick={handleAddToCart}
                  disabled={adding || operationLoading || product.stock === 0}
                >
                  {adding
                    ? "Adding..."
                    : product.stock === 0
                      ? "Out of stock"
                      : "Add to cart"}
                </Button>

                <ButtonLink to="/cart" variant="secondary" fullWidth>
                  View cart
                </ButtonLink>
              </div>

              {cartFeedback && (
                <Notice
                  tone={cartFeedbackIsError ? "error" : "info"}
                  className="mt-4"
                >
                  {cartFeedback}
                </Notice>
              )}

              {/* Product Details */}
              <dl className="mt-7 divide-y divide-[#dce3ea] border-t border-[#dce3ea]">
                {product.stock != null && (
                  <div className="flex items-center justify-between gap-4 py-3.5 text-[14px]">
                    <dt className="text-[#5f6770]">Availability</dt>
                    <dd className="tabular m-0 font-medium text-[#252b33]">
                      {product.stock > 0
                        ? `${product.stock} in stock`
                        : "Out of stock"}
                    </dd>
                  </div>
                )}
                {product.category && (
                  <div className="flex items-center justify-between gap-4 py-3.5 text-[14px]">
                    <dt className="text-[#5f6770]">Category</dt>
                    <dd className="m-0 font-medium text-[#252b33]">
                      {product.category}
                    </dd>
                  </div>
                )}
              </dl>
            </Surface>
          </article>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default ProductDetails;
