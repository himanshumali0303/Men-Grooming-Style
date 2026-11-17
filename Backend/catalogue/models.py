from django.db import models

from . import media


class ImageUploadMixin:
    image_validation_fields = ()

    def clean(self):
        super().clean()
        for field_name in self.image_validation_fields:
            media.validate_image_upload(getattr(self, field_name), field_name)


class FaceShape(ImageUploadMixin, models.Model):
    code = models.SlugField(max_length=32, primary_key=True)
    name = models.CharField(max_length=64)
    description = models.TextField(blank=True)
    illustration = models.CharField(max_length=64, blank=True)
    image = models.ImageField(
        upload_to=media.face_shape_upload_to, blank=True, null=True, max_length=500
    )
    image_preview = models.ImageField(
        upload_to=media.face_shape_upload_to, blank=True, null=True, max_length=500
    )
    source_path = models.CharField(max_length=500, blank=True)
    source_hash = models.CharField(max_length=64, blank=True)
    recommendation_supported = models.BooleanField(default=True)
    sort_order = models.PositiveSmallIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    image_validation_fields = ("image", "image_preview")

    class Meta:
        ordering = ["sort_order", "name"]

    def __str__(self):
        return f"{self.name} ({self.code})"


class Style(ImageUploadMixin, models.Model):
    class Type(models.TextChoices):
        HAIRSTYLE = "hairstyle", "Hairstyle"
        BEARD = "beard", "Beard"

    class AccessTier(models.TextChoices):
        FREE = "free", "Free"
        PREMIUM = "premium", "Premium"

    style_type = models.CharField(max_length=16, choices=Type.choices)
    slug = models.SlugField(max_length=160)
    name = models.CharField(max_length=160)
    category = models.CharField(max_length=160, blank=True)
    description = models.TextField(blank=True)
    image_url = models.CharField(max_length=500, blank=True, null=True)
    image = models.ImageField(
        upload_to=media.style_image_upload_to,
        blank=True,
        null=True,
        max_length=500,
    )
    maintenance = models.CharField(max_length=80, blank=True)
    hair_length = models.CharField(max_length=80, blank=True)
    beard_length = models.CharField(max_length=80, blank=True)
    compatibility = models.CharField(max_length=80, blank=True)
    why_it_suits = models.TextField(blank=True)
    cut = models.TextField(blank=True)
    blend = models.TextField(blank=True)
    upkeep = models.TextField(blank=True)
    source_ids = models.JSONField(default=list, blank=True)
    data = models.JSONField(default=dict, blank=True)
    access_tier = models.CharField(
        max_length=16, choices=AccessTier.choices, default=AccessTier.FREE
    )
    premium_pack = models.ForeignKey(
        "billing.PremiumPack",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="styles",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    image_validation_fields = ("image",)

    class Meta:
        ordering = ["name"]
        constraints = [
            models.UniqueConstraint(
                fields=["style_type", "slug"], name="unique_style_type_slug"
            )
        ]
        indexes = [
            models.Index(fields=["style_type", "name"]),
            models.Index(fields=["style_type", "access_tier"]),
        ]

    def __str__(self):
        return f"{self.get_style_type_display()}: {self.name}"

    @property
    def type(self):
        return self.style_type


class StyleRecommendation(models.Model):
    style = models.ForeignKey(
        Style, on_delete=models.CASCADE, related_name="recommendations"
    )
    face_shape = models.ForeignKey(
        FaceShape, on_delete=models.PROTECT, related_name="recommendations"
    )
    recommendation_id = models.CharField(max_length=160, unique=True)
    why_it_suits = models.TextField(blank=True)
    face_shape_advice = models.TextField(blank=True)
    data = models.JSONField(default=dict, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["face_shape__sort_order", "sort_order", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["style", "face_shape"],
                name="unique_style_face_shape_recommendation",
            )
        ]

    def __str__(self):
        return f"{self.style.slug} / {self.face_shape_id}"


class StyleMedia(ImageUploadMixin, models.Model):
    style = models.ForeignKey(
        Style, on_delete=models.CASCADE, related_name="media_sets"
    )
    face_shape = models.ForeignKey(
        FaceShape, on_delete=models.PROTECT, related_name="style_media"
    )
    front_url = models.CharField(max_length=500, blank=True, null=True)
    side_url = models.CharField(max_length=500, blank=True, null=True)
    back_url = models.CharField(max_length=500, blank=True, null=True)
    front_image = models.ImageField(
        upload_to=media.front_original_upload_to,
        storage=media.protected_media_storage,
        blank=True,
        null=True,
        max_length=500,
    )
    side_image = models.ImageField(
        upload_to=media.side_original_upload_to,
        storage=media.protected_media_storage,
        blank=True,
        null=True,
        max_length=500,
    )
    back_image = models.ImageField(
        upload_to=media.back_original_upload_to,
        storage=media.protected_media_storage,
        blank=True,
        null=True,
        max_length=500,
    )
    front_optimized = models.ImageField(
        upload_to=media.front_optimized_upload_to,
        storage=media.protected_media_storage,
        blank=True,
        null=True,
        max_length=500,
    )
    side_optimized = models.ImageField(
        upload_to=media.side_optimized_upload_to,
        storage=media.protected_media_storage,
        blank=True,
        null=True,
        max_length=500,
    )
    back_optimized = models.ImageField(
        upload_to=media.back_optimized_upload_to,
        storage=media.protected_media_storage,
        blank=True,
        null=True,
        max_length=500,
    )
    front_preview = models.ImageField(
        upload_to=media.front_preview_upload_to,
        blank=True,
        null=True,
        max_length=500,
    )
    side_preview = models.ImageField(
        upload_to=media.side_preview_upload_to,
        blank=True,
        null=True,
        max_length=500,
    )
    back_preview = models.ImageField(
        upload_to=media.back_preview_upload_to,
        blank=True,
        null=True,
        max_length=500,
    )
    source_paths = models.JSONField(default=dict, blank=True)
    source_hashes = models.JSONField(default=dict, blank=True)
    migrated_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    image_validation_fields = (
        "front_image",
        "side_image",
        "back_image",
        "front_optimized",
        "side_optimized",
        "back_optimized",
        "front_preview",
        "side_preview",
        "back_preview",
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["style", "face_shape"], name="unique_style_shape_media"
            )
        ]

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if media.sync_style_media_derivatives(self):
            super().save(
                update_fields=[
                    "front_optimized",
                    "side_optimized",
                    "back_optimized",
                    "front_preview",
                    "side_preview",
                    "back_preview",
                    "updated_at",
                ]
            )

    def __str__(self):
        return f"{self.style.slug} / {self.face_shape_id} media"


