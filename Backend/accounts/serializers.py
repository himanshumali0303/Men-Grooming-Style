from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User


class UserSerializer(serializers.ModelSerializer):
    displayName = serializers.CharField(source="display_name", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    entitlements = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "email", "displayName", "createdAt", "entitlements"]

    def get_entitlements(self, obj):
        from billing.models import Entitlement

        return [
            {
                "packId": entitlement.pack.slug,
                "status": entitlement.status,
                "grantedAt": entitlement.granted_at,
            }
            for entitlement in Entitlement.objects.filter(
                user=obj, status=Entitlement.Status.ACTIVE
            ).select_related("pack")
        ]


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    displayName = serializers.CharField(
        required=False, allow_blank=True, max_length=120
    )

    def validate_email(self, value):
        email = value.strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return email

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        return User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            display_name=validated_data.get("displayName", ""),
        )


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        email = attrs.get(self.username_field)
        if isinstance(email, str):
            attrs[self.username_field] = email.strip().lower()
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data
