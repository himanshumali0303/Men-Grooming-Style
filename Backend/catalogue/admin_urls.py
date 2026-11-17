from django.urls import path

from .admin_views import (
    AdminFaceShapeDetailView,
    AdminFaceShapeListCreateView,
    AdminRecommendationDetailView,
    AdminRecommendationListCreateView,
    AdminStyleDetailView,
    AdminStyleListCreateView,
)

urlpatterns = [
    path(
        "face-shapes",
        AdminFaceShapeListCreateView.as_view(),
        name="admin-face-shapes",
    ),
    path(
        "face-shapes/<slug:code>",
        AdminFaceShapeDetailView.as_view(),
        name="admin-face-shape-detail",
    ),
    path("styles", AdminStyleListCreateView.as_view(), name="admin-styles"),
    path(
        "styles/<int:pk>",
        AdminStyleDetailView.as_view(),
        name="admin-style-detail",
    ),
    path(
        "recommendations",
        AdminRecommendationListCreateView.as_view(),
        name="admin-recommendations",
    ),
    path(
        "recommendations/<int:pk>",
        AdminRecommendationDetailView.as_view(),
        name="admin-recommendation-detail",
    ),
]
