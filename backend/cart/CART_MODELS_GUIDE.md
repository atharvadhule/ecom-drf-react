# Cart Models Guide

This document explains the code in `cart/models.py` and how the cart data relates to users and products.

## 1. High-level overview

The cart feature has two Django models:

| Model | Purpose |
|---|---|
| `Cart` | One shopping cart belonging to one user |
| `CartItem` | One product and quantity stored inside a cart |

The relationship can be read as:

```text
User (1) <---> (1) Cart
                  |
                  | 1
                  |
                  v many
               CartItem
                  |
                  | many
                  |
                  v 1
                Product
```

The same product should normally appear only once in a user's cart. If the quantity should become 3, the existing `CartItem` quantity is changed to 3 instead of creating a second row for the same product.

## 2. Imports and dependencies

```python
from django.conf import settings
from django.db import models
from products.models import Product
```

- `django.conf.settings` provides access to Django project settings.
- `settings.AUTH_USER_MODEL` identifies the project's configured user model.
- `django.db.models` supplies Django field, relationship, constraint, and model classes.
- `Product` comes from the `products` app and allows `CartItem.product` to refer to a product.

The cart app therefore depends on both Django's configured user model and `Product`.

## 3. The `Cart` model

```python
class Cart(models.Model):
   user = models.OneToOneField(
      settings.AUTH_USER_MODEL,
      on_delete=models.CASCADE,
      related_name="cart"
   )

   created_at = models.DateTimeField(auto_now_add=True)
   updated_at = models.DateTimeField(auto_now=True)
```

### `class Cart(models.Model)`

This tells Django that `Cart` is a database model. Django will normally create one database table for it.

### `user`

`OneToOneField` means each user can be associated with at most one cart, and each cart belongs to exactly one user.

- `settings.AUTH_USER_MODEL`: uses the user model configured for the project instead of importing a concrete user model directly.
- `on_delete=models.CASCADE`: deleting the user also deletes that user's cart.
- `related_name="cart"`: an object of the user model can access its cart using `user.cart`.

Example:

```python
cart = user.cart
```

The reverse `OneToOneField` lookup may raise `Cart.DoesNotExist` if the user does not yet have a cart.

### `created_at`

`DateTimeField(auto_now_add=True)` stores the date and time when the cart row is first created.

- Django sets it automatically.
- It should not normally be changed manually.

### `updated_at`

`DateTimeField(auto_now=True)` stores the date and time when the cart row is saved.

- Django updates it whenever `save()` is called on the `Cart` row.
- Saving a related `CartItem` does not automatically save and update the parent `Cart` row.

### `__str__`

```python
def __str__(self):
   return f"Cart of {self.user}"
```

This method controls the human-readable name displayed for a `Cart` in Django admin, shell output, and other places.

For example, if a user's string representation is `alex`, the result could be:

```text
Cart of alex
```

## 4. The `CartItem` model

```python
class CartItem(models.Model):
   cart = models.ForeignKey(
      Cart,
      on_delete=models.CASCADE,
      related_name="items"
   )

   product = models.ForeignKey(
      Product,
      on_delete=models.CASCADE
   )

   quantity = models.PositiveIntegerField(default=1)
```

### `cart`

`ForeignKey(Cart, ...)` means one cart can contain many cart items.

- `on_delete=models.CASCADE`: deleting a cart deletes all of its `CartItem` rows.
- `related_name="items"`: cart items are accessible from a cart using `cart.items`.

Example:

```python
cart_items = cart.items.all()
```

Each `CartItem` belongs to exactly one cart.

### `product`

`ForeignKey(Product, ...)` means:

- A cart item refers to exactly one product.
- The same product can appear in cart items for many carts.
- `on_delete=models.CASCADE`: deleting a product deletes cart items that refer to it.

There is no `related_name`, so Django's default reverse name would be `cartitem_set`, although code can also access the forward relation directly through `cart_item.product`.

### `quantity`

`PositiveIntegerField(default=1)` stores how many units of the product are in this cart item.

