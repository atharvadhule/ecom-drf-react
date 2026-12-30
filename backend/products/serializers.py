
import os

from django.conf import settings
from rest_framework import serializers

from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            "id",
            "name",
            "description",
            "stock",
            "category",
            "price",
            "image",
        )

    def get_image(self, obj):
        if not obj.image:
            return None

        # Production: return the image hosted on Vercel
        image_base_url = getattr(
            settings, "PRODUCT_IMAGE_BASE_URL", ""
        ).rstrip("/")

        if image_base_url:
            filename = os.path.basename(obj.image.name)
            return f"{image_base_url}/product-images/{filename}"

        # Local development: use Django's normal media URL
        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(obj.image.url)

        return obj.image.url
