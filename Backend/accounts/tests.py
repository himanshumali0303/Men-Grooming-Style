from django.core.cache import cache
from rest_framework import status
from rest_framework.test import APITestCase

from billing.models import Entitlement, PremiumPack

from .models import User


class AuthApiTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.register_payload = {
            "email": "User@Example.com",
            "password": "A-strong-password-123",
            "displayName": "Style User",
        }

    def register(self, **overrides):
        payload = {**self.register_payload, **overrides}
        return self.client.post("/api/v1/auth/register", payload, format="json")

    def test_register_normalizes_email_and_returns_tokens(self):
        response = self.register()

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["user"]["email"], "user@example.com")
        self.assertEqual(response.data["user"]["displayName"], "Style User")
        self.assertFalse(response.data["user"]["isStaff"])
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertNotIn("password", response.data["user"])
        self.assertTrue(
            User.objects.filter(email="user@example.com").exists()
        )

    def test_register_rejects_duplicate_email_case_insensitively(self):
        self.register()

        response = self.register(email="USER@example.com")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["error"]["code"], "invalid_request")
        self.assertIn("email", response.data["error"]["fields"])

    def test_register_rejects_weak_password(self):
        response = self.register(password="123")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("password", response.data["error"]["fields"])

    def test_login_me_and_refresh_flow(self):
        self.register()
        login = self.client.post(
            "/api/v1/auth/login",
            {
                "email": "USER@example.com",
                "password": self.register_payload["password"],
            },
            format="json",
        )

        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.assertEqual(login.data["user"]["email"], "user@example.com")

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {login.data['access']}"
        )
        me = self.client.get("/api/v1/auth/me")
        self.assertEqual(me.status_code, status.HTTP_200_OK)
        self.assertEqual(me.data["email"], "user@example.com")
        self.assertEqual(me.data["entitlements"], [])

        refreshed = self.client.post(
            "/api/v1/auth/refresh",
            {"refresh": login.data["refresh"]},
            format="json",
        )
        self.assertEqual(refreshed.status_code, status.HTTP_200_OK)
        self.assertIn("access", refreshed.data)
        self.assertIn("refresh", refreshed.data)

    def test_me_returns_card_entitlements_only(self):
        user = User.objects.create_user(
            email="cards@example.com", password="A-strong-password-123"
        )
        pack = PremiumPack.objects.create(
            slug="oval-card-pack",
            name="Oval cards",
            amount_minor=49900,
            currency="INR",
        )
        Entitlement.objects.create(
            user=user,
            pack=pack,
            recommendation_id="hair-oval-crew-cut",
            style_type="hairstyle",
        )
        Entitlement.objects.create(user=user, pack=pack)
        self.client.force_authenticate(user)

        response = self.client.get("/api/v1/auth/me")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["entitlements"]), 1)
        entitlement = response.data["entitlements"][0]
        self.assertEqual(
            entitlement["recommendationId"], "hair-oval-crew-cut"
        )
        self.assertEqual(entitlement["styleType"], "hairstyle")
        self.assertEqual(entitlement["packId"], "oval-card-pack")

    def test_me_reports_staff_flag(self):
        user = User.objects.create_user(
            email="staff@example.com",
            password="A-strong-password-123",
            is_staff=True,
        )
        self.client.force_authenticate(user)

        response = self.client.get("/api/v1/auth/me")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["isStaff"])

    def test_invalid_login_is_generic_and_unauthorized_me_is_normalized(self):
        login = self.client.post(
            "/api/v1/auth/login",
            {"email": "missing@example.com", "password": "wrong-password"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(login.data["error"]["code"], "authentication_required")

        me = self.client.get("/api/v1/auth/me")
        self.assertEqual(me.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(me.data["error"]["code"], "authentication_required")

    def test_logout_blacklists_refresh_token(self):
        registered = self.register()
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {registered.data['access']}"
        )
        refresh = registered.data["refresh"]

        logout = self.client.post(
            "/api/v1/auth/logout", {"refresh": refresh}, format="json"
        )
        self.assertEqual(logout.status_code, status.HTTP_204_NO_CONTENT)

        self.client.credentials()
        retried = self.client.post(
            "/api/v1/auth/refresh", {"refresh": refresh}, format="json"
        )
        self.assertEqual(retried.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_logout_requires_refresh_token(self):
        registered = self.register()
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {registered.data['access']}"
        )

        response = self.client.post("/api/v1/auth/logout", {}, format="json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["error"]["code"], "invalid_request")
