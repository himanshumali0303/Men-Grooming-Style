from django.urls import path

from .views import (
    BeardDetailView,
    BeardListView,
    CelebrityListView,
    FaceShapeDetectView,
    FaceShapeListView,
    HairstyleDetailView,
    HairstyleListView,
    ProtectedStyleMediaView,
    RecommendationListView,
    SiteAssetListView,
)

urlpatterns = [
    path("face-shapes", FaceShapeListView.as_view(), name="face-shapes"),
    path(
        "face-shape/detect",
        FaceShapeDetectView.as_view(),
        name="face-shape-detect",
    ),
    path("hairstyles", HairstyleListView.as_view(), name="hairstyles"),
    path(
        "hairstyles/<slug:slug>",
        HairstyleDetailView.as_view(),
        name="hairstyle-detail",
    ),
    path("beards", BeardListView.as_view(), name="beards"),
    path("beards/<slug:slug>", BeardDetailView.as_view(), name="beard-detail"),
    path("recommendations", RecommendationListView.as_view(), name="recommendations"),
    path("celebrities", CelebrityListView.as_view(), name="celebrities"),
    path("site-assets", SiteAssetListView.as_view(), name="site-assets"),
    path(
        "media/<int:media_id>/<slug:view>",
        ProtectedStyleMediaView.as_view(),
        name="protected-style-media",
    ),
]