- `PositiveInteger` is intended to prevent negative database values.
- `default=1` means quantity is 1 when one is not supplied.
- Zero may or may not be valid depending on database/backend behavior and application validation; cart code can also enforce removal or a minimum quantity explicitly.

The model does not provide a stock check or calculate totals.

## 5. The unique product constraint

```python
   class Meta:
      constraints = [
         models.UniqueConstraint(
            fields=["cart", "product"],
            name="unique_product_per_cart"
         )
      ]
```

`UniqueConstraint(fields=["cart", "product"], ...)` prevents two rows for the same product in the same cart.

For a single cart, valid rows can be:

| Cart | Product | Quantity |
|---|---|---|
| 1 | 10 | 2 |
| 1 | 11 | 1 |

This is invalid:

| Cart | Product | Quantity |
|---|---|---|
| 1 | 10 | 2 |
| 1 | 10 | 1 |

The application should add a product by creating one `CartItem`, and adding the same product again should update its quantity.

The constraint is database-level enforcement, so application code alone cannot produce duplicate rows even if it forgets to check.

## 6. `CartItem.__str__`

```python
def __str__(self):
   return f"{self.product.name} x {self.quantity}"
```

This returns a readable display, such as:

```text
Laptop x 2
```

This example assumes `Product.name` contains “Laptop”.

## 7. Database structure

Conceptually, the current model code expects tables similar to these:

### `cart_cart`

| Column | Django field | Meaning |
|---|---|---|
| `id` | implicit primary key | Unique cart identifier |
| `user_id` | `OneToOneField` | Identifies the owning user; unique |
| `created_at` | `DateTimeField(auto_now_add=True)` | Cart creation time |
| `updated_at` | `DateTimeField(auto_now=True)` | Cart last-save time |

### `cart_cartitem`

| Column | Django field | Meaning |
|---|---|---|
| `id` | implicit primary key | Unique cart-item identifier |
| `cart_id` | `ForeignKey(Cart)` | Cart containing this item |
| `product_id` | `ForeignKey(Product)` | Product represented by this item |
| `quantity` | `PositiveIntegerField` | Number of units |

Because the constraint is named `unique_product_per_cart`, the database should also enforce uniqueness for each `(cart_id, product_id)` pair.

The exact physical names of Django tables and foreign-key columns follow Django conventions:

- Table: `cart_cart`
- Table: `cart_cartitem`
- Foreign-key columns: `cart_id` and `product_id`
- Foreign key to the user: `user_id`

## 8. Example database records

Suppose there is a user with ID 7 and products with IDs 12 and 15.

```text
auth_user (or your configured user table)
id=7, username="alex"

cart_cart
id=3, user_id=7, created_at=..., updated_at=...

cart_cartitem
id=20, cart_id=3, product_id=12, quantity=2
id=21, cart_id=3, product_id=15, quantity=1
```

Meaning: Alex owns cart 3. It contains product 12 twice and product 15 once.

You could reach these records through Django:

```python
alex_cart = alex.cart
alex_items = alex_cart.items.all()

for item in alex_items:
    print(item.product.name, item.quantity)
```

## 9. Typical cart flow

### A. Create or get a user's cart

When a user starts using the cart, application code should obtain their cart or create it:

```python
cart, created = Cart.objects.get_or_create(user=user)
```

`get_or_create()`:

1. Tries to find a cart for the user.
2. Creates one if it does not exist.
3. Returns `(object, created)`; `created` is `True` only for a newly created row.

The `OneToOneField` makes this appropriate.

### B. Add a product

Application code should try to find an existing `(cart, product)` row:

```python
item, created = CartItem.objects.get_or_create(
    cart=cart,
    product=product,
    defaults={"quantity": 1},
)

if not created:
    item.quantity += 1
    item.save()
```

1. A matching `CartItem` means the product is already in the cart.
2. Quantity is increased instead of creating a duplicate row.
3. If no matching row exists, quantity 1 is used.

If two requests run at the same time, additional concurrency handling may be needed. The unique constraint is still the final database protection.

### C. Change quantity

Set a new quantity and save:

```python
item.quantity = 3
item.save()
```

Business rules may need to:

- prevent quantities below 1;
- remove the item instead of setting it to zero;
- stop quantities above available stock.

