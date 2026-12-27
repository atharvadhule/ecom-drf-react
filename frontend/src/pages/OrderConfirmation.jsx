import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import Header from "./Header";
import Footer from "../components/Footer";
import {
  ButtonLink,
  EmptyState,
  StatusTag,
  Surface,
} from "../components/ui";
import { formatCurrency } from "../components/uiUtils";
import api from "../api/axios";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

function formatStatus(status) {
  if (!status) return "Pending";
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

function OrderConfirmation() {
  const { orderId } = useParams();
  const location = useLocation();
  const initialOrder =
    location.state?.order &&
    String(location.state.order.id) === String(orderId)
      ? location.state.order
      : null;
  const fromHistory = Boolean(location.state?.fromHistory);

  const [fetchedState, setFetchedState] = useState({
    orderId: null,
    order: null,
    error: "",
  });

  useEffect(() => {
    if (initialOrder) return;

    let cancelled = false;
    async function fetchOrder() {
      try {
        const response = await api.get(`orders/${orderId}/`);
        if (!cancelled) {
          setFetchedState({
            orderId,
            order: response.data,
            error: "",
          });
        }
      } catch (requestError) {
        if (!cancelled) {
          setFetchedState({
            orderId,
            order: null,
            error:
              requestError.response?.status === 404
                ? "Order not found."
                : "Could not load this order.",
          });
        }
      }
    }

    fetchOrder();
    return () => {
      cancelled = true;
    };
  }, [orderId, initialOrder]);

  const order =
    initialOrder ??
    (fetchedState.orderId === orderId ? fetchedState.order : null);
  const error =
    !initialOrder && fetchedState.orderId === orderId
      ? fetchedState.error
      : "";
  const loading = !initialOrder && fetchedState.orderId !== orderId;

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8fa] text-[#252b33]">
      <Header />

      <main className="mx-auto w-full max-w-[960px] flex-1 px-5 py-10 sm:px-8 sm:py-14">
        {loading ? (
          <p className="text-[14px] text-[#5f6770]" role="status">
            Loading order details...
          </p>
        ) : error ? (
          <EmptyState
            title={error}
            description="Return to your order history or continue browsing."
            action={
              <div className="flex flex-wrap items-center justify-center gap-3">
                <ButtonLink to="/orders" variant="secondary">
                  Order history
                </ButtonLink>
                <ButtonLink to="/">Continue shopping</ButtonLink>
              </div>
            }
          />
        ) : order ? (
          <div className="space-y-8">
            <header className="border-b border-[#dce3ea] pb-6">
              <p className="mb-2 text-[13px] font-medium text-[#2563eb]">
                {fromHistory ? "Order detail" : "Order confirmed"}
              </p>
              <h1 className="m-0 text-[28px] font-semibold tracking-[-0.025em] text-[#252b33] sm:text-[32px]">
                {fromHistory
                  ? `Order #${order.id}`
                  : "Thank you for your order"}
              </h1>
              {!fromHistory && (
                <p className="mt-2 max-w-lg text-[14px] leading-6 text-[#5f6770]">
                  Your order has been received and recorded. A summary of your
                  items and shipping details is below.
                </p>
              )}
            </header>

            <Surface className="p-6">
              <dl className="grid gap-6 sm:grid-cols-3">
                <div>
                  <dt className="text-[12px] font-medium text-[#78818b]">
                    Order ID
                  </dt>
                  <dd className="tabular m-0 mt-1 text-[15px] font-semibold text-[#252b33]">
                    #{order.id}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] font-medium text-[#78818b]">
                    Date
                  </dt>
                  <dd className="tabular m-0 mt-1 text-[15px] text-[#252b33]">
                    {formatDate(order.created_at)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] font-medium text-[#78818b]">
                    Status
                  </dt>
                  <dd className="m-0 mt-1">
                    <StatusTag>{formatStatus(order.status)}</StatusTag>
                  </dd>
                </div>
              </dl>
            </Surface>

            <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_280px]">
              {/* Purchased Items */}
              <Surface className="overflow-hidden">
                <div className="border-b border-[#dce3ea] bg-[#f7f8fa] px-6 py-3.5">
                  <h2 className="m-0 text-[14px] font-semibold text-[#252b33]">
                    Purchased items
                  </h2>
                </div>

                <ul className="m-0 list-none divide-y divide-[#dce3ea] p-0">
                  {(order.items ?? []).map((item) => (
                    <li
                      key={item.id}
                      className="flex items-baseline justify-between gap-6 px-6 py-4"
                    >
                      <div className="min-w-0">
                        <p className="text-[14px] font-medium text-[#252b33]">
                          {item.product_name}
                        </p>
                        <p className="tabular mt-1 text-[12px] text-[#78818b]">
                          Qty {item.quantity} &times;{" "}
                          {formatCurrency(item.price)}
                        </p>
                      </div>
                      <p className="tabular shrink-0 text-[14px] font-medium text-[#252b33]">
                        {formatCurrency(item.line_total)}
                      </p>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2 border-t border-[#dce3ea] bg-[#f7f8fa] px-6 py-4 text-[14px]">
                  <div className="flex justify-between gap-4 text-[#5f6770]">
                    <span>Subtotal</span>
                    <span className="tabular">
                      {formatCurrency(order.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-[#dce3ea] pt-2.5 text-[15px] font-semibold text-[#252b33]">
                    <span>Total</span>
                    <span className="tabular">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </div>
              </Surface>

              {/* Shipping Address */}
              <Surface className="p-6">
                <h2 className="m-0 mb-3 text-[14px] font-semibold text-[#252b33]">
                  Shipping address
                </h2>
                <address className="space-y-1 text-[14px] not-italic leading-6 text-[#5f6770]">
                  <p className="font-medium text-[#252b33]">
                    {order.shipping_name}
                  </p>
                  <p>{order.shipping_address}</p>
                  <p>
                    {order.city}, {order.state} {order.postal_code}
                  </p>
                  <p className="tabular pt-2 text-[#78818b]">
                    {order.shipping_phone}
                  </p>
                </address>
              </Surface>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <ButtonLink to="/" size="lg">
                Continue shopping
              </ButtonLink>
              <ButtonLink to="/orders" variant="secondary" size="lg">
                View order history
              </ButtonLink>
            </div>
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}

export default OrderConfirmation;
