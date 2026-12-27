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
import { fieldInputClasses, formatCurrency } from "../components/uiUtils";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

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
    const allowedPhoneCharacters = /^[+\d()[\].\s-]+/;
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
            return messages.map(
              (text) => `${FIELD_LABELS[field] || field}: ${text}`,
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
    <div className="flex min-h-screen flex-col bg-[#f7f8fa] text-[#252b33]">
      <Header />

      <main className="container-page flex-1 py-10 sm:py-14">
        <PageHeader
          title="Checkout"
          subtitle="Enter your delivery address to complete your order."
        />

        {loading && items.length === 0 ? (
          <p className="text-[14px] text-[#5f6770]" role="status">
            Loading your order...
          </p>
        ) : items.length === 0 && !loading ? (
          <EmptyState
            title="Your cart is empty"
            description="Add a product before continuing to checkout."
            action={
              <ButtonLink to="/cart">Return to cart</ButtonLink>
            }
          />
        ) : (
          <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_310px] lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
            {/* Shipping Form */}
            <form onSubmit={handleSubmit} noValidate className="min-w-0">
              <Surface className="p-6 sm:p-8">
                <div className="mb-6 border-b border-[#dce3ea] pb-4">
                  <h2 className="m-0 text-[18px] font-semibold tracking-[-0.015em] text-[#252b33]">
                    Shipping information
                  </h2>
                  <p className="mt-1 text-[13px] text-[#78818b]">
                    All fields are required for delivery.
                  </p>
                </div>

                <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
                  <ShippingField
                    name="shipping_name"
                    label="Full name"
                    value={form.shipping_name}
                    error={errors.shipping_name}
                    onChange={handleChange}
                    autoComplete="name"
                    className="sm:col-span-2"
                  />
                  <ShippingField
                    name="shipping_phone"
                    label="Phone number"
                    value={form.shipping_phone}
                    error={errors.shipping_phone}
                    onChange={handleChange}
                    inputMode="tel"
                    autoComplete="tel"
                  />
                  <ShippingField
                    name="postal_code"
                    label="Postal code"
                    value={form.postal_code}
                    error={errors.postal_code}
                    onChange={handleChange}
                    autoComplete="postal-code"
                  />
                  <ShippingField
                    name="shipping_address"
                    label="Address"
                    value={form.shipping_address}
                    error={errors.shipping_address}
                    onChange={handleChange}
                    autoComplete="street-address"
                    className="sm:col-span-2"
                  />
                  <ShippingField
                    name="city"
                    label="City"
                    value={form.city}
                    error={errors.city}
                    onChange={handleChange}
                    autoComplete="address-level2"
                  />
                  <ShippingField
                    name="state"
                    label="State"
                    value={form.state}
                    error={errors.state}
                    onChange={handleChange}
                    autoComplete="address-level1"
                  />
                </div>

                {submissionMessage && (
                  <Notice tone="error" className="mt-6">
                    {submissionMessage}
                  </Notice>
                )}

                <div className="mt-8 flex flex-col gap-4 border-t border-[#dce3ea] pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <Link
                    to="/cart"
                    className="inline-flex items-center gap-2 text-[13px] font-medium text-[#5f6770] no-underline transition-colors hover:text-[#2563eb]"
                  >
                    <span aria-hidden="true">&larr;</span>
                    <span>Return to cart</span>
                  </Link>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={items.length === 0 || isSubmitting}
                    className="w-full sm:w-auto sm:min-w-[190px]"
                  >
                    {isSubmitting ? "Placing order..." : "Place order"}
                  </Button>
                </div>
              </Surface>
            </form>

            {/* Order Summary */}
            <Surface elevated className="p-6 lg:sticky lg:top-24">
              <div className="flex items-baseline justify-between gap-4 border-b border-[#dce3ea] pb-4">
                <h2 className="m-0 text-[18px] font-semibold tracking-[-0.015em] text-[#252b33]">
                  Order summary
                </h2>
                <Link
                  to="/cart"
                  className="text-[13px] font-medium text-[#2563eb] no-underline hover:underline"
                >
                  Edit
                </Link>
              </div>

              <ul className="m-0 list-none divide-y divide-[#dce3ea] p-0">
                {items.map((item) => (
                  <li key={item.id} className="flex items-start gap-3.5 py-4">
                    <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl border border-[#dce3ea] bg-[#f7f8fa]">
                      {item.product.image ? (
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold tracking-[0.12em] text-[#78818b]">
                          AU
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-[#252b33]">
                        {item.product.name}
                      </p>
                      <p className="tabular mt-1 text-[12px] text-[#78818b]">
                        Qty {item.quantity} &times;{" "}
                        {formatCurrency(item.product.price)}
                      </p>
                    </div>

                    <p className="tabular shrink-0 text-right text-[14px] font-medium text-[#252b33]">
                      {formatCurrency(item.line_total)}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="border-t border-[#dce3ea] pt-4">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[14px] text-[#5f6770]">Subtotal</span>
                  <span className="tabular text-[17px] font-semibold text-[#252b33]">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
              </div>
            </Surface>
          </div>
        )}
      </main>

      <Footer />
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
  autoComplete,
}) {
  return (
    <div className={className}>
      <label
        htmlFor={name}
        className="mb-1.5 block text-[13px] font-medium text-[#252b33]"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type="text"
        value={value}
        onChange={onChange}
        inputMode={inputMode}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={fieldInputClasses(Boolean(error))}
      />
      {error && (
        <p
          id={`${name}-error`}
          className="mt-1.5 text-[12px] text-[#9b3b35]"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default Checkout;
