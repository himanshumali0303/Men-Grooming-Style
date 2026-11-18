from django.db.models import ProtectedError
from rest_framework import generics
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAdminUser

from .admin_serializers import (
    AdminFaceShapeSerializer,
    AdminRecommendationSerializer,
    AdminStyleSerializer,
)
from .models import FaceShape, Style, StyleRecommendation


class AdminCrudMixin:
    permission_classes = [IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    pagination_class = None

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError as error:
            raise ValidationError(
                {
                    "detail": (
                        "This item is still referenced by styles or recommendations. "
                        "Remove those references before deleting it."
                    )
                }
            ) from error


class AdminFaceShapeListCreateView(AdminCrudMixin, generics.ListCreateAPIView):
    serializer_class = AdminFaceShapeSerializer
    queryset = FaceShape.objects.all().order_by("sort_order", "name")


class AdminFaceShapeDetailView(
    AdminCrudMixin, generics.RetrieveUpdateDestroyAPIView
):
    serializer_class = AdminFaceShapeSerializer
    queryset = FaceShape.objects.all()
    lookup_field = "code"


class AdminStyleListCreateView(AdminCrudMixin, generics.ListCreateAPIView):
    serializer_class = AdminStyleSerializer

    def get_queryset(self):
        queryset = Style.objects.select_related("premium_pack").prefetch_related(
            "recommendations"
        )
        style_type = self.request.query_params.get("type")
        if style_type in (Style.Type.HAIRSTYLE, Style.Type.BEARD):
            queryset = queryset.filter(style_type=style_type)
        return queryset.order_by("style_type", "name")


class AdminStyleDetailView(AdminCrudMixin, generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AdminStyleSerializer
    queryset = Style.objects.select_related("premium_pack").prefetch_related(
        "recommendations"
    )


class AdminRecommendationListCreateView(
    AdminCrudMixin, generics.ListCreateAPIView
):
    serializer_class = AdminRecommendationSerializer

    def get_queryset(self):
        queryset = StyleRecommendation.objects.select_related(
            "style", "face_shape"
        )
        style_type = self.request.query_params.get("type")
        if style_type in (Style.Type.HAIRSTYLE, Style.Type.BEARD):
            queryset = queryset.filter(style__style_type=style_type)
        face_shape = self.request.query_params.get("faceShape")
        if face_shape:
            queryset = queryset.filter(face_shape_id=face_shape)
        return queryset.order_by(
            "style__style_type", "style__name", "face_shape__sort_order"
        )


class AdminRecommendationDetailView(
    AdminCrudMixin, generics.RetrieveUpdateDestroyAPIView
):
    serializer_class = AdminRecommendationSerializer
    queryset = StyleRecommendation.objects.select_related("style", "face_shape")
