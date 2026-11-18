import hashlib
import io
from pathlib import Path

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.exceptions import ValidationError
from django.core.files.storage import FileSystemStorage
from django.utils import timezone
from PIL import Image, ImageOps

VIEW_KEYS = ("front", "side", "back")

public_media_storage = FileSystemStorage(
    location=str(settings.MEDIA_ROOT),
    base_url=settings.MEDIA_URL,
)
protected_media_storage = FileSystemStorage(
    location=str(settings.PROTECTED_MEDIA_ROOT),
    base_url=None,
)

PROTECTED_URL_PREFIX = "/api/v1/catalogue/media/"

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".jfif", ".gif", ".bmp"}


def validate_image_upload(file_field, label="Image"):
    if not file_field or getattr(file_field, "_committed", False):
        return

    size = getattr(file_field, "size", 0)
    if size > settings.IMAGE_MAX_UPLOAD_BYTES:
        raise ValidationError(
            {
                label: (
                    f"This file is larger than the "
                    f"{settings.IMAGE_MAX_UPLOAD_BYTES // 1_000_000}MB upload limit."
                )
            }
        )

    extension = Path(getattr(file_field, "name", "")).suffix.lower()
    if extension not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError(
            {label: "Upload a JPG, PNG, WebP, GIF, or BMP image."}
        )

    try:
        file_field.seek(0)
        with Image.open(file_field) as image:
            image.verify()
    except Exception as error:
        raise ValidationError({label: "This file is not a valid image."}) from error
    finally:
        try:
            file_field.seek(0)
        except (AttributeError, OSError):
            pass


def _extension(filename):
    suffix = Path(filename or "").suffix.lower()
    if suffix in {".jpg", ".jpeg", ".png", ".webp", ".jfif", ".gif", ".bmp"}:
        return suffix
    return ".img"


def _style_prefix(instance, area):
    style = instance.style
    style_type = getattr(style, "style_type", "style")
    slug = getattr(style, "slug", "unknown") or "unknown"
    return f"stylemylook/{area}/{style_type}/{slug}/{instance.face_shape_id}"


def _style_upload_to(instance, filename, area, view):
    return f"{_style_prefix(instance, area)}/{view}{_extension(filename)}"


def front_original_upload_to(instance, filename):
    return _style_upload_to(instance, filename, "originals", "front")


def side_original_upload_to(instance, filename):
    return _style_upload_to(instance, filename, "originals", "side")


def back_original_upload_to(instance, filename):
    return _style_upload_to(instance, filename, "originals", "back")


def front_optimized_upload_to(instance, filename):
    return _style_upload_to(instance, filename, "optimized", "front")


def side_optimized_upload_to(instance, filename):
    return _style_upload_to(instance, filename, "optimized", "side")


def back_optimized_upload_to(instance, filename):
    return _style_upload_to(instance, filename, "optimized", "back")


def front_preview_upload_to(instance, filename):
    return _style_upload_to(instance, filename, "previews", "front")


def side_preview_upload_to(instance, filename):
    return _style_upload_to(instance, filename, "previews", "side")


def back_preview_upload_to(instance, filename):
    return _style_upload_to(instance, filename, "previews", "back")


def _public_upload_to(instance, filename, area, key):
    return f"stylemylook/{area}/{key}{_extension(filename)}"


def face_shape_upload_to(instance, filename):
    return _public_upload_to(instance, filename, "face-shapes", instance.pk)


def style_image_upload_to(instance, filename):
    key = getattr(instance, "slug", "") or "style"
    return _public_upload_to(instance, filename, "styles", key)


def celebrity_upload_to(instance, filename):
    slug = getattr(instance, "slug", "") or "celebrity"
    return _public_upload_to(instance, filename, "celebrities", slug)


def site_asset_upload_to(instance, filename):
    key = getattr(instance, "key", "") or "asset"
    safe_key = key.replace(".", "-").replace("/", "-")
    return _public_upload_to(instance, filename, "site", safe_key)


def file_sha256(file_field):
    if not file_field:
        return ""
    digest = hashlib.sha256()
    file_field.open("rb")
    try:
        for chunk in iter(lambda: file_field.read(1024 * 1024), b""):
            digest.update(chunk)
    finally:
        file_field.close()
    return digest.hexdigest()


def path_sha256(path):
    digest = hashlib.sha256()
    with Path(path).open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def image_bytes_to_webp(file_obj, max_edge, quality):
    file_obj.seek(0)
    with Image.open(file_obj) as source:
        image = ImageOps.exif_transpose(source)
        if image.mode not in {"RGB", "RGBA"}:
            image = image.convert("RGBA" if "A" in image.getbands() else "RGB")
        image.thumbnail((max_edge, max_edge), Image.Resampling.LANCZOS)
        output = io.BytesIO()
        image.save(output, format="WEBP", quality=quality, method=6)
    output.seek(0)
    return output


def _save_derivative(instance, field_name, upload_to_name, max_edge, quality, force):
    original = getattr(instance, f"{field_name}_image")
    if not original:
        return False
    target = getattr(instance, f"{field_name}_{upload_to_name}")
    if target and not force:
        return False
    output = image_bytes_to_webp(
        original,
        max_edge,
        quality,
    )
    target_field = getattr(instance, f"{field_name}_{upload_to_name}")
    target_field.save(
        f"{field_name}.webp",
        ContentFile(output.read()),
        save=False,
    )
    return True


def sync_style_media_derivatives(media, force=False):
    changed = False
    for view in VIEW_KEYS:
        changed |= _save_derivative(
            media,
            view,
            "optimized",
            settings.IMAGE_OPTIMIZED_MAX_EDGE,
            settings.IMAGE_OPTIMIZED_QUALITY,
            force,
        )
        changed |= _save_derivative(
            media,
            view,
            "preview",
            settings.IMAGE_PREVIEW_MAX_EDGE,
            settings.IMAGE_PREVIEW_QUALITY,
            force,
        )
    if changed:
        media.updated_at = timezone.now()
    return changed


def _public_url(file_field):
    if not file_field:
        return None
    try:
        url = file_field.url
    except (ValueError, AttributeError):
        return None
    if not url:
        return None
    if url.startswith("http://") or url.startswith("https://"):
        return url
    base = getattr(settings, "PUBLIC_MEDIA_BASE_URL", "")
    if base:
        return f"{base}{url if url.startswith('/') else '/' + url}"
    return url


def protected_media_url(media, view):
    return f"{PROTECTED_URL_PREFIX}{media.pk}/{view}"


def style_media_url(media, view, owned):
    if media is None:
        return None
    original = getattr(media, f"{view}_image", None)
    optimized = getattr(media, f"{view}_optimized", None)
    if not original and not optimized:
        return None
    if owned:
        return protected_media_url(media, view)
    if view == "front":
        return public_style_preview_url(media)
    return None


def public_style_preview_url(media, view="front"):
    if media is None:
        return None
    preview = getattr(media, f"{view}_preview", None)
    if preview:
        return _public_url(preview)
    if media.style.access_tier == media.style.AccessTier.FREE:
        return protected_media_url(media, view)
    return None


def public_preview_url(file_field):
    return _public_url(file_field)
