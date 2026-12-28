from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.conf import settings
from .serializers import RegisterSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from django.views.decorators.csrf import csrf_protect
from django.utils.decorators import method_decorator

def set_refresh_cookie(response, token):
    response.set_cookie(
        key="refresh_token",
        value=token,
        httponly=True,
        secure=not settings.DEBUG,
        samesite="Lax" if settings.DEBUG else "None",
        max_age=86400,
        path="/api/auth/",
    )
@method_decorator(csrf_protect, name="dispatch")
class CustomLoginView(TokenObtainPairView):

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs) 
        #perfrom the original login logic and get the response

        if response.status_code == 200:
            refresh_token = response.data["refresh"]
            response.data['username'] = request.data.get('username')  

            set_refresh_cookie(response, refresh_token)

            response.data.pop("refresh")
        return response


@method_decorator(csrf_protect, name="dispatch")
class CustomRefreshView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")
        if not refresh_token:
            return Response(
                {"error": "Refresh token not found."},
                status=401
            )

        serializer = TokenRefreshSerializer(
            data={"refresh": refresh_token}
        )

        if serializer.is_valid():
            response = Response({
                "access": serializer.validated_data["access"]
            })

            rotated_refresh = serializer.validated_data.get("refresh")
            if rotated_refresh:
                set_refresh_cookie(response, str(rotated_refresh))

            return response

        return Response(
            {"error": "Invalid or expired refresh token."},
            status=401
        )
class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():
            user = serializer.save()
            return Response(
                {
                    "message": "Registration successful.",
                    "user": {
                        "id": user.id,
                        "username": user.username,
                        "email": user.email,
                    },
                },
                status=201,
            )

        return Response(serializer.errors, status=400)


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        return Response({
            "id": user.id,
            "username": user.username,
            "email": user.email,
        })

@method_decorator(csrf_protect, name="dispatch")
class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")

        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except TokenError:
                pass

        response = Response(
            {"message": "Logged out successfully."}
        )

        response.delete_cookie(
            "refresh_token",
            path="/api/auth/",
            samesite="Lax" if settings.DEBUG else "None",
        )

        return response
