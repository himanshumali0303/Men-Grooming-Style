import json
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from catalogue.models import FaceShape, Style, StyleMedia, StyleRecommendation


class Command(BaseCommand):
    help = "Import the generated frontend catalogue JSON idempotently."

    def add_arguments(self, parser):
        parser.add_argument(
            "--source",
            type=Path,
            default=None,
            help="Path to frontend_catalogue.json.",
        )

    def handle(self, *args, **options):
        source = options["source"] or (
            Path(__file__).resolve().parents[2] / "data" / "frontend_catalogue.json"
        )
        if not source.exists():
            raise CommandError(f"Catalogue source not found: {source}")

        with source.open("r", encoding="utf-8") as handle:
            payload = json.load(handle)

        self._validate_payload(payload)

        with transaction.atomic():
            shape_map = self._import_face_shapes(payload["faceShapes"])
            hairstyle_count = self._import_styles(
                payload["hairstyles"], Style.Type.HAIRSTYLE, shape_map
            )
            beard_count = self._import_styles(
                payload["beards"], Style.Type.BEARD, shape_map
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Imported {hairstyle_count} hairstyles, {beard_count} beards, "
                f"{len(shape_map)} face shapes."
            )
        )

    def _validate_payload(self, payload):
        for key in ("faceShapes", "hairstyles", "beards"):
            if key not in payload:
                raise CommandError(f"Missing required key: {key}")

        hairstyle_rows = sum(
            len(style.get("recommendations", [])) for style in payload["hairstyles"]
        )
        beard_rows = sum(
            len(style.get("recommendations", [])) for style in payload["beards"]
        )
        if hairstyle_rows != 48 or beard_rows != 48:
            raise CommandError(
                "Expected 48 hairstyle and 48 beard recommendation rows; "
                f"found {hairstyle_rows} and {beard_rows}."
            )
        if len(payload["hairstyles"]) != 33 or len(payload["beards"]) != 28:
            raise CommandError(
                "Expected 33 unique hairstyles and 28 unique beards; "
                f"found {len(payload['hairstyles'])} and {len(payload['beards'])}."
            )

    def _import_face_shapes(self, rows):
        shape_map = {}
        for row in rows:
            shape, _ = FaceShape.objects.update_or_create(
                code=row["code"],
                defaults={
                    "name": row["name"],
                    "description": row.get("description", ""),
                    "illustration": row.get("illustration", ""),
                    "recommendation_supported": row.get(
                        "recommendationSupported", True
                    ),
                    "sort_order": row.get("sortOrder", 0),
                },
            )
            shape_map[row["code"]] = shape
        return shape_map

    def _import_styles(self, rows, style_type, shape_map):
        imported = 0
        for row in rows:
            data = row.get("data") or {}
            style, _ = Style.objects.update_or_create(
                style_type=style_type,
                slug=row["slug"],
                defaults={
                    "name": data.get("name", row["slug"]),
                    "category": data.get("category", ""),
                    "description": data.get("description", ""),
                    "image_url": data.get("imageUrl"),
                    "maintenance": data.get("maintenance", ""),
                    "hair_length": data.get("hairLength", ""),
                    "beard_length": data.get("beardLength", ""),
                    "compatibility": data.get("compatibility", ""),
                    "why_it_suits": data.get("whyItSuits", ""),
                    "cut": data.get("cut", ""),
                    "blend": data.get("blend", ""),
                    "upkeep": data.get("upkeep", ""),
                    "source_ids": row.get("sourceIds", []),
                    "data": data,
                },
            )

            for recommendation in row.get("recommendations", []):
                face_shape = shape_map.get(recommendation["faceShape"])
                if face_shape is None:
                    raise CommandError(
                        f"Unknown face shape {recommendation['faceShape']} "
                        f"for {row['slug']}."
                    )
                StyleRecommendation.objects.update_or_create(
                    recommendation_id=recommendation["recommendationId"],
                    defaults={
                        "style": style,
                        "face_shape": face_shape,
                        "why_it_suits": recommendation.get("whyItSuits", ""),
                        "face_shape_advice": recommendation.get(
                            "faceShapeAdvice", ""
                        ),
                        "data": recommendation.get("data", {}),
                        "sort_order": recommendation.get("sortOrder", 0),
                    },
                )
                media = recommendation.get("media") or {}
                StyleMedia.objects.update_or_create(
                    style=style,
                    face_shape=face_shape,
                    defaults={
                        "front_url": media.get("front"),
                        "side_url": media.get("side"),
                        "back_url": media.get("back"),
                    },
                )
            imported += 1
        return imported
