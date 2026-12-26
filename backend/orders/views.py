from decimal import Decimal
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status
from rest_framework.exceptions import ValidationError
from django.db import transaction
from django.db.models import F
from cart.models import Cart
from products.models import Product
from .models import Order, OrderItem
from .serializers import CheckoutSerializer, OrderSerializer


class OrderListView(ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).order_by("-created_at")

# this view is used to retrieve the details of a specific order by its primary key (pk). It ensures that only authenticated users can access their own orders. The queryset is filtered to include only orders that belong to the currently authenticated user.

class OrderDetailView(RetrieveAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)


class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        cart, created = Cart.objects.get_or_create(user=request.user)

        if not cart.items.exists():
            return Response(
                {"error": "Your cart is empty."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cart_items = cart.items.select_related("product").all()

        for cart_item in cart_items:
            product = cart_item.product

            if cart_item.quantity > product.stock:
                return Response(
                    {
                        "error": (
                            f"Insufficient stock for {product.name}. "
                            f"Available stock: {product.stock}."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

        subtotal = Decimal("0.00")

        for cart_item in cart_items:
            item_subtotal = Decimal(cart_item.quantity) * cart_item.product.price
            subtotal += item_subtotal

        shipping = serializer.validated_data
        unique_products_count = cart.items.count()

        with transaction.atomic():
            order = Order.objects.create(
                user=request.user,
                subtotal=subtotal,
                total=subtotal,
                shipping_name=shipping["shipping_name"],
                shipping_phone=shipping["shipping_phone"],
                shipping_address=shipping["shipping_address"],
                city=shipping["city"],
                state=shipping["state"],
                postal_code=shipping["postal_code"],
            )

            for cart_item in cart_items:
                product = cart_item.product
                price = product.price
                line_total = Decimal(cart_item.quantity) * price

                OrderItem.objects.create(
                    order=order,
                    product=product,
                    product_name=product.name,
                    quantity=cart_item.quantity,
                    price=price,
                    line_total=line_total,
                )

            for cart_item in cart_items:
                updated = Product.objects.filter(
                    pk=cart_item.product.pk,
                    stock__gte=cart_item.quantity,
                ).update(stock=F("stock") - cart_item.quantity)

                if updated == 0:
                    raise ValidationError(
                        {
                            "error": (
                                f"Stock for {cart_item.product.name} changed and "
                                "is no longer sufficient."
                            )
                        }
                    )

            cart.items.all().delete()

        return Response(
            {
                "message": "Checkout successful.",
                "order": OrderSerializer(order).data,
                "unique_products_count": unique_products_count,
            },
            status=status.HTTP_201_CREATED,
        )
