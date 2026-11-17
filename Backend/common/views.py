from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def health(request):
    return Response({"status": "ok", "version": "v1"})


def public_media(request, path):
    from django.conf import settings
    from django.http import Http404
    from django.views.static import serve

    normalized = path.replace("\\", "/")
    parts = [part for part in normalized.split("/") if part]
    if (
        normalized.startswith("stylemylook/protected/")
        or ".." in parts
        or any(part.startswith(".") for part in parts)
    ):
        raise Http404("Media file not found.")
    return serve(request, normalized, document_root=settings.MEDIA_ROOT)
