from django.contrib import admin

from .models import Entitlement, PaymentOrder, PremiumPack, WebhookEvent


@admin.register(PremiumPack)
class PremiumPackAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "amount_minor", "currency", "active")
    list_filter = ("active", "currency")
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Entitlement)
class EntitlementAdmin(admin.ModelAdmin):
    list_display = ("user", "pack", "status", "source", "granted_at")
    list_filter = ("status", "source", "pack")
    search_fields = ("user__email", "pack__name")
    autocomplete_fields = ("user", "pack", "order")


@admin.register(PaymentOrder)
class PaymentOrderAdmin(admin.ModelAdmin):
    list_display = (
        "razorpay_order_id",
        "user",
        "pack",
        "status",
        "amount_minor",
        "currency",
        "created_at",
    )
    list_filter = ("status", "currency", "pack")
    search_fields = ("razorpay_order_id", "razorpay_payment_id", "user__email")
    readonly_fields = ("id", "created_at", "updated_at", "paid_at")
    autocomplete_fields = ("user", "pack")


@admin.register(WebhookEvent)
class WebhookEventAdmin(admin.ModelAdmin):
    list_display = ("event_id", "event_type", "processed_at", "created_at")
    list_filter = ("event_type",)
    search_fields = ("event_id", "event_type")
    readonly_fields = ("event_id", "event_type", "payload", "processed_at", "error", "created_at")
