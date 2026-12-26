from decimal import Decimal
from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import F
from django.test import TestCase

from cart.models import Cart, CartItem
from products.models import Product

from .models import Order, OrderItem


class CheckoutAtomicRollbackTests(TestCase):
    def test_checkout_database_changes_roll_back_when_exception_is_raised(self):
        user = get_user_model().objects.create_user(
            username="checkout-user",
            password="password",
        )
        product = Product.objects.create(
            name="Test Product",
            description="Test description",
            stock=10,
            category="Test",
            price=Decimal("25.00"),
        )
        cart = Cart.objects.create(user=user)
        cart_item = CartItem.objects.create(
            cart=cart,
            product=product,
            quantity=3,
        )

        with self.assertRaises(RuntimeError):
            with transaction.atomic():
                order = Order.objects.create(
                    user=user,
                    subtotal=Decimal("75.00"),
                    total=Decimal("75.00"),
                    shipping_name="Test User",
                    shipping_phone="1234567890",
                    shipping_address="1 Test Street",
                    city="Test City",
                    state="Test State",
                    postal_code="12345",
                )
                OrderItem.objects.create(
                    order=order,
                    product=product,
                    product_name=product.name,
                    quantity=cart_item.quantity,
                    price=product.price,
                    line_total=Decimal(cart_item.quantity) * product.price,
                )
                Product.objects.filter(pk=product.pk).update(
                    stock=F("stock") - cart_item.quantity
                )
                cart.items.all().delete()
                raise RuntimeError("Deliberate checkout failure")

        self.assertFalse(Order.objects.filter(user=user).exists())
        self.assertFalse(OrderItem.objects.exists())

        product.refresh_from_db()
        self.assertEqual(product.stock, 10)

        self.assertTrue(CartItem.objects.filter(pk=cart_item.pk).exists())
