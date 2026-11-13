import hashlib
import hmac
import json
from unittest.mock import patch

from django.core.cache import cache
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from billing.models import (
    Entitlement,
    PaymentOrder,
    PremiumPack,
    WebhookEvent,
)


@override_settings(
    RAZORPAY_KEY_ID="rzp_test_key",
    RAZORPAY_KEY_SECRET="test_secret",
    RAZORPAY_WEBHOOK_SECRET="webhook_secret",
)
class BillingApiTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.user = User.objects.create_user(
            email="buyer@example.com", password="A-strong-password-123"
        )
        self.pack = PremiumPack.objects.create(
            slug="oval-complete",
            name="Oval Complete",
            description="Unlock oval face guidance.",
            amount_minor=49900,
            currency="INR",
            face_shapes=["oval"],
            includes=["premium-guides"],
            active=True,
        )
        self.inactive_pack = PremiumPack.objects.create(
            slug="inactive-pack",
            name="Inactive Pack",
            amount_minor=100,
            currency="INR",
            active=False,
        )
        self.client.force_authenticate(user=self.user)

    def create_pending_order(self, razorpay_order_id="order_test"):
        return PaymentOrder.objects.create(
            user=self.user,
            pack=self.pack,
            amount_minor=self.pack.amount_minor,
            currency=self.pack.currency,
            razorpay_order_id=razorpay_order_id,
        )

    def payment_signature(self, order_id, payment_id):
        message = f"{order_id}|{payment_id}".encode("utf-8")
        return hmac.new(
            b"test_secret", message, hashlib.sha256
        ).hexdigest()

    def post_webhook(self, payload, event_id="evt_test", signature=None):
        body = json.dumps(payload, separators=(",", ":")).encode("utf-8")
        if signature is None:
            signature = hmac.new(
                b"webhook_secret", body, hashlib.sha256
            ).hexdigest()
        return self.client.post(
            "/api/v1/payments/razorpay/webhook",
            data=body,
            content_type="application/json",
            HTTP_X_RAZORPAY_SIGNATURE=signature,
            HTTP_X_RAZORPAY_EVENT_ID=event_id,
        )

    def test_premium_packs_are_public_and_hide_secrets(self):
        self.client.force_authenticate(user=None)

        response = self.client.get("/api/v1/premium/packs")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)
        pack = response.data["results"][0]
        self.assertEqual(pack["id"], "oval-complete")
        self.assertEqual(pack["price"]["amount"], 49900)
        self.assertNotIn("razorpay_key_secret", pack)
        self.assertNotIn("test_secret", str(response.data))

    @patch("billing.services.get_client")
    def test_create_order_uses_server_price_and_is_idempotent(self, get_client):
        get_client.return_value.order.create.return_value = {"id": "order_abc"}

        first = self.client.post(
            "/api/v1/payments/razorpay/orders",
            {"packId": "oval-complete", "amount": 1, "currency": "USD"},
            format="json",
            HTTP_IDEMPOTENCY_KEY="checkout-1",
        )
        second = self.client.post(
            "/api/v1/payments/razorpay/orders",
            {"packId": "oval-complete"},
            format="json",
            HTTP_IDEMPOTENCY_KEY="checkout-1",
        )

        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        self.assertEqual(first.data["amount"], 49900)
        self.assertEqual(first.data["currency"], "INR")
        self.assertEqual(first.data["razorpayOrderId"], "order_abc")
        self.assertEqual(second.status_code, status.HTTP_200_OK)
        self.assertEqual(second.data["orderId"], first.data["orderId"])
        self.assertEqual(get_client.return_value.order.create.call_count, 1)
        self.assertEqual(PaymentOrder.objects.count(), 1)

    @override_settings(RAZORPAY_KEY_ID="", RAZORPAY_KEY_SECRET="")
    def test_create_order_fails_cleanly_without_configuration(self):
        response = self.client.post(
            "/api/v1/payments/razorpay/orders",
            {"packId": "oval-complete"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data["error"]["code"], "service_unavailable")
        self.assertEqual(PaymentOrder.objects.count(), 0)

    @patch("billing.services.get_client")
    def test_create_order_rejects_already_owned_pack(self, get_client):
        Entitlement.objects.create(user=self.user, pack=self.pack)

        response = self.client.post(
            "/api/v1/payments/razorpay/orders",
            {"packId": "oval-complete"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(response.data["error"]["code"], "conflict")
        self.assertEqual(PaymentOrder.objects.count(), 0)
        get_client.assert_not_called()

    def test_create_order_rejects_inactive_pack(self):
        response = self.client.post(
            "/api/v1/payments/razorpay/orders",
            {"packId": "inactive-pack"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("packId", response.data["error"]["fields"])

    @patch("billing.services.get_client")
    def test_verify_payment_grants_entitlement_once(self, get_client):
        order = self.create_pending_order()
        get_client.return_value.payment.fetch.return_value = {
            "id": "pay_123",
            "order_id": "order_test",
            "amount": 49900,
            "currency": "INR",
            "status": "captured",
        }
        payload = {
            "razorpayOrderId": "order_test",
            "razorpayPaymentId": "pay_123",
            "razorpaySignature": self.payment_signature("order_test", "pay_123"),
        }

        first = self.client.post(
            "/api/v1/payments/razorpay/verify", payload, format="json"
        )
        second = self.client.post(
            "/api/v1/payments/razorpay/verify", payload, format="json"
        )

        self.assertEqual(first.status_code, status.HTTP_200_OK)
        self.assertEqual(second.status_code, status.HTTP_200_OK)
        order.refresh_from_db()
        self.assertEqual(order.status, PaymentOrder.Status.PAID)
        self.assertEqual(order.razorpay_payment_id, "pay_123")
        self.assertEqual(Entitlement.objects.filter(user=self.user).count(), 1)
        self.assertEqual(
            first.data["entitlements"][0]["packId"], "oval-complete"
        )

    @patch("billing.services.get_client")
    def test_verify_rejects_bad_signature_and_amount_mismatch(self, get_client):
        self.create_pending_order()
        get_client.return_value.payment.fetch.return_value = {
            "id": "pay_123",
            "order_id": "order_test",
            "amount": 1,
            "currency": "INR",
            "status": "captured",
        }

        bad_signature = self.client.post(
            "/api/v1/payments/razorpay/verify",
            {
                "razorpayOrderId": "order_test",
                "razorpayPaymentId": "pay_123",
                "razorpaySignature": "bad",
            },
            format="json",
        )
        amount_mismatch = self.client.post(
            "/api/v1/payments/razorpay/verify",
            {
                "razorpayOrderId": "order_test",
                "razorpayPaymentId": "pay_123",
                "razorpaySignature": self.payment_signature(
                    "order_test", "pay_123"
                ),
            },
            format="json",
        )

        self.assertEqual(bad_signature.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn(
            "razorpaySignature", bad_signature.data["error"]["fields"]
        )
        self.assertEqual(amount_mismatch.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("amount", amount_mismatch.data["error"]["fields"])
        self.assertEqual(Entitlement.objects.count(), 0)

    @patch("billing.services.get_client")
    def test_verify_rejects_another_users_order(self, get_client):
        self.create_pending_order()
        other = User.objects.create_user(
            email="other@example.com", password="A-strong-password-123"
        )
        self.client.force_authenticate(user=other)

        response = self.client.post(
            "/api/v1/payments/razorpay/verify",
            {
                "razorpayOrderId": "order_test",
                "razorpayPaymentId": "pay_123",
                "razorpaySignature": self.payment_signature(
                    "order_test", "pay_123"
                ),
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data["error"]["code"], "not_found")
        get_client.assert_not_called()

    def test_me_entitlements_returns_only_current_users_active_entitlements(self):
        Entitlement.objects.create(user=self.user, pack=self.pack)
        other = User.objects.create_user(
            email="entitled-other@example.com", password="A-strong-password-123"
        )
        Entitlement.objects.create(user=other, pack=self.pack)

        response = self.client.get("/api/v1/me/entitlements")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(
            response.data["results"][0]["packId"],
            "oval-complete",
        )
        self.assertNotIn(
            str(other.id),
            str(response.data),
        )

    def test_order_detail_returns_own_order(self):
        order = self.create_pending_order()

        response = self.client.get(f"/api/v1/payments/orders/{order.id}")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["id"], str(order.id))
        self.assertEqual(response.data["packId"], "oval-complete")
        self.assertEqual(response.data["status"], "pending")

    def test_order_detail_is_private(self):
        order = self.create_pending_order()
        other = User.objects.create_user(
            email="private@example.com", password="A-strong-password-123"
        )
        self.client.force_authenticate(user=other)

        response = self.client.get(f"/api/v1/payments/orders/{order.id}")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_webhook_captured_payment_is_idempotent(self):
        order = self.create_pending_order()
        payload = {
            "event": "payment.captured",
            "payload": {
                "payment": {
                    "entity": {
                        "id": "pay_webhook",
                        "order_id": "order_test",
                        "amount": 49900,
                        "currency": "INR",
                        "status": "captured",
                    }
                }
            },
        }

        first = self.post_webhook(payload, event_id="evt_capture")
        second = self.post_webhook(payload, event_id="evt_capture")

        self.assertEqual(first.status_code, status.HTTP_200_OK)
        self.assertEqual(first.data["status"], "processed")
        self.assertEqual(second.status_code, status.HTTP_200_OK)
        self.assertEqual(second.data["status"], "ignored")
        order.refresh_from_db()
        self.assertEqual(order.status, PaymentOrder.Status.PAID)
        self.assertEqual(Entitlement.objects.filter(user=self.user).count(), 1)
        self.assertEqual(WebhookEvent.objects.filter(event_id="evt_capture").count(), 1)

    def test_webhook_rejects_invalid_signature(self):
        self.create_pending_order()
        payload = {"event": "payment.captured", "payload": {}}

        response = self.post_webhook(payload, signature="invalid")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["error"]["code"], "invalid_request")
        self.assertEqual(WebhookEvent.objects.count(), 0)

    @override_settings(RAZORPAY_WEBHOOK_SECRET="")
    def test_webhook_rejects_missing_configuration(self):
        payload = {"event": "payment.captured", "payload": {}}

        response = self.post_webhook(payload)

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data["error"]["code"], "service_unavailable")

    def test_webhook_failed_payment_marks_order_failed(self):
        order = self.create_pending_order()
        payload = {
            "event": "payment.failed",
            "payload": {
                "payment": {
                    "entity": {
                        "id": "pay_failed",
                        "order_id": "order_test",
                        "amount": 49900,
                        "currency": "INR",
                        "status": "failed",
                    }
                }
            },
        }

        response = self.post_webhook(payload, event_id="evt_failed")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        order.refresh_from_db()
        self.assertEqual(order.status, PaymentOrder.Status.FAILED)
        self.assertEqual(Entitlement.objects.count(), 0)

    def test_webhook_amount_mismatch_does_not_grant_access(self):
        order = self.create_pending_order()
        payload = {
            "event": "payment.captured",
            "payload": {
                "payment": {
                    "entity": {
                        "id": "pay_bad",
                        "order_id": "order_test",
                        "amount": 1,
                        "currency": "INR",
                        "status": "captured",
                    }
                }
            },
        }

        response = self.post_webhook(payload, event_id="evt_bad_amount")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        order.refresh_from_db()
        self.assertEqual(order.status, PaymentOrder.Status.PENDING)
        self.assertEqual(Entitlement.objects.count(), 0)
        event = WebhookEvent.objects.get(event_id="evt_bad_amount")
        self.assertIsNone(event.processed_at)
        self.assertIn("amount", event.error.lower())
