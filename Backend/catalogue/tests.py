import io
import shutil
import tempfile
from pathlib import Path

from django.core.exceptions import ValidationError
from django.core.files.base import ContentFile
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from rest_framework import status
from rest_framework.test import APITestCase
from PIL import Image

from catalogue import media as media_storage
from accounts.models import User
from billing.models import Entitlement, PremiumPack
from catalogue.face_detection import classify_landmarks
from catalogue.models import FaceShape, Style, StyleMedia, StyleRecommendation


class CatalogueApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("import_frontend_catalogue", verbosity=0)

    def test_health_is_public(self):
        response = self.client.get("/api/v1/health")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {"status": "ok", "version": "v1"})

    def test_face_shapes_include_seven_with_triangle_unsupported(self):
        response = self.client.get("/api/v1/catalogue/face-shapes")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data["results"]
        self.assertEqual(len(results), 7)
        by_id = {shape["id"]: shape for shape in results}
        self.assertEqual(
            set(by_id),
            {"oval", "round", "square", "heart", "diamond", "oblong", "triangle"},
        )
        self.assertFalse(by_id["triangle"]["recommendationSupported"])
        self.assertTrue(by_id["oval"]["recommendationSupported"])

    def test_hairstyle_list_is_paginated_and_deduplicated(self):
        response = self.client.get(
            "/api/v1/catalogue/hairstyles?page=1&pageSize=2"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 2)
        self.assertEqual(response.data["pagination"]["page"], 1)
        self.assertEqual(response.data["pagination"]["pageSize"], 2)
        self.assertEqual(response.data["pagination"]["total"], 33)

    def test_unique_style_counts_match_frontend(self):
        hairstyles = self.client.get("/api/v1/catalogue/hairstyles?pageSize=100")
        beards = self.client.get("/api/v1/catalogue/beards?pageSize=100")

        self.assertEqual(hairstyles.data["pagination"]["total"], 33)
        self.assertEqual(beards.data["pagination"]["total"], 28)

    def test_recommendations_accept_case_insensitive_face_shape(self):
        response = self.client.get(
            "/api/v1/catalogue/recommendations?faceShape=OVAL"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["faceShape"], "oval")
        self.assertEqual(
            response.data["counts"], {"hairstyles": 8, "beards": 8}
        )

    def test_all_supported_shapes_return_eight_of_each_type(self):
        for shape in ("oval", "round", "square", "heart", "diamond", "oblong"):
            with self.subTest(shape=shape):
                response = self.client.get(
                    f"/api/v1/catalogue/recommendations?faceShape={shape}"
                )
                self.assertEqual(response.status_code, status.HTTP_200_OK)
                self.assertEqual(
                    response.data["counts"], {"hairstyles": 8, "beards": 8}
                )
                ids = [
                    item["recommendationId"]
                    for item in response.data["hairstyles"]
                    + response.data["beards"]
                ]
                self.assertEqual(len(ids), len(set(ids)))

    def test_import_is_idempotent_and_has_no_triangle_rows(self):
        call_command("import_frontend_catalogue", verbosity=0)

        self.assertEqual(
            Style.objects.filter(style_type=Style.Type.HAIRSTYLE).count(), 33
        )
        self.assertEqual(
            Style.objects.filter(style_type=Style.Type.BEARD).count(), 28
        )
        self.assertEqual(
            StyleRecommendation.objects.filter(
                style__style_type=Style.Type.HAIRSTYLE
            ).count(),
            48,
        )
        self.assertEqual(
            StyleRecommendation.objects.filter(
                style__style_type=Style.Type.BEARD
            ).count(),
            48,
        )
        self.assertEqual(
            Style.objects.get(style_type=Style.Type.BEARD, slug="mutton-chops")
            .recommendations.count(),
            1,
        )
        self.assertFalse(
            StyleRecommendation.objects.filter(face_shape_id="triangle").exists()
        )

    def test_round_undercut_front_media_stays_missing(self):
        response = self.client.get(
            "/api/v1/catalogue/hairstyles/undercut-with-volume?faceShape=round"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsNone(response.data["media"]["front"])
        self.assertIsNotNone(response.data["media"]["side"])
        self.assertIsNotNone(response.data["media"]["back"])

    def test_unknown_slug_returns_404(self):
        response = self.client.get("/api/v1/catalogue/hairstyles/not-a-style")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data["error"]["code"], "not_found")

    def test_hairstyle_list_filters_by_shape_and_search(self):
        response = self.client.get(
            "/api/v1/catalogue/hairstyles?faceShape=oval&q=crew"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["pagination"]["total"], 1)
        style = response.data["results"][0]
        self.assertEqual(style["slug"], "crew-cut")
        self.assertEqual(
            style["sourceIds"],
            [
                "hair-oval-crew-cut",
                "hair-square-crew-cut",
                "hair-oblong-crew-cut",
            ],
        )
        self.assertEqual(style["access"]["state"], "free")

    def test_invalid_catalogue_query_returns_error_envelope(self):
        response = self.client.get(
            "/api/v1/catalogue/hairstyles?faceShape=rectangle"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["error"]["code"], "invalid_request")
        self.assertIn("faceShape", response.data["error"]["fields"])

    def test_detail_uses_requested_shape_and_resolves_media(self):
        response = self.client.get(
            "/api/v1/catalogue/hairstyles/crew-cut?faceShape=square"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["sourceId"], "hair-square-crew-cut")
        self.assertEqual(response.data["faceShape"], "square")
        self.assertEqual(
            response.data["media"]["front"],
            "/assest/Hairstyles/Square/Crew%20Cut/Front.jpg",
        )
        self.assertEqual(response.data["faceShapes"], ["oval", "square", "oblong"])
        self.assertIn("barberInstructions", response.data)

    def test_missing_asset_is_null(self):
        response = self.client.get(
            "/api/v1/catalogue/beards/mutton-chops?faceShape=oblong"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsNone(response.data["imageUrl"])
        self.assertEqual(
            response.data["media"],
            {"front": None, "side": None, "back": None},
        )

    def test_recommendations_return_exactly_eight_per_type_in_order(self):
        response = self.client.get(
            "/api/v1/catalogue/recommendations?faceShape=oval"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["faceShape"], "oval")
        self.assertEqual(response.data["counts"], {"hairstyles": 8, "beards": 8})
        self.assertEqual(len(response.data["hairstyles"]), 8)
        self.assertEqual(len(response.data["beards"]), 8)
        self.assertEqual(
            response.data["hairstyles"][0]["recommendationId"],
            "hair-oval-classic-taper",
        )

    def test_triangle_recommendations_are_rejected(self):
        response = self.client.get(
            "/api/v1/catalogue/recommendations?faceShape=triangle"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["error"]["code"], "invalid_request")
        self.assertIn("faceShape", response.data["error"]["fields"])

    def test_premium_detail_is_locked_and_owned_detail_is_full(self):
        style = Style.objects.get(
            style_type=Style.Type.HAIRSTYLE, slug="crew-cut"
        )
        pack = PremiumPack.objects.create(
            slug="oval-complete",
            name="Oval Complete",
            amount_minor=49900,
            currency="INR",
            face_shapes=["oval", "square", "oblong"],
            active=True,
        )
        style.access_tier = Style.AccessTier.PREMIUM
        style.premium_pack = pack
        style.save(update_fields=["access_tier", "premium_pack", "updated_at"])

        locked = self.client.get(
            "/api/v1/catalogue/hairstyles/crew-cut"
            "?faceShape=square&isPremium=true&state=owned"
        )
        self.assertEqual(locked.status_code, status.HTTP_200_OK)
        self.assertEqual(locked.data["access"]["state"], "locked")
        self.assertTrue(locked.data["access"]["previewOnly"])
        self.assertEqual(
            locked.data["access"]["recommendationId"],
            "hair-square-crew-cut",
        )
        self.assertEqual(
            locked.data["access"]["price"]["amount"],
            pack.amount_minor,
        )
        self.assertNotIn("instructions", locked.data)
        self.assertNotIn("hairTypes", locked.data)
        self.assertEqual(set(locked.data["media"]), {"front"})

        locked_list = self.client.get(
            "/api/v1/catalogue/hairstyles?faceShape=square&isPremium=true"
        )
        summary = next(
            item
            for item in locked_list.data["results"]
            if item["slug"] == "crew-cut"
        )
        self.assertEqual(summary["access"]["state"], "locked")
        self.assertEqual(set(summary["media"]), {"front"})

        user = User.objects.create_user(
            email="owner@example.com", password="A-strong-password-123"
        )
        Entitlement.objects.create(
            user=user,
            pack=pack,
            recommendation_id="hair-square-crew-cut",
            style_type=Style.Type.HAIRSTYLE,
        )
        self.client.force_authenticate(user=user)
        owned = self.client.get(
            "/api/v1/catalogue/hairstyles/crew-cut?faceShape=square"
        )

        self.assertEqual(owned.status_code, status.HTTP_200_OK)
        self.assertEqual(owned.data["access"]["state"], "owned")
        self.assertIn("instructions", owned.data)
        self.assertIn("side", owned.data["media"])

        outsider = User.objects.create_user(
            email="outsider@example.com", password="A-strong-password-123"
        )
        self.client.force_authenticate(user=outsider)
        other_view = self.client.get(
            "/api/v1/catalogue/hairstyles/crew-cut?faceShape=square"
        )
        self.assertEqual(other_view.data["access"]["state"], "locked")

    def test_card_purchase_unlocks_only_that_card(self):
        style = Style.objects.get(
            style_type=Style.Type.HAIRSTYLE, slug="crew-cut"
        )
        other_style = Style.objects.get(
            style_type=Style.Type.HAIRSTYLE, slug="classic-taper"
        )
        pack = PremiumPack.objects.create(
            slug="single-premium-pack",
            name="Single Premium Pack",
            amount_minor=9900,
            currency="INR",
            face_shapes=["oval", "square"],
            active=True,
        )
        for premium_style in (style, other_style):
            premium_style.access_tier = Style.AccessTier.PREMIUM
            premium_style.premium_pack = pack
            premium_style.save(
                update_fields=["access_tier", "premium_pack", "updated_at"]
            )
        user = User.objects.create_user(
            email="scope@example.com", password="A-strong-password-123"
        )
        Entitlement.objects.create(
            user=user,
            pack=pack,
            recommendation_id="hair-square-crew-cut",
            style_type=Style.Type.HAIRSTYLE,
        )
        self.client.force_authenticate(user=user)

        same_card = self.client.get(
            "/api/v1/catalogue/hairstyles/crew-cut?faceShape=square"
        )
        other_shape = self.client.get(
            "/api/v1/catalogue/hairstyles/crew-cut?faceShape=oval"
        )
        other_style_response = self.client.get(
            "/api/v1/catalogue/hairstyles/classic-taper"
        )

        self.assertEqual(same_card.data["access"]["state"], "owned")
        self.assertIn("instructions", same_card.data)
        self.assertEqual(other_shape.data["access"]["state"], "locked")
        self.assertNotIn("instructions", other_shape.data)
        self.assertEqual(
            other_style_response.data["access"]["state"], "locked"
        )
        self.assertNotIn("instructions", other_style_response.data)

    def test_invalid_pagination_is_rejected(self):
        response = self.client.get("/api/v1/catalogue/hairstyles?pageSize=101")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("pageSize", response.data["error"]["fields"])

    def test_image_upload_validation_rejects_non_images(self):
        shape = FaceShape(code="upload-validation", name="Upload Validation")
        shape.image = SimpleUploadedFile(
            "not-an-image.txt", b"not an image", content_type="text/plain"
        )

        with self.assertRaises(ValidationError):
            shape.full_clean()

    def test_image_upload_validation_accepts_valid_images(self):
        image = io.BytesIO()
        Image.new("RGB", (8, 8), "white").save(image, format="PNG")
        shape = FaceShape(code="upload-valid", name="Upload Valid")
        shape.image = SimpleUploadedFile(
            "valid.png", image.getvalue(), content_type="image/png"
        )

        shape.full_clean()


class CatalogueMediaApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("import_frontend_catalogue", verbosity=0)

    def test_face_shapes_expose_media_slots(self):
        response = self.client.get("/api/v1/catalogue/face-shapes")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        for shape in response.data["results"]:
            self.assertIn("imageUrl", shape)
            self.assertIn("imagePreviewUrl", shape)

    def test_public_media_route_denies_protected_namespace(self):
        response = self.client.get("/media/stylemylook/protected/example.webp")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_protected_media_endpoint_returns_404_for_missing_media(self):
        response = self.client.get("/api/v1/catalogue/media/999999/front")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_protected_media_endpoint_rejects_unknown_view(self):
        response = self.client.get("/api/v1/catalogue/media/999999/top")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_celebrities_endpoint_uses_expected_envelope(self):
        response = self.client.get("/api/v1/catalogue/celebrities")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {"results": [], "shapes": []})

    def test_site_assets_endpoint_uses_expected_envelope(self):
        response = self.client.get("/api/v1/catalogue/site-assets")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {"results": [], "assets": {}})


