from .models import Entitlement, PaymentOrder, PremiumPack


def serialize_pack(pack):
    return {
        "id": pack.slug,
        "slug": pack.slug,
        "name": pack.name,
        "description": pack.description,
        "price": {
            "amount": pack.amount_minor,
            "currency": pack.currency,
            "display": format_price(pack.amount_minor, pack.currency),
        },
        "faceShapes": pack.face_shapes or [],
        "includes": pack.includes or [],
        "active": pack.active,
    }


def format_price(amount_minor, currency):
    if currency.upper() == "INR":
        return f"₹{amount_minor / 100:.2f}"
    return f"{amount_minor / 100:.2f} {currency.upper()}"


def serialize_entitlement(entitlement):
    return {
        "id": str(entitlement.id),
        "packId": entitlement.pack.slug,
        "recommendationId": entitlement.recommendation_id or None,
        "styleType": entitlement.style_type or None,
        "faceShapes": entitlement.pack.face_shapes or [],
        "grantedAt": entitlement.granted_at,
        "source": entitlement.source,
        "orderId": str(entitlement.order_id) if entitlement.order_id else None,
        "status": entitlement.status,
    }


def serialize_order(order):
    return {
        "id": str(order.id),
        "status": order.status,
        "amount": order.amount_minor,
        "currency": order.currency,
        "packId": order.pack.slug,
        "recommendationId": order.recommendation_id or None,
        "styleType": order.style_type or None,
        "createdAt": order.created_at,
        "paidAt": order.paid_at,
    }
