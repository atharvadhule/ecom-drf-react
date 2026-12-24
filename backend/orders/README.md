# Orders App - Quick Revision Guide

This app provides read-only order list/detail APIs for the authenticated user. Checkout and order creation are intentionally not implemented yet.

## Complete flow

```text
Client
  |
  | Authorization: Bearer <access_token>
  | GET /api/orders/
  v
config.urls -> /api/orders/ -> orders.urls
  |
  v
OrderListView (IsAuthenticated)
  |
  | filter: Order.user == request.user
  v
OrderSerializer
  |
  | model data -> JSON
  v
Client
```

For `/api/orders/{id}/`, `OrderDetailView` performs the same authentication check, then filters both by primary key and `request.user`. A missing or other-user order is returned as 404.

## Models

### `Order`

- `user`: ForeignKey to the authenticated user model. Preserved as many-to-one: one user can have multiple orders.
- `created_at` / `updated_at`: creation and last-update timestamps.
- `status`: `pending`, `processing`, `shipped`, `delivered`, or `cancelled`; default is `pending`.
- `subtotal` / `total`: Decimal order totals.
- Shipping fields: `shipping_name`, `shipping_phone`, `shipping_address`, `city`, `state`, and `postal_code`.

### `OrderItem`

- `order`: ForeignKey to `Order` with `related_name="items"`, so an order's items are available as `order.items.all()`.
- `product`: ForeignKey to `Product` using `PROTECT`, preventing product deletion while referenced by an order item.
- `product_name`: purchase-time name snapshot.
- `quantity`: Positive integer, with both validator and database constraint.
- `price`: purchase-time unit price.
- `line_total`: purchase-time line total.

Deleting an order cascades to its order items. Product deletion is protected when historical order items reference the product.

## What serializers do

Serializers convert Django model objects to JSON and validate input for writable APIs.

- `OrderItemSerializer` exposes the historical item fields and represents `product` as a read-only primary key.
- `OrderSerializer` exposes order fields and nests `OrderItemSerializer` through `items`.
- `read_only_fields = fields` makes the current order retrieval API read-only; order fields cannot be modified through this serializer.
- DRF commonly represents Decimal values as strings in JSON to avoid precision loss.

Current relationship:

```text
OrderSerializer
  |
  +-- items (many=True)
       |
       +-- OrderItemSerializer
```

## What views do

- `OrderListView`: authenticated `GET` list endpoint. `get_queryset()` filters orders by `request.user` and newest first.
- `OrderDetailView`: authenticated `GET` detail endpoint. `get_queryset()` filters orders by `request.user`, then DRF resolves the requested `pk`.
- `IsAuthenticated` protects both endpoints.
- Filtering detail access by the authenticated user prevents users from seeing another user's order; DRF returns 404 when the requested order is outside the filtered queryset.

## URLs

- `/api/orders/` -> order list.
- `/api/orders/{id}/` -> order detail.

Routing: `config.urls.py` includes `orders.urls` under `/api/orders/`.

## Important details

- The current APIs are retrieval only; no checkout or order creation endpoint exists.
- Historical order fields should be read-only in the API.
- `OrderItem.product` is protected to retain order history.
- Totals and purchase-time prices must eventually be calculated and validated by the backend during checkout; do not trust frontend totals.
- Phase 1 migration backfills existing orders/items with placeholder/derived values where historical data was unavailable.
- `Product.price` is a `DecimalField(max_digits=10, decimal_places=2)`.
- Django admin registers `Order` and `OrderItem`, with order items shown inline.