class FaceShapeDetectionTests(APITestCase):
    def test_detect_requires_an_image(self):
        response = self.client.post(
            "/api/v1/catalogue/face-shape/detect", {}, format="multipart"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["error"]["code"], "invalid_request")
        self.assertIn("image", response.data["error"]["fields"])

    def test_detect_rejects_an_invalid_image(self):
        upload = SimpleUploadedFile(
            "not-an-image.txt", b"not an image", content_type="image/jpeg"
        )
        response = self.client.post(
            "/api/v1/catalogue/face-shape/detect",
            {"image": upload},
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("image", response.data["error"]["fields"])

    def test_classifier_uses_expected_landmark_ratios(self):
        class Landmark:
            def __init__(self, x, y):
                self.x = x
                self.y = y

        landmarks = [Landmark(0.5, 0.5) for _ in range(468)]
        landmarks[10] = Landmark(0.5, 0.2)
        landmarks[152] = Landmark(0.5, 0.8)
        landmarks[234] = Landmark(0.25, 0.5)
        landmarks[454] = Landmark(0.75, 0.5)
        landmarks[172] = Landmark(0.26, 0.65)
        landmarks[397] = Landmark(0.74, 0.65)
        landmarks[127] = Landmark(0.2, 0.3)
        landmarks[356] = Landmark(0.8, 0.3)

        result = classify_landmarks(landmarks)

        self.assertEqual(result["faceShape"], "square")
        self.assertEqual(
            result["metrics"],
            {
                "lengthRatio": 1.2,
                "jawToCheekRatio": 0.96,
                "foreheadToCheekRatio": 1.2,
            },
        )

    def test_classifier_rejects_too_few_landmarks(self):
        self.assertIsNone(classify_landmarks([]))


class ProtectedMediaAccessTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("import_frontend_catalogue", verbosity=0)

    def setUp(self):
        self.temp_dir = tempfile.mkdtemp()
        self.protected_location = media_storage.protected_media_storage.location
        self.public_location = media_storage.public_media_storage.location
        media_storage.protected_media_storage.location = (
            Path(self.temp_dir) / "protected"
        )
        media_storage.public_media_storage.location = Path(self.temp_dir) / "public"

        image = io.BytesIO()
        Image.new("RGB", (32, 32), "white").save(image, format="JPEG")
        self.image_bytes = image.getvalue()

    def tearDown(self):
        media_storage.protected_media_storage.location = self.protected_location
        media_storage.public_media_storage.location = self.public_location
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def _create_media(self):
        pack = PremiumPack.objects.create(
            slug="media-pack",
            name="Media Pack",
            amount_minor=49900,
            currency="INR",
            face_shapes=["square"],
            active=True,
        )
        style = Style.objects.create(
            style_type=Style.Type.HAIRSTYLE,
            slug="media-access-test",
            name="Media Access Test",
            access_tier=Style.AccessTier.PREMIUM,
            premium_pack=pack,
        )
        shape = FaceShape.objects.get(pk="square")
        StyleRecommendation.objects.create(
            style=style,
            face_shape=shape,
            recommendation_id="hair-square-media-access-test",
        )
        style_media = StyleMedia(style=style, face_shape=shape)
        style_media.front_image.save(
            "front.jpg", ContentFile(self.image_bytes), save=False
        )
        style_media.side_image.save(
            "side.jpg", ContentFile(self.image_bytes), save=False
        )
        style_media.save()
        return style, style_media

    def test_locked_premium_media_requires_authentication(self):
        _, style_media = self._create_media()

        front = self.client.get(
            f"/api/v1/catalogue/media/{style_media.pk}/front"
        )
        side = self.client.get(
            f"/api/v1/catalogue/media/{style_media.pk}/side"
        )

        self.assertEqual(front.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(side.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_pack_entitlement_does_not_unlock_card_media(self):
        style, style_media = self._create_media()
        other_pack = PremiumPack.objects.create(
            slug="other-media-pack",
            name="Other Media Pack",
            amount_minor=49900,
            currency="INR",
            face_shapes=["oval"],
            active=True,
        )
        user = User.objects.create_user(
            email="media-owner@example.com", password="A-strong-password-123"
        )
        Entitlement.objects.create(user=user, pack=other_pack)
        self.client.force_authenticate(user=user)

        front = self.client.get(
            f"/api/v1/catalogue/media/{style_media.pk}/front"
        )
        side = self.client.get(
            f"/api/v1/catalogue/media/{style_media.pk}/side"
        )

        self.assertEqual(front.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(side.status_code, status.HTTP_403_FORBIDDEN)

    def test_card_entitlement_unlocks_only_that_card_media(self):
        style, style_media = self._create_media()
        user = User.objects.create_user(
            email="card-media-owner@example.com",
            password="A-strong-password-123",
        )
        Entitlement.objects.create(
            user=user,
            pack=style.premium_pack,
            recommendation_id="hair-square-media-access-test",
            style_type=Style.Type.HAIRSTYLE,
        )
        self.client.force_authenticate(user=user)

        front = self.client.get(
            f"/api/v1/catalogue/media/{style_media.pk}/front"
        )
        side = self.client.get(
            f"/api/v1/catalogue/media/{style_media.pk}/side"
        )

        self.assertEqual(front.status_code, status.HTTP_200_OK)
        self.assertEqual(front["Content-Type"], "image/webp")
        self.assertEqual(side.status_code, status.HTTP_200_OK)
        self.assertEqual(side["Content-Type"], "image/webp")

    def test_other_card_entitlement_cannot_unlock_media(self):
        style, style_media = self._create_media()
        user = User.objects.create_user(
            email="wrong-card-owner@example.com",
            password="A-strong-password-123",
        )
        Entitlement.objects.create(
            user=user,
            pack=style.premium_pack,
            recommendation_id="hair-oval-media-access-test",
            style_type=Style.Type.HAIRSTYLE,
        )
        self.client.force_authenticate(user=user)

        response = self.client.get(
            f"/api/v1/catalogue/media/{style_media.pk}/side"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_unrelated_user_cannot_access_premium_views(self):
        _, style_media = self._create_media()
        user = User.objects.create_user(
            email="media-outsider@example.com", password="A-strong-password-123"
        )
        self.client.force_authenticate(user=user)

        response = self.client.get(
            f"/api/v1/catalogue/media/{style_media.pk}/side"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
