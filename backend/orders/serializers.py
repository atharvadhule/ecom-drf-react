from rest_framework import serializers

from .models import Order, OrderItem


class CheckoutSerializer(serializers.Serializer):
    shipping_name = serializers.CharField(max_length=255, trim_whitespace=True)
    shipping_phone = serializers.CharField(max_length=50, trim_whitespace=True)
    shipping_address = serializers.CharField(
        max_length=500,
        trim_whitespace=True,
    )
    city = serializers.CharField(max_length=100, trim_whitespace=True)
    state = serializers.CharField(max_length=100, trim_whitespace=True)
    postal_code = serializers.CharField(max_length=20, trim_whitespace=True)

    def validate_shipping_phone(self, value):
        allowed_characters = set("+()- .0123456789")
        if any(character not in allowed_characters for character in value):
            raise serializers.ValidationError(
                "Phone number may contain only digits, spaces, '+', '-', '.', '(' or ')'."
            )

        digit_count = sum(character.isdigit() for character in value)
        if digit_count < 7 or digit_count > 15:
            raise serializers.ValidationError(
                "Phone number must contain between 7 and 15 digits."
            )

        return value


class OrderItemSerializer(serializers.ModelSerializer):
    product = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = OrderItem
        fields = (
            "id",
            "product",
            "product_name",
            "quantity",
            "price",
            "line_total",
        )
        read_only_fields = fields


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = (
            "id",
            "user",
            "created_at",
            "updated_at",
            "status",
            "subtotal",
            "total",
            "shipping_name",
            "shipping_phone",
            "shipping_address",
            "city",
            "state",
            "postal_code",
            "items",
        )
        read_only_fields = fields
