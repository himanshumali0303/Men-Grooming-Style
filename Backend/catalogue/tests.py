from django.core.management import call_command
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from billing.models import Entitlement, PremiumPack
from catalogue.models import Style, StyleRecommendation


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
        Entitlement.objects.create(user=user, pack=pack)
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

    def test_entitlement_scope_limits_shape_access(self):
        style = Style.objects.get(
            style_type=Style.Type.HAIRSTYLE, slug="crew-cut"
        )
        pack = PremiumPack.objects.create(
            slug="oval-only",
            name="Oval Only",
            amount_minor=9900,
            currency="INR",
            face_shapes=["oval"],
            active=True,
        )
        style.access_tier = Style.AccessTier.PREMIUM
        style.premium_pack = pack
        style.save(update_fields=["access_tier", "premium_pack", "updated_at"])
        user = User.objects.create_user(
            email="scope@example.com", password="A-strong-password-123"
        )
        Entitlement.objects.create(user=user, pack=pack)
        self.client.force_authenticate(user=user)

        covered = self.client.get(
            "/api/v1/catalogue/hairstyles/crew-cut?faceShape=oval"
        )
        uncovered = self.client.get(
            "/api/v1/catalogue/hairstyles/crew-cut?faceShape=square"
        )

        self.assertEqual(covered.data["access"]["state"], "owned")
        self.assertEqual(uncovered.data["access"]["state"], "locked")

    def test_invalid_pagination_is_rejected(self):
        response = self.client.get("/api/v1/catalogue/hairstyles?pageSize=101")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("pageSize", response.data["error"]["fields"])
