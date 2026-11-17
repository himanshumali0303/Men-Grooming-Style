import hashlib
import json

from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from catalogue.models import Style, StyleRecommendation
from common.exceptions import Conflict, ServiceUnavailable
from .models import Entitlement, PaymentOrder, PremiumPack
from .serializers import (
    format_price,
    serialize_entitlement,
    serialize_order,
    serialize_pack,
)
from .services import (
    active_card_entitlement,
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
            .exclude(recommendation_id="")
            .select_related("pack", "order")
            .order_by("-granted_at")
        )
        return Response(
            {"results": [serialize_entitlement(item) for item in entitlements]}
        )


def find_card(recommendation_id, style_type):
    if not recommendation_id:
        raise ValidationError({"recommendationId": ["This field is required."]})
    if style_type not in (Style.Type.HAIRSTYLE, Style.Type.BEARD):
        raise ValidationError(
            {"type": ['Must be either "hairstyle" or "beard".']}
        )
    recommendation = (
        StyleRecommendation.objects.select_related(
            "style", "style__premium_pack", "face_shape"
        )
        .filter(
            recommendation_id=recommendation_id,
            style__style_type=style_type,
        )
        .first()
    )
    if recommendation is None:
        raise ValidationError(
            {"recommendationId": ["Unknown recommendation card."]}
        )
    style = recommendation.style
    if style.access_tier != Style.AccessTier.PREMIUM:
        raise ValidationError(
            {"recommendationId": ["This guide is already free."]}
        )
    pack = style.premium_pack
    if pack is None or not pack.active:
        raise ValidationError(
            {"recommendationId": ["This guide is not available for purchase."]}
        )
    return recommendation, style, pack


class CreateOrderView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "payments"

    def post(self, request):
        recommendation_id = str(
            request.data.get("recommendationId") or ""
        ).strip()
        style_type = str(request.data.get("type") or "").strip()
        recommendation, style, pack = find_card(
            recommendation_id, style_type
        )
        if active_card_entitlement(
            request.user, recommendation.recommendation_id, style.style_type
        ):
            raise Conflict("You already own this guide.")
        card = {
            "recommendationId": recommendation.recommendation_id,
            "type": style.style_type,
            "name": style.name,
            "faceShape": recommendation.face_shape_id,
            "packId": pack.slug,
            "price": {
                "amount": pack.amount_minor,
                "currency": pack.currency,
                "display": format_price(pack.amount_minor, pack.currency),
            },
        }

        idempotency_key = request.headers.get("Idempotency-Key", "").strip()
        order, created = create_order_for_pack(
            request.user,
            pack,
            idempotency_key=idempotency_key,
            recommendation_id=recommendation.recommendation_id,
            style_type=style.style_type,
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
                "card": card,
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
