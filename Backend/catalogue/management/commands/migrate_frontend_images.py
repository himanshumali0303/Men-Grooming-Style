import json
import re
import unicodedata
from collections import Counter
from pathlib import Path
from urllib.parse import unquote, urlparse

from django.conf import settings
from django.core.files import File
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone
from catalogue import media
from catalogue.models import (
    Celebrity,
    FaceShape,
    SiteAsset,
    Style,
    StyleMedia,
)

IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp", ".jfif", ".gif", ".bmp"}
VIEW_KEYS = ("front", "side", "back")


def normalize(value):
    text = unicodedata.normalize("NFKD", unquote(str(value or "")))
    return re.sub(r"[^a-z0-9]+", "", text.lower())


def slugify(value):
    text = unicodedata.normalize("NFKD", unquote(str(value or "")))
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "asset"


class Command(BaseCommand):
    help = "Copy frontend images into Django-managed public/protected media."

    def add_arguments(self, parser):
        parser.add_argument(
            "--frontend-root",
            type=Path,
            default=None,
            help="Frontend root containing public/assest.",
        )
        parser.add_argument(
            "--asset-root",
            type=Path,
            default=None,
            help="Asset root (defaults to <frontend-root>/public/assest).",
        )
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Resolve and report files without writing media or database rows.",
        )
        parser.add_argument(
            "--force",
            action="store_true",
            help="Re-copy and regenerate derivatives even when hashes match.",
        )
        parser.add_argument(
            "--report",
            type=Path,
            default=None,
            help="Optional JSON report path.",
        )

    def handle(self, *args, **options):
        frontend_root = options["frontend_root"] or Path(settings.FRONTEND_ROOT)
        asset_root = options["asset_root"] or frontend_root / "public" / "assest"
        if not asset_root.exists():
            raise CommandError(f"Asset root not found: {asset_root}")

        self.asset_root = asset_root.resolve()
        self.dry_run = options["dry_run"]
        self.force = options["force"]
        self.claimed = set()
        self.files = self._index_files()
        self.report = {
            "assetRoot": str(self.asset_root),
            "dryRun": self.dry_run,
            "startedAt": timezone.now().isoformat(),
            "styleMedia": {"migrated": 0, "skipped": 0, "views": Counter()},
            "faceShapes": {"migrated": 0, "skipped": 0, "missing": []},
            "celebrities": {"migrated": 0, "skipped": 0, "missing": []},
            "siteAssets": {"migrated": 0, "skipped": 0},
            "unresolved": [],
            "unclaimed": [],
        }

        self._migrate_face_shapes()
        self._migrate_style_media()
        self._migrate_celebrities()
        self._migrate_site_assets()
        self._claim_remaining_files()
        self._write_report(options.get("report"))

    def _index_files(self):
        files = {}
        for path in sorted(self.asset_root.rglob("*")):
            if not path.is_file() or path.suffix.lower() not in IMAGE_SUFFIXES:
                continue
            files[path.relative_to(self.asset_root).as_posix().lower()] = path
        return files

    def _resolve_source(self, value):
        if not value:
            return None
        text = unquote(str(value)).replace("\\", "/")
        if text.startswith("http://") or text.startswith("https://"):
            text = unquote(urlparse(text).path)
        text = text.split("?", 1)[0].split("#", 1)[0]
        if text.startswith("/assets/"):
            text = "/assest/" + text[len("/assets/") :]
        if "/assest/" in text:
            text = text.split("/assest/", 1)[1]
        text = text.lstrip("/")
        candidate = self.asset_root / text
        if candidate.is_file() and candidate.suffix.lower() in IMAGE_SUFFIXES:
            return candidate.resolve()
        return None

    def _shape_folder(self, base, shape_code):
        shape = FaceShape.objects.filter(pk=shape_code).first()
        wanted = {normalize(shape_code)}
        if shape:
            wanted.update({normalize(shape.name), normalize(shape.illustration)})
        for child in base.iterdir() if base.exists() else []:
            if child.is_dir() and normalize(child.name) in wanted:
                return child
        return None

    def _style_folder(self, base, style):
        if not base.exists():
            return None
        names = {normalize(style.name), normalize(style.slug)}
        for child in base.iterdir():
            if child.is_dir() and normalize(child.name) in names:
                return child
        close = [
            child
            for child in base.iterdir()
            if child.is_dir()
            and (
                normalize(child.name).startswith(normalize(style.name))
                or normalize(style.name).startswith(normalize(child.name))
            )
        ]
        return close[0] if len(close) == 1 else None

    def _view_sources(self, folder, media_row):
        explicit = {}
        unknown = []
        if folder and folder.exists():
            for path in sorted(folder.iterdir()):
                if not path.is_file() or path.suffix.lower() not in IMAGE_SUFFIXES:
                    continue
                stem = normalize(path.stem)
                matched = next((view for view in VIEW_KEYS if view == stem), None)
                if matched:
                    explicit.setdefault(matched, path.resolve())
                else:
                    unknown.append(path.resolve())

        legacy_names = {
            "front": media_row.front_url,
            "side": media_row.side_url,
            "back": media_row.back_url,
        }
        resolved = {}
        for view in VIEW_KEYS:
            legacy = self._resolve_source(legacy_names[view])
            if legacy:
                resolved[view] = legacy
            elif view in explicit:
                resolved[view] = explicit[view]

        if "front" not in resolved and unknown:
            resolved["front"] = unknown[0]
        return resolved, [path for path in unknown if path != resolved.get("front")]

    def _copy_original(self, instance, field_name, source):
        field = getattr(instance, field_name)
        with source.open("rb") as handle:
            field.save(source.name, File(handle), save=False)
        self.claimed.add(source.relative_to(self.asset_root).as_posix().lower())

    def _write_preview_from_source(self, instance, field_name, source):
        with source.open("rb") as handle:
            output = ContentFile(
                media.image_bytes_to_webp(
                    handle,
                    settings.IMAGE_PREVIEW_MAX_EDGE,
                    settings.IMAGE_PREVIEW_QUALITY,
                ).read()
            )
        getattr(instance, field_name).save(
            f"{Path(source.name).stem}.webp", output, save=False
        )

    def _migrate_face_shapes(self):
        base = self.asset_root / "Face Shape"
        for shape in FaceShape.objects.all():
            source = None
            for candidate in (shape.code, shape.illustration, shape.name):
                if not candidate:
                    continue
                candidate_path = base / f"{str(candidate).upper()}.png"
                if candidate_path.is_file():
                    source = candidate_path.resolve()
                    break
                candidate_path = base / f"{candidate}.png"
                if candidate_path.is_file():
                    source = candidate_path.resolve()
                    break
            if source is None:
                self.report["faceShapes"]["missing"].append(shape.code)
                continue
            digest = media.path_sha256(source)
            has_files = bool(shape.image and shape.image_preview)
            if has_files and shape.source_hash == digest and not self.force:
                self.report["faceShapes"]["skipped"] += 1
                self.claimed.add(
                    source.relative_to(self.asset_root).as_posix().lower()
                )
                continue
            if not self.dry_run:
                with transaction.atomic():
                    self._copy_original(shape, "image", source)
                    self._write_preview_from_source(shape, "image_preview", source)
                    shape.source_path = source.relative_to(self.asset_root).as_posix()
                    shape.source_hash = digest
                    shape.save()
            self.claimed.add(source.relative_to(self.asset_root).as_posix().lower())
            self.report["faceShapes"]["migrated"] += 1

    def _migrate_style_media(self):
        folders = {
            Style.Type.HAIRSTYLE: self.asset_root / "Hairstyles",
            Style.Type.BEARD: self.asset_root / "Beards",
        }
        for media_row in StyleMedia.objects.select_related(
            "style", "face_shape"
        ).order_by("style__style_type", "style__slug", "face_shape__sort_order"):
            style = media_row.style
            shape_folder = self._shape_folder(
                folders.get(style.style_type), media_row.face_shape_id
            )
            style_folder = (
                self._style_folder(shape_folder, style)
                if shape_folder is not None
                else None
            )
            resolved, unused = self._view_sources(style_folder, media_row)
            if not resolved:
                self.report["unresolved"].append(
                    {
                        "style": style.slug,
                        "type": style.style_type,
                        "faceShape": media_row.face_shape_id,
                        "reason": "no matching folder or legacy file",
                    }
                )
                continue

            hashes = {view: media.path_sha256(path) for view, path in resolved.items()}
            complete = all(
                getattr(media_row, f"{view}_image")
                and getattr(media_row, f"{view}_preview")
                for view in resolved
            )
            if complete and media_row.source_hashes == hashes and not self.force:
                self.report["styleMedia"]["skipped"] += 1
                for path in resolved.values():
                    self.claimed.add(
                        path.relative_to(self.asset_root).as_posix().lower()
                    )
                continue

            if not self.dry_run:
                for view, source in resolved.items():
                    self._copy_original(media_row, f"{view}_image", source)
                    for derivative in ("optimized", "preview"):
                        setattr(media_row, f"{view}_{derivative}", None)
                media_row.source_paths = {
                    view: path.relative_to(self.asset_root).as_posix()
                    for view, path in resolved.items()
                }
                media_row.source_hashes = hashes
                media_row.migrated_at = timezone.now()
                media_row.save()

            for view, path in resolved.items():
                self.report["styleMedia"]["views"][view] += 1
                self.claimed.add(path.relative_to(self.asset_root).as_posix().lower())
            self.report["styleMedia"]["migrated"] += 1
            for path in unused:
                self.report["unresolved"].append(
                    {
                        "style": style.slug,
                        "type": style.style_type,
                        "faceShape": media_row.face_shape_id,
                        "reason": "extra image not assigned to front/side/back",
                        "path": path.relative_to(self.asset_root).as_posix(),
                    }
                )

    def _migrate_celebrities(self):
        source = Path(__file__).resolve().parents[2] / "data" / "celebrities.json"
        if not source.exists():
            self.report["unresolved"].append(
                {"reason": "celebrity source data missing", "path": str(source)}
            )
            return
        with source.open("r", encoding="utf-8") as handle:
            shapes = json.load(handle)
        for shape_row in shapes:
            shape = FaceShape.objects.filter(pk=shape_row["id"]).first()
            if shape is None:
                continue
            for index, row in enumerate(shape_row.get("celebrities", [])):
                image_path = self._resolve_source(row.get("image"))
                slug = slugify(row["name"])
                celebrity, _ = Celebrity.objects.get_or_create(
                    slug=slug,
                    defaults={
                        "name": row["name"],
                        "face_shape": shape,
                        "sort_order": index,
                    },
                )
                changed = (
                    celebrity.name != row["name"]
                    or celebrity.face_shape_id != shape.pk
                    or celebrity.sort_order != index
                )
                if image_path is None:
                    self.report["celebrities"]["missing"].append(
                        {"name": row["name"], "path": row.get("image")}
                    )
                    if changed and not self.dry_run:
                        celebrity.name = row["name"]
                        celebrity.face_shape = shape
                        celebrity.sort_order = index
                        celebrity.save()
                    continue
                digest = media.path_sha256(image_path)
                if (
                    celebrity.image
                    and celebrity.image_preview
                    and celebrity.source_hash == digest
                    and not self.force
                ):
                    self.report["celebrities"]["skipped"] += 1
                    self.claimed.add(
                        image_path.relative_to(self.asset_root).as_posix().lower()
                    )
                    continue
                if not self.dry_run:
                    with transaction.atomic():
                        self._copy_original(celebrity, "image", image_path)
                        self._write_preview_from_source(
                            celebrity, "image_preview", image_path
                        )
                        celebrity.name = row["name"]
                        celebrity.face_shape = shape
                        celebrity.sort_order = index
                        celebrity.source_path = image_path.relative_to(
                            self.asset_root
                        ).as_posix()
                        celebrity.source_hash = digest
                        celebrity.data = {"sourceImage": row.get("image")}
                        celebrity.save()
                self.claimed.add(
                    image_path.relative_to(self.asset_root).as_posix().lower()
                )
                self.report["celebrities"]["migrated"] += 1

    def _site_asset_specs(self):
        specs = [
            ("site.logo", "Logo", "brand", "LOGO/logo.png"),
            ("site.loader", "Loader mark", "brand", "LOGO/loader-mark.png"),
            ("home.hero", "Home hero", "hero", "Hero/Hero.jpg"),
        ]
        for name in ("COILY", "CURLY", "STRAIGHT", "TAPER", "WAVY", "WOLF CUT"):
            specs.append(
                (
                    f"hairstyle.texture.{slugify(name)}",
                    name.title(),
                    "texture",
                    f"Hairstyles/{name}.png",
                )
            )
        for path in sorted((self.asset_root / "output").rglob("*")):
            if path.is_file() and path.suffix.lower() in IMAGE_SUFFIXES:
                rel = path.relative_to(self.asset_root).as_posix()
                specs.append((f"output.{slugify(rel)}", path.stem, "output", rel))
        for path in sorted((self.asset_root / "images").rglob("*")):
            if path.is_file() and path.suffix.lower() in IMAGE_SUFFIXES:
                rel = path.relative_to(self.asset_root).as_posix()
                specs.append((f"legacy.{slugify(rel)}", path.stem, "legacy", rel))
        return specs

    def _migrate_site_assets(self):
        for index, (key, label, kind, relative) in enumerate(self._site_asset_specs()):
            source = (self.asset_root / relative).resolve()
            if not source.is_file():
                continue
            digest = media.path_sha256(source)
            asset = SiteAsset.objects.filter(key=key).first()
            if (
                asset
                and asset.image
                and asset.image_preview
                and asset.source_hash == digest
                and not self.force
            ):
                self.report["siteAssets"]["skipped"] += 1
                self.claimed.add(relative.lower())
                continue
            if not self.dry_run:
                asset = asset or SiteAsset(key=key)
                with transaction.atomic():
                    self._copy_original(asset, "image", source)
                    self._write_preview_from_source(asset, "image_preview", source)
                    asset.label = label
                    asset.kind = kind
                    asset.sort_order = index
                    asset.source_path = relative
                    asset.source_hash = digest
                    asset.data = {"sourceImage": relative}
                    asset.save()
            self.claimed.add(relative.lower())
            self.report["siteAssets"]["migrated"] += 1

    def _claim_remaining_files(self):
        index = 0
        for relative, source in self.files.items():
            if relative in self.claimed:
                continue
            index += 1
            key = f"archive.{slugify(relative)}"[:140]
            self.report["unclaimed"].append(relative)
            if self.dry_run:
                continue
            asset = SiteAsset.objects.filter(key=key).first()
            if asset:
                continue
            asset = SiteAsset(key=key)
            with transaction.atomic():
                self._copy_original(asset, "image", source)
                self._write_preview_from_source(asset, "image_preview", source)
                asset.label = source.stem
                asset.kind = "archive"
                asset.sort_order = 1000 + index
                asset.source_path = source.relative_to(self.asset_root).as_posix()
                asset.source_hash = media.path_sha256(source)
                asset.data = {"sourceImage": asset.source_path}
                asset.save()
            self.report["siteAssets"]["migrated"] += 1

    def _write_report(self, report_path):
        self.report["finishedAt"] = timezone.now().isoformat()
        self.report["styleMedia"]["views"] = dict(
            self.report["styleMedia"]["views"]
        )
        self.report["totalIndexedImages"] = len(self.files)
        payload = json.dumps(self.report, indent=2, ensure_ascii=False)
        if report_path:
            report_path.parent.mkdir(parents=True, exist_ok=True)
            report_path.write_text(payload + "\n", encoding="utf-8")
        self.stdout.write(payload)
        if self.report["unresolved"]:
            self.stdout.write(
                self.style.WARNING(
                    f"{len(self.report['unresolved'])} unresolved asset entries."
                )
            )
