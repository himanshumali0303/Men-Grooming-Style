from django.urls import path

from .views import (
    CreateOrderView,
    EntitlementListView,
    OrderDetailView,
    PremiumPackListView,
    RazorpayWebhookView,
    VerifyPaymentView,
)

urlpatterns = [
    path("premium/packs", PremiumPackListView.as_view(), name="premium-packs"),
    path("me/entitlements", EntitlementListView.as_view(), name="me-entitlements"),
    path(
        "payments/razorpay/orders",
        CreateOrderView.as_view(),
        name="razorpay-create-order",
    ),
    path(
        "payments/razorpay/verify",
        VerifyPaymentView.as_view(),
        name="razorpay-verify-payment",
    ),
    path(
        "payments/razorpay/webhook",
        RazorpayWebhookView.as_view(),
        name="razorpay-webhook",
    ),
    path(
        "payments/orders/<uuid:order_id>",
        OrderDetailView.as_view(),
        name="payment-order-detail",
    ),
]
