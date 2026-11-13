from django.db import models


class FaceShape(models.Model):
    code = models.SlugField(max_length=32, primary_key=True)
    name = models.CharField(max_length=64)
    description = models.TextField(blank=True)
    illustration = models.CharField(max_length=64, blank=True)
    recommendation_supported = models.BooleanField(default=True)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "name"]

    def __str__(self):
        return f"{self.name} ({self.code})"


class Style(models.Model):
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


class StyleMedia(models.Model):
    style = models.ForeignKey(
        Style, on_delete=models.CASCADE, related_name="media_sets"
    )
    face_shape = models.ForeignKey(
        FaceShape, on_delete=models.PROTECT, related_name="style_media"
    )
    front_url = models.CharField(max_length=500, blank=True, null=True)
    side_url = models.CharField(max_length=500, blank=True, null=True)
    back_url = models.CharField(max_length=500, blank=True, null=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["style", "face_shape"], name="unique_style_shape_media"
            )
        ]

    def __str__(self):
        return f"{self.style.slug} / {self.face_shape_id} media"
