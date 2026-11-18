from django.contrib import admin
from django.urls import include, path

from common.views import health, public_media

urlpatterns = [
    path("admin/", admin.site.urls),
    path("media/<path:path>", public_media, name="public-media"),
    path("api/v1/health", health, name="health"),
    path("api/v1/admin/", include("catalogue.admin_urls")),
    path("api/v1/catalogue/", include("catalogue.urls")),
    path("api/v1/auth/", include("accounts.urls")),
    path("api/v1/", include("billing.urls")),
]
