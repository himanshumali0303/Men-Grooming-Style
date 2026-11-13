import hashlib
import json
import uuid

from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from common.exceptions import Conflict, ServiceUnavailable
from .models import Entitlement, PaymentOrder, PremiumPack
from .serializers import (
    serialize_entitlement,
    serialize_order,
    serialize_pack,
)
from .services import (
    active_entitlement,
    create_order_for_pack,
    process_webhook_event,
    verify_payment,
    verify_webhook_signature,
)


class PremiumPackListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response(
            {
                "results": [
                    serialize_pack(pack)
                    for pack in PremiumPack.objects.filter(active=True)
                ]
            }
        )


class EntitlementListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        entitlements = (
            Entitlement.objects.filter(
                user=request.user, status=Entitlement.Status.ACTIVE
            )
            .select_related("pack", "order")
            .order_by("-granted_at")
        )
        return Response(
            {"results": [serialize_entitlement(item) for item in entitlements]}
        )


def find_pack(pack_id):
    if not pack_id:
        raise ValidationError({"packId": ["This field is required."]})
    pack = PremiumPack.objects.filter(active=True, slug=pack_id).first()
    if pack is not None:
        return pack
    try:
        pack_uuid = uuid.UUID(str(pack_id))
    except (TypeError, ValueError):
        pack_uuid = None
    if pack_uuid is not None:
        pack = PremiumPack.objects.filter(active=True, id=pack_uuid).first()
    if pack is None:
        raise ValidationError({"packId": ["Unknown or inactive pack."]})
    return pack


class CreateOrderView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "payments"

    def post(self, request):
        pack = find_pack(request.data.get("packId"))
        if active_entitlement(request.user, pack):
            raise Conflict("You already own this pack.")

        idempotency_key = request.headers.get("Idempotency-Key", "").strip()
        order, created = create_order_for_pack(
            request.user, pack, idempotency_key=idempotency_key
        )
        return Response(
            {
                "orderId": str(order.id),
                "razorpayOrderId": order.razorpay_order_id,
                "razorpayKeyId": settings.RAZORPAY_KEY_ID,
                "amount": order.amount_minor,
                "currency": order.currency,
                "pack": {
                    "id": pack.slug,
                    "name": pack.name,
                },
            },
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class VerifyPaymentView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "payments"

    def post(self, request):
        required = [
            "razorpayOrderId",
            "razorpayPaymentId",
            "razorpaySignature",
        ]
        missing = [field for field in required if not request.data.get(field)]
        if missing:
            raise ValidationError(
                {field: ["This field is required."] for field in missing}
            )
        order, entitlement = verify_payment(
            request.user,
            request.data["razorpayOrderId"],
            request.data["razorpayPaymentId"],
            request.data["razorpaySignature"],
        )
        return Response(
            {
                "order": serialize_order(order),
                "entitlements": [serialize_entitlement(entitlement)],
            }
        )


class OrderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, order_id):
        order = get_object_or_404(
            PaymentOrder.objects.select_related("pack"),
            id=order_id,
            user=request.user,
        )
        return Response(serialize_order(order))


class RazorpayWebhookView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = []

    def post(self, request):
        if not settings.RAZORPAY_WEBHOOK_SECRET:
            raise ServiceUnavailable("Razorpay webhook is not configured.")

        signature = request.headers.get("X-Razorpay-Signature", "")
        raw_body = request.body
        if not signature or not verify_webhook_signature(raw_body, signature):
            return Response(
                {
                    "error": {
                        "code": "invalid_request",
                        "message": "Invalid webhook signature.",
                    }
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            payload = json.loads(raw_body.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return Response(
                {
                    "error": {
                        "code": "invalid_request",
                        "message": "Invalid webhook payload.",
                    }
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        event_id = (
            request.headers.get("X-Razorpay-Event-Id")
            or payload.get("id")
            or hashlib.sha256(raw_body).hexdigest()
        )
        event_type = payload.get("event", "")
        processed = process_webhook_event(str(event_id), event_type, payload)
        return Response({"status": "processed" if processed else "ignored"})
