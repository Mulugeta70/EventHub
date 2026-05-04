# """REST Framework serializers for user registration and authentication.

# Provides serializers for handling user signup (with optional organizer profile)
# and login operations. Includes password validation and business logic enforcement.
# """

# # serializers.py
# from django.contrib.auth.password_validation import validate_password
# from rest_framework import serializers
# from django.db import transaction
# from .models import Organizer, User
# from django.contrib.auth import authenticate

# class RegisterSerializer(serializers.ModelSerializer):
#     """Serializer for user registration (signup).
    
#     Handles creating a new User with optional Organizer profile.
#     - Attendees: basic user account
#     - Organizers: user account + linked Organizer record with company info
#     """
    
#     USER_TYPE_CHOICES = (('attendee', 'Attendee'), ('organizer', 'Organizer'))
#     user_type = serializers.ChoiceField(choices=USER_TYPE_CHOICES, write_only=True, default='attendee')      

#     # These are NOT fields on User, so they must be declared explicitly
#     # They're used to populate the related Organizer model
#     company = serializers.CharField(write_only=True, required=False, allow_blank=True)
#     website = serializers.URLField(write_only=True, required=False, allow_blank=True)

#     password = serializers.CharField(write_only=True, min_length=8)
#     class Meta:
#         model = User
#         # If you use username instead of email, swap fields accordingly.
#         fields = (
#             "id",
#             "email",
#             "password",
#             "first_name",
#             "last_name",
#             "company",
#             "website",
#             "user_type",
#         )
#         extra_kwargs = {
#             "email": {"required": True},
#         }

#     def validate_password(self, value):     # Uses Django’s AUTH_PASSWORD_VALIDATORS settings
#         try:
#             validate_password(value)
#         except serializers.ValidationError as e:
#             raise serializers.ValidationError(e.detail)
#         return value

#     def validate(self, attrs):
#         """Object-level validation called by is_valid() after field validators.
        
#         Enforces that organizers must provide a company name.
#         """
#         if attrs.get("user_type") == "organizer":
#             if not attrs.get("company"):
#                 raise serializers.ValidationError(
#                     {"company": "Company is required when user_type is organizer."}
#                 )
#         return attrs

#     @transaction.atomic
#     def create(self, validated_data):
#         """Create User and optionally Organizer records in a single transaction.
        
#         Extracts password and organizer fields, creates user with hashed password,
#         then creates Organizer profile if user_type is ORGANIZER.
#         """
#         user_type = validated_data.pop("user_type") # not stored on User, but used to determine if Organizer profile is needed
#         company = validated_data.pop("company", "")
#         website = validated_data.pop("website", "")

#         email = validated_data.pop("email")
#         password = validated_data.pop("password")
#         user = User.objects.create_user(
#             email=email,
#             password=password, 
#             **validated_data
#             )

#         if user_type == "organizer":
#             Organizer.objects.create(
#                 user=user, 
#                 company=company, 
#                 website=website or "",
#             )   

#         return user

# class LoginSerializer(serializers.Serializer):
#     """Serializer for user login.
    
#     Authenticates a user by email and password. On successful validation,
#     populates the 'user' field with the authenticated User object.
#     """
    
#     email = serializers.EmailField()
#     password = serializers.CharField(write_only=True, trim_whitespace=False)

#     def validate(self, attrs):
#         """Authenticate user by email and password.
        
#         Checks that credentials are not empty and valid, then sets the
#         'user' field if authentication succeeds and account is active.
#         """
#         email = attrs.get("email")
#         password = attrs.get("password")
        
#         if not email or not password:
#             raise serializers.ValidationError("Email and password are required.")

#         # Use custom authenticate() 
#         user = authenticate(
#             request=self.context.get("request"),
#             email=email,   # works with custom USERNAME_FIELD = "email"
#             password=password,
#         )

#         if not user:
#             raise serializers.ValidationError("Invalid email or password.")

#         if not user.is_active:
#             raise serializers.ValidationError("User account is disabled.")

#         # Validated data now includes the authenticated user
#         attrs["user"] = user
#         return attrs    
    
# class UserSerializer(serializers.ModelSerializer):
#     """Serializer for User model, used for returning user data in responses.
    
