import mimetypes
from pathlib import Path

from django.db.models import Q
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import (
    NotAuthenticated,
    NotFound,
    PermissionDenied,
    ValidationError,
)
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from django.conf import settings

from .access import owned_card_keys
from .face_detection import (
    FaceDetectionUnavailable,
    InvalidFaceImage,
    MultipleFacesDetected,
    detect_face_shape,
)
from .models import Celebrity, FaceShape, SiteAsset, Style, StyleMedia, StyleRecommendation
from .serializers import (
    build_access,
    choose_media,
    choose_recommendation,
    serialize_celebrity,
    serialize_detail,
    serialize_face_shape,
    serialize_recommendation,
    serialize_site_asset,
    serialize_summary,
)


def validate_pagination(request):
    page = request.query_params.get("page")
    page_size = request.query_params.get("pageSize")
    if page is not None:
        try:
            parsed = int(page)
        except (TypeError, ValueError):
            raise ValidationError({"page": ["Must be a positive integer."]})
        if parsed < 1:
            raise ValidationError({"page": ["Must be a positive integer."]})
    if page_size is not None:
        try:
            parsed = int(page_size)
        except (TypeError, ValueError):
            raise ValidationError({"pageSize": ["Must be between 1 and 100."]})
        if parsed < 1 or parsed > 100:
            raise ValidationError({"pageSize": ["Must be between 1 and 100."]})


def get_face_shape(code, require_supported=True):
    if not code:
        return None
    code = str(code).strip().lower()
    shape = FaceShape.objects.filter(code=code).first()
    if shape is None:
        raise ValidationError({"faceShape": ["Unknown face shape."]})
    if require_supported and not shape.recommendation_supported:
        raise ValidationError(
            {"faceShape": ["This face shape does not have recommendations yet."]}
        )
    return shape


class FaceShapeListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response(
            {
                "results": [
                    serialize_face_shape(shape) for shape in FaceShape.objects.all()
                ]
            }
        )


