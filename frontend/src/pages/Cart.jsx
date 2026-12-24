import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "./Header";
import { useCart } from "../context/CartContext";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function Cart() {
  const { cart, loading, operationLoading, error, updateQuantity, removeFromCart } = useCart();
  const [actionError, setActionError] = useState("");
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const items = cart.items ?? [];
  const itemCount = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const subtotal = Number(cart.subtotal || 0);

  async function changeQuantity(item, amount) {
    setActionError("");
    setCheckoutMessage("");
    try {
      await updateQuantity(item.id, Number(item.quantity) + amount);
    } catch {
      setActionError("Could not change the item quantity.");
    }
  }

  async function removeProduct(item) {
    setActionError("");
    setCheckoutMessage("");
    try {
      await removeFromCart(item.id);
    } catch {
      setActionError("Could not remove the item.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f7f4] text-[#1f2925]">
      <Header />

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#758078]">Your selection</p>
            <h1 className="m-0 text-3xl font-semibold tracking-tight text-[#1f2925] sm:text-4xl">Shopping cart</h1>
          </div>
          <p className="text-sm text-[#68746d]">{itemCount} {itemCount === 1 ? "item" : "items"}</p>
        </div>

        {(loading || operationLoading) && (
          <p className="mb-5 rounded-2xl border border-[#e7e8e3] bg-white px-5 py-4 text-sm text-[#68746d]" role="status">
            {loading ? "Loading your cart..." : "Updating your cart..."}
          </p>
        )}
        {(error || actionError) && (
          <p className="mb-5 rounded-2xl border border-[#edcdc7] bg-[#fff7f5] px-5 py-4 text-sm text-[#8b6258]" role="alert">
            {actionError || error}
          </p>
        )}

        {items.length === 0 && !loading ? (
          <section className="rounded-3xl border border-[#e7e8e3] bg-white px-6 py-16 text-center shadow-sm sm:py-20">
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-[#f0f3ef] text-2xl text-[#53665a]">0</div>
            <h2 className="mb-2 text-xl font-semibold text-[#1f2925]">Your cart is empty</h2>
            <p className="mx-auto mb-7 max-w-sm text-sm leading-6 text-[#758078]">Looks like you have not found your next favorite yet.</p>
            <Link to="/" className="inline-flex rounded-full bg-[#294438] px-6 py-3 text-sm font-semibold text-white no-underline transition hover:bg-[#1f352a]">
              Explore the collection
            </Link>
          </section>
        ) : items.length > 0 ? (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
            <section aria-label="Cart items" className="overflow-hidden rounded-3xl border border-[#e7e8e3] bg-white shadow-sm">
              <div className="hidden grid-cols-[minmax(0,1fr)_120px_110px] gap-4 border-b border-[#eceee9] px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#89928b] sm:grid">
                <span>Product</span>
                <span className="text-center">Quantity</span>
                <span className="text-right">Total</span>
              </div>

              <ul className="m-0 list-none divide-y divide-[#eceee9] p-0">
                {items.map((item) => {
                  const product = item.product;
                  return (
                    <li key={item.id} className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_120px_110px] sm:items-center sm:gap-5 sm:px-6 sm:py-6">
                      <div className="min-w-0 sm:pr-2">
                        <p className="mb-1 truncate font-semibold text-[#26332c]">{product.name}</p>
                        <p className="mt-2 text-sm font-medium text-[#44554a]">{currency.format(Number(product.price))}</p>

                        <div className="mt-4 flex flex-wrap items-center gap-3 sm:hidden">
                          <QuantityControl item={item} disabled={operationLoading} onChange={changeQuantity} />
                          <span className="font-semibold text-[#26332c]">{currency.format(Number(item.line_total))}</span>
                        </div>

                        <button type="button" onClick={() => removeProduct(item)} disabled={operationLoading} className="mt-3 rounded text-xs font-semibold text-[#8b6258] underline-offset-4 hover:text-[#713e33] hover:underline disabled:opacity-50" aria-label={`Remove ${product.name} from cart`}>
                          Remove
                        </button>
                      </div>

                      <div className="hidden justify-center sm:flex">
                        <QuantityControl item={item} disabled={operationLoading} onChange={changeQuantity} />
                      </div>

                      <p className="hidden text-right font-semibold text-[#26332c] sm:block">{currency.format(Number(item.line_total))}</p>
                    </li>
                  );
                })}
              </ul>
            </section>

            <aside className="rounded-3xl border border-[#e7e8e3] bg-white p-5 shadow-sm sm:p-7">
              <h2 className="mb-6 text-lg font-semibold text-[#26332c]">Order summary</h2>
              <div className="border-b border-[#eceee9] pb-5 text-sm">
                <div className="flex justify-between gap-4 text-[#68746d]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#26332c]">{currency.format(subtotal)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutMessage("Checkout is not connected yet.")}
                className="mt-5 w-full rounded-full bg-[#294438] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1f352a]"
              >
                Continue to checkout
              </button>
              {checkoutMessage && <p className="mt-3 text-center text-xs leading-5 text-[#758078]">{checkoutMessage}</p>}
            </aside>
          </div>
        ) : null}
      </main>
    </div>
  );
}

function QuantityControl({ item, disabled, onChange }) {
  const quantity = Number(item.quantity);
  return (
    <div className="inline-flex items-center rounded-full border border-[#e1e5df] bg-white" aria-label={`Quantity for ${item.product.name}`}>
      <button type="button" onClick={() => onChange(item, -1)} disabled={disabled || quantity <= 1} className="flex size-9 items-center justify-center rounded-full text-lg text-[#53635a] transition hover:bg-[#f1f3ef] disabled:cursor-not-allowed disabled:opacity-40" aria-label={`Decrease ${item.product.name} quantity`}>−</button>
      <span className="min-w-8 text-center text-sm font-semibold text-[#26332c]">{quantity}</span>
      <button type="button" onClick={() => onChange(item, 1)} disabled={disabled} className="flex size-9 items-center justify-center rounded-full text-lg text-[#53635a] transition hover:bg-[#f1f3ef] disabled:cursor-not-allowed disabled:opacity-40" aria-label={`Increase ${item.product.name} quantity`}>+</button>
    </div>
  );
}

export default Cart;
