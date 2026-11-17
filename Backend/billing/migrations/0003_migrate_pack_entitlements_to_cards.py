from django.db import migrations


def migrate_pack_entitlements(apps, schema_editor):
    Entitlement = apps.get_model("billing", "Entitlement")
    Style = apps.get_model("catalogue", "Style")
    StyleRecommendation = apps.get_model("catalogue", "StyleRecommendation")

    pack_entitlements = Entitlement.objects.filter(
        recommendation_id="", status="active"
    ).select_related("pack")

    for entitlement in pack_entitlements.iterator():
        allowed_shapes = set(entitlement.pack.face_shapes or [])
        styles = Style.objects.filter(
            premium_pack_id=entitlement.pack_id,
            access_tier="premium",
        )
        recommendations = StyleRecommendation.objects.filter(
            style__in=styles
        ).select_related("style")
        for recommendation in recommendations.iterator():
            if (
                allowed_shapes
                and recommendation.face_shape_id not in allowed_shapes
            ):
                continue
            Entitlement.objects.get_or_create(
                user_id=entitlement.user_id,
                pack_id=entitlement.pack_id,
                recommendation_id=recommendation.recommendation_id,
                style_type=recommendation.style.style_type,
                defaults={
                    "status": entitlement.status,
                    "source": entitlement.source,
                    "order_id": entitlement.order_id,
                    "granted_at": entitlement.granted_at,
                },
            )


def reverse_migration(apps, schema_editor):
    Entitlement = apps.get_model("billing", "Entitlement")
    Entitlement.objects.exclude(recommendation_id="").delete()


class Migration(migrations.Migration):
    dependencies = [
        ("billing", "0002_remove_entitlement_unique_user_pack_entitlement_and_more"),
        ("catalogue", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(
            migrate_pack_entitlements,
            reverse_migration,
        )
    ]
