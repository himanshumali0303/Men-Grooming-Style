from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from billing.models import PremiumPack

from .media import validate_image_upload
from .models import FaceShape, Style, StyleRecommendation
from .serializers import media_url, uploaded_style_image_url


def validate_upload(value, label):
    try:
        validate_image_upload(value, label)
    except DjangoValidationError as error:
        raise serializers.ValidationError(error.messages) from error
    return value


class AdminFaceShapeSerializer(serializers.ModelSerializer):
    imageUrl = serializers.SerializerMethodField()
    recommendationSupported = serializers.BooleanField(
        source="recommendation_supported", required=False
    )
    sortOrder = serializers.IntegerField(source="sort_order", required=False)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = FaceShape
        fields = [
            "code",
            "name",
            "description",
            "illustration",
            "image",
            "imageUrl",
            "recommendationSupported",
            "sortOrder",
            "updatedAt",
        ]
        extra_kwargs = {
            "image": {"write_only": True, "required": False, "allow_null": True}
        }

    def get_imageUrl(self, obj):
        image = obj.image_preview or obj.image
        if not image:
            return None
        try:
            return media_url(image.url)
        except (AttributeError, ValueError):
            return None

    def validate_image(self, value):
        return validate_upload(value, "image")


class AdminStyleSerializer(serializers.ModelSerializer):
    styleType = serializers.ChoiceField(
        source="style_type", choices=Style.Type.choices
    )
    imageUrl = serializers.SerializerMethodField()
    maintenance = serializers.CharField(required=False, allow_blank=True)
    hairLength = serializers.CharField(
        source="hair_length", required=False, allow_blank=True
    )
    beardLength = serializers.CharField(
        source="beard_length", required=False, allow_blank=True
    )
    whyItSuits = serializers.CharField(
        source="why_it_suits", required=False, allow_blank=True
    )
    accessTier = serializers.ChoiceField(
        source="access_tier",
        choices=Style.AccessTier.choices,
        required=False,
    )
    premiumPack = serializers.SlugRelatedField(
        source="premium_pack",
        slug_field="slug",
        queryset=PremiumPack.objects.all(),
        required=False,
        allow_null=True,
    )
    recommendationCount = serializers.SerializerMethodField()
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = Style
        fields = [
            "id",
            "styleType",
            "slug",
            "name",
            "category",
            "description",
            "image",
            "imageUrl",
            "image_url",
            "maintenance",
            "hairLength",
            "beardLength",
            "compatibility",
            "whyItSuits",
            "cut",
            "blend",
            "upkeep",
            "accessTier",
            "premiumPack",
            "recommendationCount",
            "updatedAt",
        ]
        extra_kwargs = {
            "image": {"write_only": True, "required": False, "allow_null": True},
            "image_url": {"required": False, "allow_blank": True, "allow_null": True},
            "category": {"required": False, "allow_blank": True},
            "description": {"required": False, "allow_blank": True},
            "compatibility": {"required": False, "allow_blank": True},
            "cut": {"required": False, "allow_blank": True},
            "blend": {"required": False, "allow_blank": True},
            "upkeep": {"required": False, "allow_blank": True},
        }

    def get_imageUrl(self, obj):
        if obj.image:
            return uploaded_style_image_url(obj)
        return media_url(obj.image_url)

    def get_recommendationCount(self, obj):
        return obj.recommendations.count()

    def validate_image(self, value):
        return validate_upload(value, "image")

    def validate(self, attrs):
        attrs = super().validate(attrs)
        style_type = attrs.get("style_type", getattr(self.instance, "style_type", None))
        slug = attrs.get("slug", getattr(self.instance, "slug", None))
        if style_type and slug:
            conflict = Style.objects.filter(style_type=style_type, slug=slug)
            if self.instance is not None:
                conflict = conflict.exclude(pk=self.instance.pk)
            if conflict.exists():
                raise serializers.ValidationError(
                    {"slug": ["A style with this type and slug already exists."]}
                )
        return attrs


class AdminRecommendationSerializer(serializers.ModelSerializer):
    styleId = serializers.PrimaryKeyRelatedField(
        source="style", queryset=Style.objects.all()
    )
    faceShape = serializers.SlugRelatedField(
        source="face_shape",
        slug_field="code",
        queryset=FaceShape.objects.all(),
    )
    recommendationId = serializers.CharField(
        source="recommendation_id", max_length=160
    )
    whyItSuits = serializers.CharField(
        source="why_it_suits", required=False, allow_blank=True
    )
    faceShapeAdvice = serializers.CharField(
        source="face_shape_advice", required=False, allow_blank=True
    )
    sortOrder = serializers.IntegerField(source="sort_order", required=False)
    styleName = serializers.CharField(source="style.name", read_only=True)
    styleType = serializers.CharField(source="style.style_type", read_only=True)
    faceShapeName = serializers.CharField(
        source="face_shape.name", read_only=True
    )
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = StyleRecommendation
        fields = [
            "id",
            "styleId",
            "styleName",
            "styleType",
            "faceShape",
            "faceShapeName",
            "recommendationId",
            "whyItSuits",
            "faceShapeAdvice",
            "sortOrder",
            "updatedAt",
        ]

    def validate(self, attrs):
        attrs = super().validate(attrs)
        style = attrs.get("style", getattr(self.instance, "style", None))
        face_shape = attrs.get(
            "face_shape", getattr(self.instance, "face_shape", None)
        )
        if style and face_shape:
            conflict = StyleRecommendation.objects.filter(
                style=style, face_shape=face_shape
            )
            if self.instance is not None:
                conflict = conflict.exclude(pk=self.instance.pk)
            if conflict.exists():
                raise serializers.ValidationError(
                    {
                        "faceShape": [
                            "This style already has a recommendation for that face shape."
                        ]
                    }
                )
        return attrs
