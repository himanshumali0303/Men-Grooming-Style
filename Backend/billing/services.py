import hashlib
import hmac
import uuid

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import NotFound, ValidationError

from common.exceptions import Conflict, ServiceUnavailable
from .models import Entitlement, PaymentOrder, WebhookEvent
from .razorpay import get_client


def _payment_signature(order_id, payment_id):
    secret = settings.RAZORPAY_KEY_SECRET
    if not secret:
        return ""
    message = f"{order_id}|{payment_id}".encode("utf-8")
    return hmac.new(secret.encode("utf-8"), message, hashlib.sha256).hexdigest()


def verify_payment_signature(order_id, payment_id, signature):
    expected = _payment_signature(order_id, payment_id)
    if not expected or not signature:
        return False
    return hmac.compare_digest(expected, signature)


def verify_webhook_signature(raw_body, signature):
    secret = settings.RAZORPAY_WEBHOOK_SECRET
    if not secret or not signature:
        return False
    expected = hmac.new(
        secret.encode("utf-8"), raw_body, hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


def active_entitlement(user, pack, recommendation_id="", style_type=""):
    return Entitlement.objects.filter(
        user=user,
        pack=pack,
        recommendation_id=recommendation_id,
        style_type=style_type,
        status=Entitlement.Status.ACTIVE,
    ).first()


def active_card_entitlement(user, recommendation_id, style_type):
    if not recommendation_id or not style_type:
        return None
    return Entitlement.objects.filter(
        user=user,
        recommendation_id=recommendation_id,
        style_type=style_type,
        status=Entitlement.Status.ACTIVE,
    ).first()


def grant_entitlement(
    user, pack, order=None, recommendation_id="", style_type=""
):
    with transaction.atomic():
        entitlement, _ = Entitlement.objects.select_for_update().get_or_create(
            user=user,
            pack=pack,
            recommendation_id=recommendation_id,
            style_type=style_type,
            defaults={
                "status": Entitlement.Status.ACTIVE,
                "source": Entitlement.Source.RAZORPAY,
                "order": order,
                "granted_at": timezone.now(),
            },
        )
        changed = False
        if entitlement.status != Entitlement.Status.ACTIVE:
            entitlement.status = Entitlement.Status.ACTIVE
            entitlement.granted_at = timezone.now()
            changed = True
        if order is not None and entitlement.order_id != order.id:
            entitlement.order = order
            changed = True
        if changed:
            entitlement.save(update_fields=["status", "granted_at", "order", "updated_at"])
        return entitlement


def create_order_for_pack(
    user,
    pack,
    idempotency_key="",
    recommendation_id="",
    style_type="",
):
    recommendation_id = (recommendation_id or "")[:160]
    style_type = (style_type or "")[:16]
    if active_entitlement(user, pack, recommendation_id, style_type):
        raise Conflict("You already own this guide.")

    existing = None
    if idempotency_key:
        existing = PaymentOrder.objects.filter(
            user=user, idempotency_key=idempotency_key
        ).first()
    if existing is not None:
        if (
            existing.pack_id != pack.id
            or existing.recommendation_id != recommendation_id
            or existing.style_type != style_type
        ):
            raise Conflict("This idempotency key belongs to another purchase.")
        if existing.status == PaymentOrder.Status.FAILED:
            raise Conflict("This order attempt failed. Please try again.")
        return existing, False

    client = get_client()

    order = PaymentOrder.objects.create(
        user=user,
        pack=pack,
        recommendation_id=recommendation_id,
        style_type=style_type,
        amount_minor=pack.amount_minor,
        currency=pack.currency.upper(),
        razorpay_order_id=f"pending_{uuid.uuid4().hex}",
        idempotency_key=idempotency_key[:160],
    )
    notes = {
        "pack": pack.slug,
        "user": str(user.id),
    }
    if recommendation_id:
        notes["recommendation"] = recommendation_id
        notes["styleType"] = style_type
    try:
        razorpay_order = client.order.create(
            {
                "amount": order.amount_minor,
                "currency": order.currency,
                "receipt": str(order.id),
                "notes": notes,
            }
        )
    except ServiceUnavailable:
        order.status = PaymentOrder.Status.FAILED
        order.save(update_fields=["status", "updated_at"])
        raise
    except Exception:
        order.status = PaymentOrder.Status.FAILED
        order.save(update_fields=["status", "updated_at"])
        raise ServiceUnavailable("Unable to create the payment order.")

    razorpay_order_id = razorpay_order.get("id") if isinstance(razorpay_order, dict) else None
    if not razorpay_order_id:
        order.status = PaymentOrder.Status.FAILED
        order.save(update_fields=["status", "updated_at"])
        raise ServiceUnavailable("Unable to create the payment order.")

    order.razorpay_order_id = razorpay_order_id
    order.save(update_fields=["razorpay_order_id", "updated_at"])
    return order, True


def mark_order_paid(order, payment_id="", metadata=None):
    with transaction.atomic():
        order = PaymentOrder.objects.select_for_update().get(pk=order.pk)
        if order.status != PaymentOrder.Status.PAID:
            order.status = PaymentOrder.Status.PAID
            order.paid_at = timezone.now()
            if payment_id:
                order.razorpay_payment_id = payment_id
            if metadata:
                order.metadata = {**(order.metadata or {}), **metadata}
            order.save(
                update_fields=[
                    "status",
                    "paid_at",
                    "razorpay_payment_id",
                    "metadata",
                    "updated_at",
                ]
            )
        entitlement = grant_entitlement(
            order.user,
            order.pack,
            order=order,
            recommendation_id=order.recommendation_id,
            style_type=order.style_type,
        )
    return order, entitlement


def verify_payment(user, razorpay_order_id, razorpay_payment_id, signature):
    order = PaymentOrder.objects.filter(
        user=user, razorpay_order_id=razorpay_order_id
    ).select_related("pack", "user").first()
    if order is None:
        raise NotFound("Payment order not found.")
    if not verify_payment_signature(
        razorpay_order_id, razorpay_payment_id, signature
    ):
        raise ValidationError({"razorpaySignature": ["Invalid payment signature."]})

    try:
        payment = get_client().payment.fetch(razorpay_payment_id)
    except ServiceUnavailable:
        raise
    except Exception:
        raise ValidationError({"razorpayPaymentId": ["Payment could not be verified."]})

    if payment.get("order_id") != order.razorpay_order_id:
        raise ValidationError({"razorpayPaymentId": ["Payment does not belong to this order."]})
    if payment.get("status") != "captured":
        raise Conflict("The payment has not been captured.")
    if int(payment.get("amount", -1)) != order.amount_minor:
        raise ValidationError({"amount": ["Payment amount does not match the order."]})
    if str(payment.get("currency", "")).upper() != order.currency.upper():
        raise ValidationError({"currency": ["Payment currency does not match the order."]})

    return mark_order_paid(
        order,
        payment_id=razorpay_payment_id,
        metadata={"verifiedPaymentStatus": payment.get("status")},
    )


def _entity(payload, key, subkey="entity"):
    return (payload.get("payload", {}).get(key, {}) or {}).get(subkey, {}) or {}


def _record_event(event_id, event_type, payload):
    event, created = WebhookEvent.objects.get_or_create(
        event_id=event_id,
        defaults={"event_type": event_type, "payload": payload},
    )
    return event, created


def process_webhook_event(event_id, event_type, payload):
    event, _ = _record_event(event_id, event_type, payload)
    if event.processed_at is not None:
        return False

    try:
        if event_type == "payment.captured":
            payment = _entity(payload, "payment")
            order = PaymentOrder.objects.filter(
                razorpay_order_id=payment.get("order_id")
            ).select_related("pack", "user").first()
            if order is not None:
                if int(payment.get("amount", -1)) != order.amount_minor:
                    raise ValidationError("Webhook amount mismatch.")
                if str(payment.get("currency", "")).upper() != order.currency.upper():
                    raise ValidationError("Webhook currency mismatch.")
                mark_order_paid(
                    order,
                    payment_id=payment.get("id", ""),
                    metadata={"webhook": True, "paymentStatus": payment.get("status")},
                )
        elif event_type == "order.paid":
            rz_order = _entity(payload, "order")
            payment = _entity(payload, "payment")
            order = PaymentOrder.objects.filter(
                razorpay_order_id=rz_order.get("id")
            ).select_related("pack", "user").first()
            if order is not None:
                if rz_order.get("amount") is not None and int(
                    rz_order["amount"]
                ) != order.amount_minor:
                    raise ValidationError("Webhook amount mismatch.")
                if rz_order.get("currency") and str(
                    rz_order["currency"]
                ).upper() != order.currency.upper():
                    raise ValidationError("Webhook currency mismatch.")
                mark_order_paid(
                    order,
                    payment_id=payment.get("id", ""),
                    metadata={"webhook": True, "orderStatus": rz_order.get("status")},
                )
        elif event_type == "payment.failed":
            payment = _entity(payload, "payment")
            PaymentOrder.objects.filter(
                razorpay_order_id=payment.get("order_id"),
                status=PaymentOrder.Status.PENDING,
            ).update(status=PaymentOrder.Status.FAILED, updated_at=timezone.now())
        event.processed_at = timezone.now()
        event.error = ""
        event.payload = payload
        event.save(update_fields=["processed_at", "error", "payload"])
        return True
    except Exception as exc:
        event.error = str(exc)[:2000]
        event.payload = payload
        event.save(update_fields=["error", "payload"])
        raise
