from django.contrib import admin
from django.utils.html import format_html

from .models import (
    Celebrity,
    FaceShape,
    SiteAsset,
    Style,
    StyleMedia,
    StyleRecommendation,
)


class StyleRecommendationInline(admin.TabularInline):
    model = StyleRecommendation
    extra = 0
    autocomplete_fields = ["face_shape"]


class StyleMediaInline(admin.StackedInline):
    model = StyleMedia
    extra = 0
    autocomplete_fields = ["face_shape"]
    classes = ("collapse",)


def image_preview(image, label="Preview"):
    if not image:
        return "—"
    try:
        url = image.url
    except (AttributeError, ValueError):
        return "—"
    return format_html(
        '<a href="{}" target="_blank" rel="noopener">'
        '<img src="{}" alt="{}" style="max-height:90px;max-width:140px;'
        'object-fit:cover;border-radius:6px;border:1px solid #ddd" />'
        "</a>",
        url,
        url,
        label,
    )


@admin.register(FaceShape)
class FaceShapeAdmin(admin.ModelAdmin):
    list_display = (
        "code",
        "name",
        "recommendation_supported",
        "sort_order",
        "image_thumbnail",
    )
    list_editable = ("recommendation_supported", "sort_order")
    search_fields = ("code", "name")
    readonly_fields = ("image_thumbnail", "source_path", "source_hash", "updated_at")

    @admin.display(description="Image")
    def image_thumbnail(self, obj):
        return image_preview(obj.image_preview or obj.image, obj.name)


@admin.register(Style)
class StyleAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "style_type",
        "access_tier",
        "maintenance",
        "premium_pack",
        "media_thumbnail",
        "updated_at",
    )
    list_filter = ("style_type", "access_tier", "premium_pack")
    search_fields = ("name", "slug", "description")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [StyleRecommendationInline, StyleMediaInline]

    @admin.display(description="Media")
    def media_thumbnail(self, obj):
        media = obj.media_sets.first()
        if media is None:
            return "—"
        return image_preview(media.front_preview or media.front_image, obj.name)


@admin.register(StyleRecommendation)
class StyleRecommendationAdmin(admin.ModelAdmin):
    list_display = ("recommendation_id", "style", "face_shape", "sort_order")
    list_filter = ("face_shape", "style__style_type")
    search_fields = ("recommendation_id", "style__name")
    autocomplete_fields = ["style", "face_shape"]


@admin.register(StyleMedia)
class StyleMediaAdmin(admin.ModelAdmin):
    list_display = (
        "style",
        "face_shape",
        "view_count",
        "front_thumbnail",
        "migrated_at",
    )
    list_filter = ("face_shape", "style__style_type", "style__access_tier")
    search_fields = ("style__name", "style__slug")
    autocomplete_fields = ["style", "face_shape"]
    readonly_fields = (
        "front_preview_image",
        "side_preview_image",
        "back_preview_image",
        "source_paths",
        "source_hashes",
        "migrated_at",
        "updated_at",
    )
    fieldsets = (
        (
            None,
            {"fields": ("style", "face_shape")},
        ),
        (
            "Original uploads",
            {"fields": ("front_image", "side_image", "back_image")},
        ),
        (
            "Generated derivatives",
            {
                "fields": (
                    "front_preview_image",
                    "side_preview_image",
                    "back_preview_image",
                ),
                "classes": ("collapse",),
            },
        ),
        (
            "Legacy URLs",
            {
                "fields": ("front_url", "side_url", "back_url"),
                "classes": ("collapse",),
            },
        ),
        (
            "Migration audit",
            {
                "fields": (
                    "source_paths",
                    "source_hashes",
                    "migrated_at",
                    "updated_at",
                ),
                "classes": ("collapse",),
            },
        ),
    )

    @admin.display(description="Views")
    def view_count(self, obj):
        return sum(
            1
            for view in ("front", "side", "back")
            if getattr(obj, f"{view}_image", None)
        )

    @admin.display(description="Front")
    def front_thumbnail(self, obj):
        return image_preview(obj.front_preview or obj.front_image, obj.style.name)

    @admin.display(description="Front preview")
    def front_preview_image(self, obj):
        return image_preview(obj.front_preview, "Front preview")

    @admin.display(description="Side preview")
    def side_preview_image(self, obj):
        return image_preview(obj.side_preview, "Side preview")

    @admin.display(description="Back preview")
    def back_preview_image(self, obj):
        return image_preview(obj.back_preview, "Back preview")


@admin.register(Celebrity)
class CelebrityAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "face_shape",
        "sort_order",
        "image_thumbnail",
        "updated_at",
    )
    list_filter = ("face_shape",)
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}
    autocomplete_fields = ["face_shape"]
    readonly_fields = ("image_thumbnail", "source_path", "source_hash", "updated_at")

    @admin.display(description="Image")
    def image_thumbnail(self, obj):
        return image_preview(obj.image_preview or obj.image, obj.name)


@admin.register(SiteAsset)
class SiteAssetAdmin(admin.ModelAdmin):
    list_display = ("key", "label", "kind", "sort_order", "image_thumbnail")
    list_filter = ("kind",)
    search_fields = ("key", "label", "source_path")
    readonly_fields = ("image_thumbnail", "source_path", "source_hash", "updated_at")

    @admin.display(description="Image")
    def image_thumbnail(self, obj):
        return image_preview(obj.image_preview or obj.image, obj.label or obj.key)