Those rules are not automatically supplied by `PositiveIntegerField`; they belong in application, serializer/form, or service code.

### D. Remove an item

```python
item.delete()
```

This deletes only the `CartItem` row. It does not delete the cart or product.

### E. Delete a cart

```python
cart.delete()
```

This deletes the cart and all `CartItem` rows associated with it because of `CartItem.cart.on_delete=CASCADE`.

### F. Delete a user

Deleting the configured user deletes the user's cart because `Cart.user.on_delete=CASCADE`. Deleting that cart in turn deletes its cart items.

## 10. Cascade behavior

| Deleted object | What happens |
|---|---|
| User | Cart is deleted; then cart items are deleted through the cart relationship |
| Cart | All cart items in that cart are deleted |
| Product | Cart items referencing that product are deleted |

The order for user deletion can therefore be:

```text
User deleted
  -> Cart deleted
  -> CartItem rows deleted
```

Deleting a product affects every cart that contains it.

## 11. Relationship and reverse-name summary

| Object and name | Access |
|---|---|
| User to cart | `user.cart` because `related_name="cart"` |
| Cart to items | `cart.items.all()` because `related_name="items"` |
| Cart item to cart | `cart_item.cart` forward foreign key |
| Cart item to product | `cart_item.product` forward foreign key |

Example:

```python
cart = user.cart
for item in cart.items.select_related("product"):
    print(item.product.name)
```

`select_related("product")` is an optimization that asks Django to retrieve the referenced product in the same database query.

## 12. Important migration/status note

The Python model file is the source you edit, but Django's **migration state** determines what will actually be applied to an existing database.

This cart app currently has migrations `0001_initial.py` and `0002_alter_cart_user.py`.

Based on those files:

- `0001_initial.py` creates `Cart` and `CartItem`, but does not include the `created_at` and `updated_at` fields now present in `Cart`.
- `0001_initial.py` creates `CartItem.quantity` as `IntegerField`, rather than the model's current `PositiveIntegerField(default=1)`.
- `0001_initial.py` does not include the `unique_product_per_cart` constraint or the current `related_name` settings.
- `0002_alter_cart_user.py` changes `Cart.user` to `settings.AUTH_USER_MODEL`, but it does not appear to add all later model changes.

Therefore, the model code and migration history may be out of sync. A Django migration check or `makemigrations --dry-run` should be run before relying on the database.

The project environment confirmed this mismatch: running `makemigrations cart --dry-run`
proposes a new `0003...` migration that would add `created_at` and `updated_at`,
change several fields and IDs, alter relationship fields, change `quantity`, and add
`unique_product_per_cart`.

Typical workflow to inspect and then apply model changes:

```bash
# From the backend directory
python manage.py makemigrations cart --dry-run
python manage.py makemigrations cart
python manage.py migrate
```

Use `python` or the project virtual-environment Python, depending on the environment.

This should create or update migrations for the model fields and constraint. Review those migration files before applying them, especially when an existing database already contains cart data.

## 13. Current project integration status

The cart **models** are defined, but this repository's surrounding integration is not complete from the inspected files:

- `cart/views.py` contains no cart API implementation.
- `cart/serializers.py` defines basic serializers, but the serializers include `id`, `cart`, `product`, and `quantity` fields for items and `id`, `user` fields for carts.
- There is no cart URL include visible in `config/urls.py`.
- The inspected frontend cart page uses a local React array and state rather than the Django cart API.
- Migration history should be reconciled with `models.py`.

This guide describes the model/data design, not a completed end-to-end cart API or frontend integration.

## 14. Short glossary

| Term | Meaning |
|---|---|
| Model | Python class mapped to a database table |
| Primary key | Unique row identifier; Django adds `id` automatically unless configured otherwise |
| Foreign key | A field that refers to a row in another table |
| One-to-one | At most one related object on each side |
| Cascade | Automatically delete dependent rows when a parent is deleted |
| Reverse relation | Access to related rows from the parent object, using `related_name` |
| Constraint | Database rule that Django enforces |
| Migration | Versioned instruction for changing database structure |
