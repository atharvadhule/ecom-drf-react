import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "./Header";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const EMPTY_FORM = {
  shipping_name: "",
  shipping_phone: "",
  shipping_address: "",
  city: "",
  state: "",
  postal_code: "",
};

const FIELD_LABELS = {
  shipping_name: "Full name",
  shipping_phone: "Phone number",
  shipping_address: "Address",
  city: "City",
  state: "State",
  postal_code: "Postal code",
};

function Checkout() {
  const { cart, loading, setCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const items = cart.items ?? [];
  const subtotal = Number(cart.subtotal || 0);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function validate() {
    const nextErrors = {};

    Object.entries(form).forEach(([field, value]) => {
      if (!value.trim()) {
        nextErrors[field] = `${FIELD_LABELS[field]} is required.`;
      }
    });

    const phone = form.shipping_phone.trim();
    const allowedPhoneCharacters = /^[+\d()[\].\s-]+$/;
    const digitCount = (phone.match(/\d/g) || []).length;

    if (
      phone &&
      (!allowedPhoneCharacters.test(phone) || digitCount < 7 || digitCount > 15)
    ) {
      nextErrors.shipping_phone =
        "Enter a valid phone number with 7 to 15 digits.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmissionMessage("");

    if (items.length === 0) {
      setSubmissionMessage("Your cart is empty.");
      return;
    }

    if (!validate() || isSubmitting) {
      return;
    }

    const shippingData = {
      shipping_name: form.shipping_name,
      shipping_phone: form.shipping_phone,
      shipping_address: form.shipping_address,
      city: form.city,
      state: form.state,
      postal_code: form.postal_code,
    };

    setIsSubmitting(true);

    try {
      const response = await api.post("orders/checkout/", shippingData);
      const order = response.data.order;

      setCart({ items: [], subtotal: 0 });
      navigate(`/order-confirmation/${order.id}`, {
        state: { order },
      });
    } catch (requestError) {
      const data = requestError.response?.data;
      let message = "Could not place your order.";

      if (typeof data?.error === "string") {
        message = data.error;
      } else if (typeof data?.detail === "string") {
        message = data.detail;
      } else if (data && typeof data === "object") {
        const fieldMessage = Object.entries(data)
          .flatMap(([field, value]) => {
            const messages = Array.isArray(value) ? value : [value];
            return messages.map((text) =>
              `${FIELD_LABELS[field] || field}: ${text}`
            );
          })
          .join(" ");

        if (fieldMessage) message = fieldMessage;
      }

      setSubmissionMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f7f4] text-[#1f2925]">
      <Header />

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#758078]">
            Final step
          </p>
          <h1 className="m-0 text-3xl font-semibold tracking-tight sm:text-4xl">
            Checkout
          </h1>
        </div>

        {items.length === 0 && !loading ? (
          <section className="rounded-3xl border border-[#e7e8e3] bg-white px-6 py-12 text-center">
            <h2 className="mb-2 text-xl font-semibold">Your cart is empty</h2>
            <p className="mb-6 text-sm text-[#758078]">
              Add a product before continuing to checkout.
            </p>
            <Link
              to="/cart"
              className="inline-flex rounded-full bg-[#294438] px-6 py-3 text-sm font-semibold text-white no-underline"
            >
              Return to cart
            </Link>
          </section>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-3xl border border-[#e7e8e3] bg-white p-5 shadow-sm sm:p-7"
            >
              <h2 className="mb-6 text-lg font-semibold">Shipping information</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <ShippingField
                  name="shipping_name"
                  label="Full name"
                  value={form.shipping_name}
                  error={errors.shipping_name}
                  onChange={handleChange}
                  className="sm:col-span-2"
                />
                <ShippingField
                  name="shipping_phone"
                  label="Phone number"
                  value={form.shipping_phone}
                  error={errors.shipping_phone}
                  onChange={handleChange}
                  inputMode="tel"
                />
                <ShippingField
                  name="postal_code"
                  label="Postal code"
                  value={form.postal_code}
                  error={errors.postal_code}
                  onChange={handleChange}
                />
                <ShippingField
                  name="shipping_address"
                  label="Address"
                  value={form.shipping_address}
                  error={errors.shipping_address}
                  onChange={handleChange}
                  className="sm:col-span-2"
                />
                <ShippingField
                  name="city"
                  label="City"
                  value={form.city}
                  error={errors.city}
                  onChange={handleChange}
                />
                <ShippingField
                  name="state"
                  label="State"
                  value={form.state}
                  error={errors.state}
                  onChange={handleChange}
                />
              </div>

              {submissionMessage && (
                <p className="mt-5 text-sm text-[#8b6258]" role="alert">
                  {submissionMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={items.length === 0 || isSubmitting}
                className="mt-6 w-full rounded-full bg-[#294438] px-5 py-3.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Placing order..." : "Place order"}
              </button>
            </form>

            <aside className="rounded-3xl border border-[#e7e8e3] bg-white p-5 shadow-sm sm:p-7">
              <h2 className="mb-5 text-lg font-semibold">Order summary</h2>
              <ul className="m-0 mb-5 list-none divide-y divide-[#eceee9] p-0">
                {items.map((item) => (
                  <li key={item.id} className="py-4">
                    <div className="flex justify-between gap-4">
                      <div>
                        <p className="font-semibold">{item.product.name}</p>
                        <p className="mt-1 text-xs text-[#758078]">
                          {item.quantity} × {currency.format(Number(item.product.price))}
                        </p>
                      </div>
                      <p className="font-semibold">
                        {currency.format(Number(item.line_total))}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between border-t border-[#eceee9] pt-5">
                <span className="font-semibold">Subtotal</span>
                <span className="font-semibold">{currency.format(subtotal)}</span>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

function ShippingField({
  name,
  label,
  value,
  error,
  onChange,
  className = "",
  inputMode,
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        inputMode={inputMode}
        className="w-full rounded-xl border border-[#dfe4dc] px-3.5 py-3 text-sm outline-none focus:border-[#294438]"
      />
      {error && (
        <p className="mt-1.5 text-xs text-[#8b6258]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default Checkout;
