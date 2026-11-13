from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .access import owned_pack_ids
from .models import FaceShape, Style, StyleRecommendation
from .serializers import (
    build_access,
    choose_media,
    choose_recommendation,
    serialize_detail,
    serialize_recommendation,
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
                    {
                        "id": shape.code,
                        "name": shape.name,
                        "description": shape.description,
                        "illustration": shape.illustration,
                        "recommendationSupported": shape.recommendation_supported,
                    }
                    for shape in FaceShape.objects.all()
                ]
            }
        )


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
        pack_ids = owned_pack_ids(request.user)
        results = []
        for style in page:
            recommendation = choose_recommendation(style, shape_code)
            media = choose_media(style, recommendation)
            access = build_access(
                style,
                request.user,
                recommendation.face_shape_id if recommendation else shape_code,
                pack_ids,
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
            owned_pack_ids(request.user),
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
        pack_ids = owned_pack_ids(request.user)
        hairstyles = []
        beards = []
        for recommendation in recommendations:
            style = recommendation.style
            media = choose_media(style, recommendation)
            access = build_access(
                style, request.user, shape.code, pack_ids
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
