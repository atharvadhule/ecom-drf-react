from decimal import Decimal

from django.db import migrations


PRODUCTS = [
    {
        "name": "Mechanical Keyboard",
        "description": "Compact wired mechanical keyboard with tactile keys.",
        "stock": 18,
        "category": "Electronics",
        "price": Decimal("79.99"),
    },
    {
        "name": "Smartwatch",
        "description": "Fitness smartwatch with activity and notification tracking.",
        "stock": 12,
        "category": "Electronics",
        "price": Decimal("129.99"),
    },
    {
        "name": "Desk Lamp",
        "description": "Adjustable LED desk lamp for focused everyday lighting.",
        "stock": 20,
        "category": "Home & Kitchen",
        "price": Decimal("34.99"),
    },
    {
        "name": "Reusable Water Bottle",
        "description": "Insulated stainless-steel bottle that holds 750 ml.",
        "stock": 30,
        "category": "Sports",
        "price": Decimal("24.99"),
    },
    {
        "name": "Canvas Backpack",
        "description": "Durable everyday backpack with a padded laptop compartment.",
        "stock": 15,
        "category": "Accessories",
        "price": Decimal("49.99"),
    },
    {
        "name": "Cotton T-Shirt",
        "description": "Comfortable 100% cotton crew-neck T-shirt.",
        "stock": 40,
        "category": "Clothing",
        "price": Decimal("19.99"),
    },
    {
        "name": "A5 Notebook",
        "description": "Hardcover ruled notebook with 200 pages.",
        "stock": 25,
        "category": "Office",
        "price": Decimal("9.99"),
    },
    {
        "name": "Chocolate Cookies",
        "description": "Crunchy chocolate chip cookies in a resealable pack.",
        "stock": 35,
        "category": "Food",
        "price": Decimal("6.99"),
    },
]


def add_products(apps, schema_editor):
    Product = apps.get_model("products", "Product")
    for product in PRODUCTS:
        Product.objects.get_or_create(
            name=product["name"],
            defaults={
                "description": product["description"],
                "stock": product["stock"],
                "category": product["category"],
                "price": product["price"],
            },
        )


def remove_products(apps, schema_editor):
    Product = apps.get_model("products", "Product")
    Product.objects.filter(name__in=[product["name"] for product in PRODUCTS]).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("products", "0004_alter_product_price_decimal"),
    ]

    operations = [
        migrations.RunPython(add_products, remove_products),
    ]
