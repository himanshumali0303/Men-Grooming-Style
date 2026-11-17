from billing.models import Entitlement
from billing.serializers import format_price
from catalogue.models import Style


def owned_card_keys(user):
    if user is None or not user.is_authenticated:
        return set()
    if user.is_staff:
        return None
    return set(
        Entitlement.objects.filter(
            user=user, status=Entitlement.Status.ACTIVE
        )
        .exclude(recommendation_id="")
        .values_list("recommendation_id", "style_type")
    )


def _recommendation_for(style, face_shape_code=None):
    recommendations = list(style.recommendations.all())
    if not recommendations:
        return None
    if face_shape_code:
        for recommendation in recommendations:
            if recommendation.face_shape_id == face_shape_code:
                return recommendation
        return None
    by_shape = {
        recommendation.face_shape_id: recommendation
        for recommendation in recommendations
    }
    shape_order = (style.data or {}).get("faceShapes") or []
    if isinstance(shape_order, list):
        for shape_code in shape_order:
            if shape_code in by_shape:
                return by_shape[shape_code]
    return recommendations[0]


def _price_payload(pack):
    if pack is None:
        return None
    return {
        "amount": pack.amount_minor,
        "currency": pack.currency,
        "display": format_price(pack.amount_minor, pack.currency),
    }


def compute_access(
    style,
    user,
    face_shape_code=None,
    owned_cards=None,
    recommendation=None,
):
    if recommendation is None:
        recommendation = _recommendation_for(style, face_shape_code)
    card_id = (
        recommendation.recommendation_id if recommendation is not None else None
    )

    if style.access_tier == Style.AccessTier.FREE:
        return {
            "tier": "free",
            "state": "free",
            "packId": None,
            "recommendationId": card_id,
            "styleType": style.style_type,
            "price": None,
            "previewOnly": False,
        }

    pack = style.premium_pack
    if owned_cards is None:
        owned_cards = owned_card_keys(user)
    owned = (
        owned_cards is None
        or (
            card_id is not None
            and (card_id, style.style_type) in owned_cards
        )
    )
    payload = {
        "tier": "premium",
        "state": "owned" if owned else "locked",
        "packId": pack.slug if pack else None,
        "recommendationId": card_id,
        "styleType": style.style_type,
        "name": style.name,
        "price": _price_payload(pack),
        "previewOnly": not owned,
    }
    return payload
