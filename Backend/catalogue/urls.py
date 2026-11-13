from django.urls import path

from .views import (
    BeardDetailView,
    BeardListView,
    FaceShapeListView,
    HairstyleDetailView,
    HairstyleListView,
    RecommendationListView,
)

urlpatterns = [
    path("face-shapes", FaceShapeListView.as_view(), name="face-shapes"),
    path("hairstyles", HairstyleListView.as_view(), name="hairstyles"),
    path(
        "hairstyles/<slug:slug>",
        HairstyleDetailView.as_view(),
        name="hairstyle-detail",
    ),
    path("beards", BeardListView.as_view(), name="beards"),
    path("beards/<slug:slug>", BeardDetailView.as_view(), name="beard-detail"),
    path("recommendations", RecommendationListView.as_view(), name="recommendations"),
]
