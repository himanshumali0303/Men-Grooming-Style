from django.contrib import admin

from .models import FaceShape, Style, StyleMedia, StyleRecommendation


class StyleRecommendationInline(admin.TabularInline):
    model = StyleRecommendation
    extra = 0
    autocomplete_fields = ["face_shape"]


class StyleMediaInline(admin.TabularInline):
    model = StyleMedia
    extra = 0
    autocomplete_fields = ["face_shape"]


@admin.register(FaceShape)
class FaceShapeAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "recommendation_supported", "sort_order")
    list_editable = ("recommendation_supported", "sort_order")
    search_fields = ("code", "name")


@admin.register(Style)
class StyleAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "style_type",
        "access_tier",
        "maintenance",
        "premium_pack",
        "updated_at",
    )
    list_filter = ("style_type", "access_tier", "premium_pack")
    search_fields = ("name", "slug", "description")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [StyleRecommendationInline, StyleMediaInline]


@admin.register(StyleRecommendation)
class StyleRecommendationAdmin(admin.ModelAdmin):
    list_display = ("recommendation_id", "style", "face_shape", "sort_order")
    list_filter = ("face_shape", "style__style_type")
    search_fields = ("recommendation_id", "style__name")
    autocomplete_fields = ["style", "face_shape"]


@admin.register(StyleMedia)
class StyleMediaAdmin(admin.ModelAdmin):
    list_display = ("style", "face_shape", "front_url", "side_url", "back_url")
    list_filter = ("face_shape",)
    search_fields = ("style__name",)
    autocomplete_fields = ["style", "face_shape"]
