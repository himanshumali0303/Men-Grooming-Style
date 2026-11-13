from billing.models import Entitlement
from catalogue.models import Style


def owned_pack_ids(user):
    if user is None or not user.is_authenticated:
        return set()
    if user.is_staff:
        return None
    return set(
        Entitlement.objects.filter(
            user=user, status=Entitlement.Status.ACTIVE
        ).values_list("pack_id", flat=True)
    )


def pack_covers_face_shape(pack, face_shape_code):
    if pack is None:
        return False
    covered = pack.face_shapes or []
    return not covered or face_shape_code in covered


def compute_access(style, user, face_shape_code=None, owned_ids=None):
    if style.access_tier == Style.AccessTier.FREE:
        return {
            "tier": "free",
            "state": "free",
            "packId": None,
            "previewOnly": False,
        }

    pack = style.premium_pack
    pack_id = style.premium_pack_id

    if user is not None and user.is_authenticated:
        if user.is_staff:
            return {
                "tier": "premium",
                "state": "owned",
                "packId": pack.slug if pack else None,
                "previewOnly": False,
            }
        if owned_ids is None:
            owned_ids = owned_pack_ids(user)
        if pack_id in owned_ids and pack_covers_face_shape(pack, face_shape_code):
            return {
                "tier": "premium",
                "state": "owned",
                "packId": pack.slug if pack else None,
                "previewOnly": False,
            }

    return {
        "tier": "premium",
        "state": "locked",
        "packId": pack.slug if pack else None,
        "previewOnly": True,
    }