class Celebrity(ImageUploadMixin, models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True)
    face_shape = models.ForeignKey(
        FaceShape, on_delete=models.PROTECT, related_name="celebrities"
    )
    image = models.ImageField(
        upload_to=media.celebrity_upload_to, blank=True, null=True, max_length=500
    )
    image_preview = models.ImageField(
        upload_to=media.celebrity_upload_to, blank=True, null=True, max_length=500
    )
    source_path = models.CharField(max_length=500, blank=True)
    source_hash = models.CharField(max_length=64, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)
    data = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    image_validation_fields = ("image", "image_preview")

    class Meta:
        ordering = ["face_shape__sort_order", "sort_order", "name"]

    def __str__(self):
        return f"{self.name} ({self.face_shape_id})"


class SiteAsset(ImageUploadMixin, models.Model):
    key = models.SlugField(max_length=140, unique=True)
    label = models.CharField(max_length=160, blank=True)
    kind = models.CharField(max_length=40, blank=True)
    image = models.ImageField(
        upload_to=media.site_asset_upload_to, blank=True, null=True, max_length=500
    )
    image_preview = models.ImageField(
        upload_to=media.site_asset_upload_to, blank=True, null=True, max_length=500
    )
    source_path = models.CharField(max_length=500, blank=True)
    source_hash = models.CharField(max_length=64, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)
    data = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    image_validation_fields = ("image", "image_preview")

    class Meta:
        ordering = ["sort_order", "key"]

    def __str__(self):
        return self.key
