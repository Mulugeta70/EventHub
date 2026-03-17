"""Django admin customization for User and Organizer models.

Provides enhanced admin interface for managing users and organizers with custom
list views, filters, search fields, and field organization.
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import Organizer, User
from events.models import Event, Ticket


@admin.register(User)
class UserAdmin(BaseUserAdmin):
	"""Admin interface for User model.
	
	Customizes the display, filtering, and editing of users in Django admin.
	Organizes fields into logical sections (auth, personal, permissions, dates).
	"""
	model = User
	# List view configuration
	ordering = ("email",)
	list_display = ("email", "first_name", "last_name", "is_staff", "is_active")
	list_filter = ("is_staff", "is_active", "is_superuser")
	search_fields = ("email", "first_name", "last_name")

	# Organization of fields in the edit view
	fieldsets = (
		(None, {"fields": ("email", "password")}),
		("Personal info", {"fields": ("first_name", "last_name")}),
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
	# Timestamp fields are auto-managed and should not be edited
	readonly_fields = ("created_at", "updated_at")

	# Configuration for the "add user" form (password fields use password1/password2 for confirmation)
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
					"is_staff",
					"is_active",
				),
			},
		),
	)

	"""Admin interface for Organizer model.
		
	Displays organizer profiles with company info and linked user.
	"""
	def is_organizer(self, obj):
		return hasattr(obj, "organizer_profile")

	is_organizer.boolean = True
	is_organizer.short_description = "Organizer"

# @admin.register(Organizer)
# class OrganizerProfileAdmin(admin.ModelAdmin):
# 	"""Admin interface for Organizer model.
	
# 	Displays organizer profiles with company info and linked user.
# 	"""
# 	list_display = ("company", "website", "user")
# 	search_fields = ("company", "website", "user__email")

@admin.register(Event)
class MyModelAdmin(admin.ModelAdmin):
	'''Admin interface for Event model.
		
	Displays most Event details with linked Organizer id.
	'''
	model = Event

	# List view configuration
	ordering = ("event_id",)
	list_display = ("event_id", "title", "datetime", "location_fk", "capacity", "created_at", "organizer")

@admin.register(Ticket)
class MyModelAdmin(admin.ModelAdmin):
	'''Admin interface for Event model.
		
	Displays all Event details with linked Organizer id.
	'''

	model = Ticket

	# List view configuration
	ordering = ("ticket_id",)
	list_display = ("ticket_id", "created_at", "event_id", "user_id")
