# serializers.py
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from django.db import transaction
from .models import Organizer, User
from django.contrib.auth import authenticate

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    # These are NOT fields on User, so they must be declared explicitly
    company = serializers.CharField(write_only=True, required=False, allow_blank=True)
    website = serializers.URLField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        # If you use username instead of email, swap fields accordingly.
        fields = (
            "id",
            "email",
            "password",
            "first_name",
            "last_name",
            "company",
            "website",
            "user_type",
        )
        extra_kwargs = {
            "email": {"required": True},
        }

    def validate_password(self, value):
        # Uses Django’s AUTH_PASSWORD_VALIDATORS settings
        validate_password(value)
        return value

    #Django rest framework calls this function with is_valid. Starts with field validators and then object level ones
    def validate(self, attrs):
        user_type = attrs.get("user_type", User.UserType.ATTENDEE)
        company = attrs.get("company", "")

        if user_type == User.UserType.ORGANIZER and not company.strip():
            raise serializers.ValidationError(
                {"company": "Company is required when user_type is organizer."}
            )
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        company = validated_data.pop("company", "")
        website = validated_data.pop("website", "")

        with transaction.atomic():
            user = User(**validated_data)
            user.set_password(password)
            user.save()

            if user.user_type == User.UserType.ORGANIZER:
                Organizer.objects.create(user=user, company=company, website=website)

        return user
    

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        email = attrs.get("email")
        password = attrs.get("password")
        
        if not email or not password:
            raise serializers.ValidationError("Email and password are required.")

        user = authenticate(
            request=self.context.get("request"),
            email=email,   # works with custom USERNAME_FIELD = "email"
            password=password,
        )

        if not user:
            raise serializers.ValidationError("Invalid email or password.")

        if not user.is_active:
            raise serializers.ValidationError("User account is disabled.")

        attrs["user"] = user
        return attrs    