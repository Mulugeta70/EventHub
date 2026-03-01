from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import Organizer, User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
	model = User
	ordering = ("email",)
	list_display = ("email", "first_name", "last_name", "user_type", "is_staff", "is_active")
	list_filter = ("user_type", "is_staff", "is_active", "is_superuser")
	search_fields = ("email", "first_name", "last_name")

	fieldsets = (
		(None, {"fields": ("email", "password")}),
		("Personal info", {"fields": ("first_name", "last_name", "user_type")}),
		(
			"Permissions",
			{
				"fields": (
					"is_active",
					"is_staff",
					"is_superuser",
					"groups",
					"user_permissions",
				)
			},
		),
		("Important dates", {"fields": ("last_login", "created_at", "updated_at")}),
	)
	readonly_fields = ("created_at", "updated_at")

	add_fieldsets = (
		(
			None,
			{
				"classes": ("wide",),
				"fields": (
					"email",
					"password1",
					"password2",
					"first_name",
					"last_name",
					"user_type",
					"is_staff",
					"is_active",
				),
			},
		),
	)


@admin.register(Organizer)
class OrganizerProfileAdmin(admin.ModelAdmin):
	list_display = ("company", "website", "user")
	search_fields = ("company", "website", "user__email")