class FaceShapeDetectView(APIView):
    permission_classes = [AllowAny]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        upload = request.FILES.get("image")
        if upload is None:
            raise ValidationError({"image": ["An image file is required."]})
        if upload.size > settings.IMAGE_MAX_UPLOAD_BYTES:
            raise ValidationError(
                {"image": ["Image is larger than the upload limit."]}
            )

        try:
            result = detect_face_shape(upload)
        except InvalidFaceImage as error:
            raise ValidationError({"image": [str(error)]}) from error
        except MultipleFacesDetected as error:
            raise ValidationError({"image": [str(error)]}) from error
        except FaceDetectionUnavailable as error:
            return Response(
                {
                    "error": {
                        "code": "service_unavailable",
                        "message": str(error),
                        "fields": {},
                    }
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        if result is None:
            raise ValidationError(
                {"image": ["No face detected. Use a clear front-facing photo."]}
            )

        return Response(result)


class StyleListView(generics.GenericAPIView):
    permission_classes = [AllowAny]
    style_type = None

    def get_queryset(self):
        return (
            Style.objects.filter(style_type=self.style_type)
            .select_related("premium_pack")
            .prefetch_related("recommendations__face_shape", "media_sets")
        )

    def get(self, request):
        validate_pagination(request)
        shape_code = request.query_params.get("faceShape")
        shape = get_face_shape(shape_code)
        queryset = self.get_queryset()
        if shape is not None:
            queryset = queryset.filter(recommendations__face_shape=shape).distinct()

        query = request.query_params.get("q", "").strip()
        if query:
            queryset = queryset.filter(
                Q(name__icontains=query)
                | Q(description__icontains=query)
                | Q(category__icontains=query)
            )

        maintenance = request.query_params.get("maintenance", "").strip()
        if maintenance:
            queryset = queryset.filter(maintenance__iexact=maintenance)

        length_key = (
            "hairLength"
            if self.style_type == Style.Type.HAIRSTYLE
            else "beardLength"
        )
        length = request.query_params.get(length_key, "").strip()
        if length:
            field = "hair_length" if length_key == "hairLength" else "beard_length"
            queryset = queryset.filter(**{f"{field}__iexact": length})

        queryset = queryset.order_by("name")
        page = self.paginate_queryset(queryset)
        owned_cards = owned_card_keys(request.user)
        results = []
        for style in page:
            recommendation = choose_recommendation(style, shape_code)
            media = choose_media(style, recommendation)
            access = build_access(
                style,
                request.user,
                recommendation.face_shape_id if recommendation else shape_code,
                owned_cards,
                recommendation=recommendation,
            )
            results.append(
                serialize_summary(style, recommendation, media, access)
            )
        return self.get_paginated_response(results)


class HairstyleListView(StyleListView):
    style_type = Style.Type.HAIRSTYLE


class BeardListView(StyleListView):
    style_type = Style.Type.BEARD


class StyleDetailView(APIView):
    permission_classes = [AllowAny]
    style_type = None

    def get(self, request, slug):
        style = get_object_or_404(
            Style.objects.filter(style_type=self.style_type)
            .select_related("premium_pack")
            .prefetch_related("recommendations__face_shape", "media_sets"),
            slug=slug,
        )
        shape = get_face_shape(request.query_params.get("faceShape"))
        recommendation = choose_recommendation(
            style, shape.code if shape is not None else None
        )
        if shape is not None and recommendation is None:
            raise NotFound("No recommendation exists for this face shape.")
        media = choose_media(style, recommendation)
        access = build_access(
            style,
            request.user,
            recommendation.face_shape_id if recommendation else None,
            owned_card_keys(request.user),
            recommendation=recommendation,
        )
        return Response(serialize_detail(style, recommendation, media, access))


class HairstyleDetailView(StyleDetailView):
    style_type = Style.Type.HAIRSTYLE


class BeardDetailView(StyleDetailView):
    style_type = Style.Type.BEARD


class RecommendationListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        shape = get_face_shape(request.query_params.get("faceShape"), True)
        if shape is None:
            raise ValidationError({"faceShape": ["This query parameter is required."]})

        recommendations = (
            StyleRecommendation.objects.filter(face_shape=shape)
            .select_related("style", "style__premium_pack", "face_shape")
            .prefetch_related("style__media_sets")
            .order_by("sort_order", "style__name")
        )
        owned_cards = owned_card_keys(request.user)
        hairstyles = []
        beards = []
        for recommendation in recommendations:
            style = recommendation.style
            media = choose_media(style, recommendation)
            access = build_access(
                style,
                request.user,
                shape.code,
                owned_cards,
                recommendation=recommendation,
            )
            item = serialize_recommendation(recommendation, access, media)
            if style.style_type == Style.Type.HAIRSTYLE:
                hairstyles.append(item)
            else:
                beards.append(item)

        return Response(
            {
                "faceShape": shape.code,
                "hairstyles": hairstyles,
                "beards": beards,
                "counts": {
                    "hairstyles": len(hairstyles),
                    "beards": len(beards),
                },
            }
        )


class CelebrityListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        celebrities = Celebrity.objects.select_related("face_shape").all()
        results = [serialize_celebrity(celebrity) for celebrity in celebrities]
        shapes = []
        for shape in FaceShape.objects.prefetch_related("celebrities"):
            shape_celebrities = [
                serialize_celebrity(celebrity)
                for celebrity in shape.celebrities.all()
            ]
            if not shape_celebrities:
                continue
            shapes.append(
                {
                    "id": shape.code,
                    "name": shape.name,
                    "description": shape.description,
                    "celebrities": shape_celebrities,
                }
            )
        return Response({"results": results, "shapes": shapes})


class SiteAssetListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        assets = [serialize_site_asset(asset) for asset in SiteAsset.objects.all()]
        return Response(
            {
                "results": assets,
                "assets": {asset["key"]: asset for asset in assets},
            }
        )


class ProtectedStyleMediaView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, media_id, view):
        if view not in {"front", "side", "back"}:
            raise NotFound("Unknown media view.")
        media = get_object_or_404(
            StyleMedia.objects.select_related(
                "style", "style__premium_pack", "face_shape"
            ),
            pk=media_id,
        )
        access = build_access(
            media.style,
            request.user,
            media.face_shape_id,
            owned_card_keys(request.user),
        )
        if access["state"] == "locked":
            if not request.user.is_authenticated:
                raise NotAuthenticated(
                    "Sign in and unlock this guide to view its full media."
                )
            raise PermissionDenied(
                "Unlock this guide to view its full media."
            )

        file_field = getattr(media, f"{view}_optimized", None) or getattr(
            media, f"{view}_image", None
        )
        if not file_field:
            raise Http404("Media file not found.")

        try:
            handle = file_field.open("rb")
        except (FileNotFoundError, OSError):
            raise Http404("Media file not found.")

        content_type = mimetypes.guess_type(file_field.name)[0]
        if not content_type:
            content_type = {
                ".webp": "image/webp",
                ".jpg": "image/jpeg",
                ".jpeg": "image/jpeg",
                ".png": "image/png",
                ".gif": "image/gif",
            }.get(Path(file_field.name).suffix.lower(), "application/octet-stream")
        response = FileResponse(handle, content_type=content_type)
        response["Cache-Control"] = (
            "private, max-age=300"
            if media.style.access_tier == Style.AccessTier.PREMIUM
            else "public, max-age=86400"
        )
        return response