#     Excludes sensitive fields like password and permissions. Can be extended
#     to include related Organizer info if needed.
#     """
#     user_type = serializers.SerializerMethodField()
#     company = serializers.CharField(source="organizer_profile.company", read_only=True)
#     website = serializers.CharField(source="organizer_profile.website", read_only=True)

#     class Meta:
#         model = User
#         fields = (
#             "id", "email", "first_name", "last_name",
#             "user_type", "company", "website"
#         )
        
#     def get_user_type(self, obj):
#         if hasattr(obj, "organizer_profile"):
#             return "organizer"
#         else:
#             return "attendee"
            
#     def get_company(self, obj):
#         if hasattr(obj, "organizer_profile"):
#             return obj.organizer_profile.company
#         return ""
        
#     def get_website(self, obj):
#         if hasattr(obj, "organizer_profile"):
#             return obj.organizer_profile.website
#         return ""




"""REST Framework serializers for user registration and authentication.

Provides serializers for handling user signup (with optional organizer profile)
and login operations. Includes password validation and business logic enforcement.
"""

# serializers.py
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from django.db import transaction
from .models import Organizer, User
from django.contrib.auth import authenticate

class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for user registration (signup).
    
    Handles creating a new User with optional Organizer profile.
    - Attendees: basic user account
    - Organizers: user account + linked Organizer record with company info
    """
    
    USER_TYPE_CHOICES = (('attendee', 'Attendee'), ('organizer', 'Organizer'))
    user_type = serializers.ChoiceField(choices=USER_TYPE_CHOICES, write_only=True, default='attendee')      

    # These are NOT fields on User, so they must be declared explicitly
    # They're used to populate the related Organizer model
    company = serializers.CharField(write_only=True, required=False, allow_blank=True)
    website = serializers.URLField(write_only=True, required=False, allow_blank=True)

    password = serializers.CharField(write_only=True, min_length=8)
    class Meta:
        model = User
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
        try:
            validate_password(value)
        except serializers.ValidationError as e:
            raise serializers.ValidationError(e.detail)
        return value

    def validate(self, attrs):
        """Object-level validation called by is_valid() after field validators.
        
        Enforces that organizers must provide a company name.
        """
        if attrs.get("user_type") == "organizer":
            if not attrs.get("company"):
                raise serializers.ValidationError(
                    {"company": "Company is required when user_type is organizer."}
                )
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        """Create User and optionally Organizer records in a single transaction.
        
        Extracts password and organizer fields, creates user with hashed password,
        then creates Organizer profile if user_type is ORGANIZER.
        """
        user_type = validated_data.pop("user_type")
        company = validated_data.pop("company", "")
        website = validated_data.pop("website", "")

        email = validated_data.pop("email")
        password = validated_data.pop("password")
        user = User.objects.create_user(
            email=email,
            password=password,
            **validated_data
        )

        if user_type == "organizer":
            Organizer.objects.create(
                user=user,
                company=company,
                website=website or "",
            )

        return user

class LoginSerializer(serializers.Serializer):
    """Serializer for user login.
    
    Authenticates a user by email and password. On successful validation,
    populates the 'user' field with the authenticated User object.
    """
    
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        """Authenticate user by email and password."""
        email = attrs.get("email")
        password = attrs.get("password")
        
        if not email or not password:
            raise serializers.ValidationError("Email and password are required.")

        user = authenticate(
            request=self.context.get("request"),
            email=email,
            password=password,
        )

        if not user:
            raise serializers.ValidationError("Invalid email or password.")

        if not user.is_active:
            raise serializers.ValidationError("User account is disabled.")

        attrs["user"] = user
        return attrs

class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model, used for returning user data in responses."""
    user_type = serializers.SerializerMethodField()
    company = serializers.CharField(source="organizer_profile.company", read_only=True)
    website = serializers.CharField(source="organizer_profile.website", read_only=True)

    class Meta:
        model = User
        fields = (
            "id", "email", "first_name", "last_name",
            "user_type", "company", "website"
        )

    def get_user_type(self, obj):
        if obj.is_staff:
            return "admin"
        if hasattr(obj, "organizer_profile"):
            return "organizer"
        return "attendee"

    def get_company(self, obj):
        if hasattr(obj, "organizer_profile"):
            return obj.organizer_profile.company
        return ""

    def get_website(self, obj):
        if hasattr(obj, "organizer_profile"):
            return obj.organizer_profile.website
        return ""




