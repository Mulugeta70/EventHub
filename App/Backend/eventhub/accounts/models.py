"""User and Organizer models for the accounts app.

Implements a custom user authentication system with email-based login
and support for two user types: attendees and organizers.
"""

import uuid
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class UserManager(BaseUserManager):
    """Custom manager for User model with email-based authentication."""
    
    def _create_user(self, email: str, password: str | None, **extra_fields):
        """Internal method to create and save a user with given email and password.
        
        Args:
            email: User's email address (required and will be normalized)
            password: Optional plaintext password (will be hashed if provided)
            **extra_fields: Additional fields to set on the user
        
        Returns:
            The created User instance
        
        Raises:
            ValueError: If email is not provided
        """
        if not email:
            raise ValueError("The email address must be set")

        email = self.normalize_email(email).lower()
        user = self.model(email=email, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()

        user.save(using=self._db)
        return user

    def create_user(self, email: str, password: str | None = None, **extra_fields):
        """Create a regular user (non-staff, non-superuser).
        
        Args:
            email: User's email address
            password: Optional plaintext password
            **extra_fields: Additional fields
        
        Returns:
            The created User instance
        """
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        return self._create_user(email=email, password=password, **extra_fields)

    def create_superuser(self, email: str, password: str, **extra_fields):
        """Create a superuser with admin privileges.
        
        Args:
            email: User's email address
            password: Plaintext password (required for superusers)
            **extra_fields: Additional fields
        
        Returns:
            The created User instance
        
        Raises:
            ValueError: If is_staff or is_superuser is not True
        """
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True")

        return self._create_user(email=email, password=password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """Custom user model with email-based authentication.
    
    Replaces Django's default User model with a custom implementation that
    uses email as the unique username field. Supports two user types:
    ATTENDEE (event participants) and ORGANIZER (event creators).
    """
    
    # class UserType(models.TextChoices):
    #     """User role choices."""
    #     ATTENDEE = "attendee", "Attendee"
    #     ORGANIZER = "organizer", "Organizer"

    # Use UUID as primary key for better security than sequential integers
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    first_name = models.CharField(max_length=50, blank=True)
    last_name = models.CharField(max_length=50, blank=True)
    email = models.EmailField(unique=True)  # Used as USERNAME_FIELD

    # Account status flags
    is_active = models.BooleanField(default=True)  # Can be disabled to deactivate accounts
    is_staff = models.BooleanField(default=False)  # Admin/staff privileges
    
    # # User role: attendee or organizer
    # user_type = models.CharField(
    #     max_length=20,
    #     choices=UserType.choices,
    #     default=UserType.ATTENDEE,
    # )
    
    # Audit timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Use custom manager for email-based user creation
    objects = UserManager()

    # Authentication configuration
    USERNAME_FIELD = "email"  # Use email instead of username for login
    REQUIRED_FIELDS: list[str] = []  # Email is required but not listed here (handled by default)

    def __str__(self) -> str:
        return self.email
    


class Organizer(models.Model):
    """Profile for users with ORGANIZER role.
    
    Stores organization-specific information. Exists only for users
    with user_type=ORGANIZER. Deleted when the associated User is deleted.
    """
    
    # One user can have at most one organizer profile; one organizer has one user
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,  # Delete organizer profile when user is deleted
        related_name="organizer_profile",  # Access as user.organizer_profile
        primary_key=True,  # Use the same UUID as the User for simplicity
    )
    # The organization/company name
    company = models.CharField(max_length=255)
    # Optional website URL for the organization
    website = models.URLField(blank=True)

    # Audit timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self) -> str:
        return f"{self.company} ({self.user.email})"
