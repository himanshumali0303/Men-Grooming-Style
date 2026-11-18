import io
import shutil
import tempfile
from pathlib import Path

from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from catalogue import media as media_storage
from catalogue.models import FaceShape, Style, StyleRecommendation


def uploaded_image(name="admin-test.png"):
    buffer = io.BytesIO()
    Image.new("RGB", (24, 24), "white").save(buffer, format="PNG")
    return SimpleUploadedFile(name, buffer.getvalue(), content_type="image/png")


class AdminCatalogueApiTests(APITestCase):
    def setUp(self):
        self.temp_dir = tempfile.mkdtemp()
        self.public_location = media_storage.public_media_storage.location
        media_storage.public_media_storage.location = Path(self.temp_dir) / "public"
        self.staff = User.objects.create_user(
            email="staff@example.com",
            password="A-strong-password-123",
            is_staff=True,
        )
        self.member = User.objects.create_user(
            email="member@example.com", password="A-strong-password-123"
        )

    def tearDown(self):
        media_storage.public_media_storage.location = self.public_location
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_admin_endpoints_require_staff(self):
        anonymous = self.client.get("/api/v1/admin/face-shapes")
        self.assertEqual(anonymous.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(user=self.member)
        forbidden = self.client.get("/api/v1/admin/styles")
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)

    def test_face_shape_crud_and_image_url(self):
        self.client.force_authenticate(user=self.staff)
        created = self.client.post(
            "/api/v1/admin/face-shapes",
            {
                "code": "test-shape",
                "name": "Test Shape",
                "description": "Admin-created shape",
                "recommendationSupported": False,
                "sortOrder": 99,
                "image": uploaded_image(),
            },
            format="multipart",
        )

        self.assertEqual(created.status_code, status.HTTP_201_CREATED, created.data)
        self.assertEqual(created.data["code"], "test-shape")
        self.assertFalse(created.data["recommendationSupported"])
        self.assertTrue(created.data["imageUrl"].endswith(".png"))

        updated = self.client.patch(
            "/api/v1/admin/face-shapes/test-shape",
            {"name": "Renamed Shape", "sortOrder": 7},
            format="json",
        )
        self.assertEqual(updated.status_code, status.HTTP_200_OK)
        self.assertEqual(updated.data["name"], "Renamed Shape")
        self.assertEqual(updated.data["sortOrder"], 7)

        deleted = self.client.delete("/api/v1/admin/face-shapes/test-shape")
        self.assertEqual(deleted.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(FaceShape.objects.filter(pk="test-shape").exists())

    def test_style_image_upload_and_public_image_url(self):
        self.client.force_authenticate(user=self.staff)
        created = self.client.post(
            "/api/v1/admin/styles",
            {
                "styleType": Style.Type.HAIRSTYLE,
                "slug": "admin-style",
                "name": "Admin Style",
                "accessTier": Style.AccessTier.FREE,
                "image": uploaded_image("admin-style.png"),
            },
            format="multipart",
        )

        self.assertEqual(created.status_code, status.HTTP_201_CREATED, created.data)
        style = Style.objects.get(slug="admin-style")
        self.assertTrue(style.image.name.startswith("stylemylook/styles/"))
        self.assertIn("/media/stylemylook/styles/", created.data["imageUrl"])

        public = self.client.get("/api/v1/catalogue/hairstyles/admin-style")
        self.assertEqual(public.status_code, status.HTTP_200_OK)
        self.assertEqual(public.data["imageUrl"], created.data["imageUrl"])

    def test_recommendation_crud_and_protected_face_shape_delete(self):
        shape = FaceShape.objects.create(code="crud-shape", name="CRUD Shape")
        style = Style.objects.create(
            style_type=Style.Type.HAIRSTYLE,
            slug="crud-style",
            name="CRUD Style",
        )
        self.client.force_authenticate(user=self.staff)

        created = self.client.post(
            "/api/v1/admin/recommendations",
            {
                "styleId": style.pk,
                "faceShape": shape.pk,
                "recommendationId": "hair-crud-shape-crud-style",
                "whyItSuits": "Balances the silhouette.",
                "faceShapeAdvice": "Keep volume above the temples.",
                "sortOrder": 2,
            },
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED, created.data)
        self.assertEqual(created.data["styleName"], "CRUD Style")
        self.assertEqual(created.data["faceShapeName"], "CRUD Shape")

        duplicate = self.client.post(
            "/api/v1/admin/recommendations",
            {
                "styleId": style.pk,
                "faceShape": shape.pk,
                "recommendationId": "hair-crud-shape-crud-style-duplicate",
            },
            format="json",
        )
        self.assertEqual(duplicate.status_code, status.HTTP_400_BAD_REQUEST)

        protected = self.client.delete("/api/v1/admin/face-shapes/crud-shape")
        self.assertEqual(protected.status_code, status.HTTP_400_BAD_REQUEST)

        recommendation = StyleRecommendation.objects.get(
            recommendation_id="hair-crud-shape-crud-style"
        )
        deleted = self.client.delete(
            f"/api/v1/admin/recommendations/{recommendation.pk}"
        )
        self.assertEqual(deleted.status_code, status.HTTP_204_NO_CONTENT)
