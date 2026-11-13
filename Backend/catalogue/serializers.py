from django.conf import settings

from .access import compute_access

COMMON_GUIDE_FIELDS = [
    "family",
    "category",
    "description",
    "maintenance",
    "compatibility",
    "cut",
    "blend",
    "upkeep",
    "whyItSuits",
]

HAIRSTYLE_GUIDE_FIELDS = [
    "hairLength",
    "hairTypes",
    "hairDensity",
    "textureCompatibility",
    "recommendedLengths",
    "instructions",
    "stylingTips",
    "products",
    "trimmingFrequency",
    "barberInstructions",
    "faceShapeWhy",
    "faceShapeAdvice",
]

BEARD_GUIDE_FIELDS = [
    "beardLength",
    "beardDensity",
    "beardTypes",
    "recommendedLengths",
    "barberInstructions",
    "careNote",
    "trimmingFrequency",
    "faceShapeWhy",
    "faceShapeAdvice",
    "cheekCoverage",
    "growthNote",
    "products",
    "groomingTips",
]


def media_url(url):
    if not url:
        return None
    if url.startswith("http://") or url.startswith("https://"):
        return url
    base = settings.PUBLIC_MEDIA_BASE_URL
    if base:
        return f"{base}{url if url.startswith('/') else '/' + url}"
    return url


def style_face_shapes(style):
    data = style.data or {}
    shapes = data.get("faceShapes")
    if isinstance(shapes, list) and shapes:
        return shapes
    return list(
        dict.fromkeys(
            style.recommendations.values_list("face_shape_id", flat=True)
        )
    )


def choose_recommendation(style, face_shape_code=None):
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
    for shape_code in style_face_shapes(style):
        if shape_code in by_shape:
            return by_shape[shape_code]
    return recommendations[0]


def choose_media(style, recommendation):
    if recommendation is None:
        return None
    media_sets = list(style.media_sets.all())
    for media in media_sets:
        if media.face_shape_id == recommendation.face_shape_id:
            return media
    return media_sets[0] if media_sets else None


def serialize_media(media, locked=False):
    if media is None:
        return {"front": None, "side": None, "back": None} if not locked else {"front": None}
    payload = {
        "front": media_url(media.front_url),
        "side": media_url(media.side_url),
        "back": media_url(media.back_url),
    }
    if locked:
        return {"front": payload["front"]}
    return payload


def serialize_summary(style, recommendation, media, access):
    data = style.data or {}
    locked = access["state"] == "locked"
    media_payload = serialize_media(media, locked=locked)
    image_url = media_payload.get("front") or media_url(style.image_url)
    payload = {
        "slug": style.slug,
        "type": style.style_type,
        "name": style.name,
        "category": style.category,
        "description": style.description,
        "imageUrl": image_url,
        "faceShapes": style_face_shapes(style),
        "maintenance": style.maintenance,
        "media": media_payload,
        "sourceIds": style.source_ids or [],
        "access": access,
    }
    if recommendation is not None:
        payload["recommendationId"] = recommendation.recommendation_id
        payload["faceShape"] = recommendation.face_shape_id
    if style.style_type == style.Type.HAIRSTYLE:
        payload["hairLength"] = style.hair_length
    else:
        payload["beardLength"] = style.beard_length
    return payload


def serialize_detail(style, recommendation, media, access):
    data = style.data or {}
    if recommendation is not None and isinstance(recommendation.data, dict):
        data = {**data, **recommendation.data}

    shape_code = (
        recommendation.face_shape_id
        if recommendation is not None
        else (style_face_shapes(style)[0] if style_face_shapes(style) else None)
    )
    locked = access["state"] == "locked"

    if locked:
        media_payload = serialize_media(media, locked=True)
        payload = {
            "slug": style.slug,
            "type": style.style_type,
            "name": style.name,
            "category": style.category,
            "description": style.description,
            "faceShapes": style_face_shapes(style),
            "faceShape": shape_code,
            "maintenance": style.maintenance,
            "imageUrl": (
                media_payload.get("front") or media_url(style.image_url)
            ),
            "media": media_payload,
            "sourceIds": style.source_ids or [],
            "access": access,
        }
        if recommendation is not None:
            payload["recommendationId"] = recommendation.recommendation_id
            payload["sourceId"] = recommendation.recommendation_id
        return payload

    guide_fields = (
        HAIRSTYLE_GUIDE_FIELDS
        if style.style_type == style.Type.HAIRSTYLE
        else BEARD_GUIDE_FIELDS
    )
    payload = {
        "sourceId": (
            recommendation.recommendation_id
            if recommendation is not None
            else (style.source_ids or [None])[0]
        ),
        "sourceIds": style.source_ids or [],
        "recommendationId": (
            recommendation.recommendation_id if recommendation is not None else None
        ),
        "slug": style.slug,
        "type": style.style_type,
        "name": style.name,
        "category": style.category,
        "description": style.description,
        "imageUrl": (
            serialize_media(media).get("front") or media_url(style.image_url)
        ),
        "faceShapes": style_face_shapes(style),
        "faceShape": shape_code,
        "compatibility": style.compatibility,
        "maintenance": style.maintenance,
        "media": serialize_media(media),
        "access": access,
    }

    if style.style_type == style.Type.HAIRSTYLE:
        payload["hairLength"] = style.hair_length
    else:
        payload["beardLength"] = style.beard_length

    for field in guide_fields:
        if field in data:
            payload[field] = data[field]

    payload["whyItSuits"] = (
        recommendation.why_it_suits
        if recommendation is not None and recommendation.why_it_suits
        else data.get("whyItSuits", "")
    )
    payload["faceShapeWhy"] = data.get("faceShapeWhy") or (
        {shape_code: payload["whyItSuits"]} if shape_code else {}
    )

    if style.style_type == style.Type.BEARD:
        payload["faceShapeAdvice"] = (
            recommendation.face_shape_advice
            if recommendation is not None
            else data.get("faceShapeAdvice", "")
        )
    else:
        payload["faceShapeAdvice"] = data.get("faceShapeAdvice", {})

    payload["cut"] = style.cut or data.get("cut", "")
    payload["blend"] = style.blend or data.get("blend", "")
    payload["upkeep"] = style.upkeep or data.get("upkeep", "")

    return payload


def serialize_recommendation(recommendation, access, media):
    style = recommendation.style
    payload = serialize_summary(style, recommendation, media, access)
    payload["recommendationId"] = recommendation.recommendation_id
    payload["faceShape"] = recommendation.face_shape_id
    if access["state"] != "locked":
        payload["whyItSuits"] = recommendation.why_it_suits
        payload["faceShapeAdvice"] = recommendation.face_shape_advice
    return payload


def build_access(style, user, face_shape_code, owned_ids=None):
    return compute_access(style, user, face_shape_code, owned_ids)
