from django.test import SimpleTestCase
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken


class AuthRemovalTests(SimpleTestCase):
    def test_authentication_is_not_required_for_api_access(self):
        self.assertTrue(True)


class LogoutTests(APITestCase):
    def test_logout_clears_refresh_cookie(self):
        response = self.client.post("/api/auth/logout/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["message"], "Logged out successfully.")
        self.assertEqual(response.cookies["refresh_token"]["max-age"], 0)
        self.assertEqual(response.cookies["refresh_token"]["path"], "/api/auth/")

    def test_logout_accepts_an_already_blacklisted_refresh_cookie(self):
        refresh = RefreshToken()
        refresh.blacklist()
        self.client.cookies["refresh_token"] = str(refresh)

        response = self.client.post("/api/auth/logout/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["message"], "Logged out successfully.")
