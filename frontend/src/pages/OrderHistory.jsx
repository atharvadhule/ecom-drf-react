import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "./Header";
import Footer from "../components/Footer";
import {
  ButtonLink,
  EmptyState,
  Notice,
  PageHeader,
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
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatStatus(status) {
  if (!status) return "Pending";
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchOrders() {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("orders/");
        if (!cancelled) {
          setOrders(Array.isArray(response.data) ? response.data : []);
        }
      } catch {
        if (!cancelled) {
          setError("Could not load your order history.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchOrders();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8fa] text-[#252b33]">
      <Header />

      <main className="container-page flex-1 py-10 sm:py-14">
        <PageHeader
          title="Order history"
          subtitle="Review your past purchases and delivery details."
          meta={
            !loading && !error ? (
              <span className="tabular">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
              </span>
            ) : null
          }
        />

        {loading ? (
          <p className="text-[14px] text-[#5f6770]" role="status">
            Loading your orders...
          </p>
        ) : error ? (
          <Notice tone="error">{error}</Notice>
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description="When you place an order, it will appear here with full details."
            action={
              <ButtonLink to="/">Explore the collection</ButtonLink>
            }
          />
        ) : (
          <Surface className="overflow-hidden">
            <div className="hidden grid-cols-[120px_160px_1fr_130px_130px] gap-4 border-b border-[#dce3ea] bg-[#f7f8fa] px-6 py-3 text-[12px] font-medium text-[#5f6770] md:grid">
              <span>Order</span>
              <span>Date</span>
              <span>Status</span>
              <span className="text-right">Total</span>
              <span className="text-right">Action</span>
            </div>

            <ul className="m-0 list-none divide-y divide-[#dce3ea] p-0">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="grid gap-3 px-5 py-4 md:grid-cols-[120px_160px_1fr_130px_130px] md:items-center md:gap-4 md:px-6 md:py-4"
                >
                  <div className="flex items-baseline justify-between md:block">
                    <span className="text-[12px] text-[#78818b] md:hidden">
                      Order
                    </span>
                    <span className="tabular text-[14px] font-semibold text-[#252b33]">
                      #{order.id}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between md:block">
                    <span className="text-[12px] text-[#78818b] md:hidden">
                      Date
                    </span>
                    <span className="tabular text-[14px] text-[#5f6770]">
                      {formatDate(order.created_at)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between md:block">
                    <span className="text-[12px] text-[#78818b] md:hidden">
                      Status
                    </span>
                    <StatusTag>{formatStatus(order.status)}</StatusTag>
                  </div>

                  <div className="flex items-baseline justify-between md:block md:text-right">
                    <span className="text-[12px] text-[#78818b] md:hidden">
                      Total
                    </span>
                    <span className="tabular text-[14px] font-semibold text-[#252b33]">
                      {formatCurrency(order.total)}
                    </span>
                  </div>

                  <div className="pt-1 md:pt-0 md:text-right">
                    <Link
                      to={`/order-confirmation/${order.id}`}
                      state={{ order, fromHistory: true }}
                      className="text-[13px] font-medium text-[#2563eb] no-underline underline-offset-4 hover:underline"
                    >
                      View details
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </Surface>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default OrderHistory;
