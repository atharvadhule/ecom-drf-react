from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status

from .models import Order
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

        return Response(
            {
                "message": "Checkout information is valid.",
                "shipping": serializer.validated_data,
            },
            status=status.HTTP_200_OK,
        )
