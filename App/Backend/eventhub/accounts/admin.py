"""Django admin customization for User and Organizer models.

Provides enhanced admin interface for managing users and organizers with custom
list views, filters, search fields, and field organization.
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import Organizer, User
from events.models import Event, Ticket, EventReport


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
	list_display = ("event_id", "title", "datetime", "location", "capacity", "created_at", "organizer")

@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
	'''Admin interface for Event model.
		
	Displays all Event details with linked Organizer id.
	'''

	model = Ticket

	# List view configuration
	ordering = ("ticket_id",)
	list_display = ("ticket_id", "created_at", "event_id", "user_id")

from django.contrib import messages
from django.utils.html import format_html

@admin.action(description="Delete selected reported events")
def delete_reported_events(modeladmin, request, queryset):
	deleted_count = 0

	for report in queryset.select_related("event"):
		if report.event:
			report.event.delete()
			deleted_count += 1

	modeladmin.message_user(
		request,
		f"{deleted_count} reported event(s) deleted.",
		level=messages.SUCCESS,
	)
 
@admin.register(EventReport)
class EventReportAdmin(admin.ModelAdmin):
	model = EventReport

	ordering = ("-created_at",)
	list_display = ("report_id", "event_link", "user", "reason", "short_details", "created_at")
	list_filter = ("reason", "created_at")
	search_fields = ("event__title", "user__email", "details")
	readonly_fields = ("created_at",)
	fields = ("event", "user", "reason", "details", "created_at")
	actions = [delete_reported_events]

	def event_link(self, obj):
		if obj.event:
			return format_html(
				'<a href="/admin/events/event/{}/change/">{}</a>',
				obj.event.event_id,
				obj.event.title,
			)
		return "-"

	event_link.short_description = "Event"

	def short_details(self, obj):
		if not obj.details:
			return "-"
		return obj.details[:60] + ("..." if len(obj.details) > 60 else "")

	short_details.short_description = "Details"