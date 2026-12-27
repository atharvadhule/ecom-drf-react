import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "../components/Footer";
import {
  Button,
  ButtonLink,
  EmptyState,
  Notice,
  PageHeader,
  Surface,
} from "../components/ui";
import { formatCurrency } from "../components/uiUtils";
import { useCart } from "../context/CartContext";

function Cart() {
  const {
    cart,
    loading,
    operationLoading,
    error,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const navigate = useNavigate();
  const [actionError, setActionError] = useState("");
  const items = cart.items ?? [];
  const itemCount = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0,
  );
  const subtotal = Number(cart.subtotal || 0);

  async function changeQuantity(item, amount) {
    setActionError("");
    try {
      await updateQuantity(item.id, Number(item.quantity) + amount);
    } catch {
      setActionError("Could not change the item quantity.");
    }
  }

  async function removeProduct(item) {
    setActionError("");
    try {
      await removeFromCart(item.id);
    } catch {
      setActionError("Could not remove the item.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8fa] text-[#252b33]">
      <Header />

      <main className="container-page flex-1 py-10 sm:py-14">
        <PageHeader
          title="Shopping cart"
          meta={
            <span className="tabular">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </span>
          }
        />

        {(loading || operationLoading) && (
          <Notice className="mb-6">
            {loading ? "Loading your cart..." : "Updating your cart..."}
          </Notice>
        )}

        {(error || actionError) && (
          <Notice tone="error" className="mb-6">
            {actionError || error}
          </Notice>
        )}

        {items.length === 0 && !loading ? (
          <EmptyState
            title="Your cart is empty"
            description="Looks like you have not found your next piece yet."
            action={
              <ButtonLink to="/">Explore the collection</ButtonLink>
            }
          />
        ) : items.length > 0 ? (
          <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_300px] lg:grid-cols-[minmax(0,1fr)_360px]">
            <section aria-label="Cart items">
              <Surface className="overflow-hidden">
                <div className="hidden grid-cols-[minmax(0,1fr)_128px_100px] gap-5 border-b border-[#dce3ea] bg-[#f7f8fa] px-6 py-3 text-[12px] font-medium text-[#5f6770] sm:grid">
                  <span>Product</span>
                  <span className="text-center">Quantity</span>
                  <span className="text-right">Total</span>
                </div>

                <ul className="m-0 list-none divide-y divide-[#dce3ea] p-0">
                  {items.map((item) => {
                    const product = item.product;
                    return (
                      <li
                        key={item.id}
                        className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_128px_100px] sm:items-center sm:gap-5 sm:px-6 sm:py-5"
                      >
                        <div className="flex min-w-0 items-start gap-4">
                          <Link
                            to={`/products/${product.id}`}
                            className="block h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-[#dce3ea] bg-[#f7f8fa] no-underline"
                          >
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[11px] font-semibold tracking-[0.12em] text-[#78818b]">
                                AU
                              </div>
                            )}
                          </Link>

                          <div className="min-w-0 flex-1">
                            <Link
                              to={`/products/${product.id}`}
                              className="block truncate text-[15px] font-semibold text-[#252b33] no-underline transition-colors hover:text-[#2563eb]"
                            >
                              {product.name}
                            </Link>
                            <p className="tabular mt-1 text-[13px] text-[#5f6770]">
                              {formatCurrency(product.price)}
                            </p>

                            <div className="mt-3.5 flex flex-wrap items-center gap-4 sm:hidden">
                              <QuantityControl
                                item={item}
                                disabled={operationLoading}
                                onChange={changeQuantity}
                              />
                              <span className="tabular text-[14px] font-semibold text-[#252b33]">
                                {formatCurrency(item.line_total)}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeProduct(item)}
                              disabled={operationLoading}
                              aria-label={`Remove ${product.name} from cart`}
                              className="mt-3 bg-transparent p-0 text-[13px] font-medium text-[#9b3b35] underline-offset-4 transition-colors hover:underline disabled:opacity-50"
                            >
                              Remove
                            </button>
                          </div>
                        </div>

                        <div className="hidden justify-center sm:flex">
                          <QuantityControl
                            item={item}
                            disabled={operationLoading}
                            onChange={changeQuantity}
                          />
                        </div>

                        <p className="tabular hidden text-right text-[14px] font-semibold text-[#252b33] sm:block">
                          {formatCurrency(item.line_total)}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </Surface>

              <div className="mt-5">
                <Link
                  to="/#products"
                  className="inline-flex items-center gap-2 text-[13px] font-medium text-[#5f6770] no-underline transition-colors hover:text-[#2563eb]"
                >
                  <span aria-hidden="true">&larr;</span>
                  <span>Continue shopping</span>
                </Link>
              </div>
            </section>

            <Surface elevated className="p-6 lg:sticky lg:top-24">
              <h2 className="m-0 text-[18px] font-semibold tracking-[-0.015em] text-[#252b33]">
                Order summary
              </h2>

              <div className="mt-5 border-t border-[#dce3ea] pt-4 text-[14px]">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[#5f6770]">Subtotal</span>
                  <span className="tabular text-[16px] font-semibold text-[#252b33]">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
              </div>

              <Button
                size="lg"
                fullWidth
                onClick={() => navigate("/checkout")}
                disabled={items.length === 0}
                className="mt-6"
              >
                Proceed to checkout
              </Button>
            </Surface>
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}

function QuantityControl({ item, disabled, onChange }) {
  const quantity = Number(item.quantity);
  return (
    <div
      className="inline-flex h-9 items-center overflow-hidden rounded-xl border border-[#dce3ea] bg-white"
      aria-label={`Quantity for ${item.product.name}`}
    >
      <button
        type="button"
        onClick={() => onChange(item, -1)}
        disabled={disabled || quantity <= 1}
        aria-label={`Decrease ${item.product.name} quantity`}
        className="flex h-full w-9 items-center justify-center text-[15px] text-[#5f6770] transition-colors hover:bg-[#f7f8fa] hover:text-[#252b33] disabled:opacity-35"
      >
        &minus;
      </button>
      <span className="tabular min-w-8 text-center text-[13px] font-medium text-[#252b33]">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(item, 1)}
        disabled={disabled}
        aria-label={`Increase ${item.product.name} quantity`}
        className="flex h-full w-9 items-center justify-center text-[15px] text-[#5f6770] transition-colors hover:bg-[#f7f8fa] hover:text-[#252b33] disabled:opacity-35"
      >
        +
      </button>
    </div>
  );
}

export default Cart;
