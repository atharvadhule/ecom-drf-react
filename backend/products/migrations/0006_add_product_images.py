from django.db import migrations


PRODUCT_IMAGES = {
    "Mechanical Keyboard": "products/mechanical-keyboard.jpg",
    "Smartwatch": "products/smartwatch.jpg",
    "Desk Lamp": "products/desk-lamp.jpg",
    "Reusable Water Bottle": "products/water-bottle.jpg",
    "Canvas Backpack": "products/canvas-backpack.jpg",
    "Cotton T-Shirt": "products/cotton-tshirt.jpg",
    "A5 Notebook": "products/a5-notebook.jpg",
    "Chocolate Cookies": "products/chocolate-cookies.jpg",
}


def assign_images(apps, schema_editor):
    Product = apps.get_model("products", "Product")
    for name, image in PRODUCT_IMAGES.items():
        Product.objects.filter(name=name).update(image=image)


def remove_images(apps, schema_editor):
    Product = apps.get_model("products", "Product")
    Product.objects.filter(name__in=PRODUCT_IMAGES).update(image=None)


class Migration(migrations.Migration):
    dependencies = [
        ("products", "0005_add_more_products"),
    ]

    operations = [
        migrations.RunPython(assign_images, remove_images),
    ]
