"""Django admin customization for User, Organizer, Event, Ticket, and EventReport models."""

from django.contrib import admin, messages
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.db.models import Count
from django.utils.html import format_html

from .models import Organizer, User
from events.models import Event, Ticket, EventReport


@admin.action(description="Ban selected accounts")
def ban_users(modeladmin, request, queryset):
    updated = queryset.update(is_active=False)
    modeladmin.message_user(request, f"{updated} account(s) banned.", messages.SUCCESS)


@admin.action(description="Unban selected accounts")
def unban_users(modeladmin, request, queryset):
    updated = queryset.update(is_active=True)
    modeladmin.message_user(request, f"{updated} account(s) unbanned.", messages.SUCCESS)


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


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin interface for User model."""

    model = User
    ordering = ("email",)
    list_display = (
        "email",
        "first_name",
        "last_name",
        "is_staff",
        "is_active",
        "is_organizer",
        "event_report_count",
    )
    list_filter = ("is_staff", "is_active", "is_superuser")
    search_fields = ("email", "first_name", "last_name")
    actions = [ban_users, unban_users]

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
                    "is_staff",
                    "is_active",
                ),
            },
        ),
    )

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.annotate(num_event_reports=Count("event_reports"))

    def event_report_count(self, obj):
        return obj.num_event_reports

    event_report_count.short_description = "Reports made"

    def is_organizer(self, obj):
        return hasattr(obj, "organizer_profile")

    is_organizer.boolean = True
    is_organizer.short_description = "Organizer"


# @admin.register(Organizer)
# class OrganizerProfileAdmin(admin.ModelAdmin):
#     """Admin interface for Organizer model."""
#
#     list_display = ("company", "website", "user")
#     search_fields = ("company", "website", "user__email")


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    """Admin interface for Event model."""

    model = Event
    ordering = ("event_id",)
    list_display = (
        "event_id",
        "title",
        "datetime",
        "location",
        "capacity",
        "created_at",
        "organizer",
    )


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    """Admin interface for Ticket model."""

    model = Ticket
    ordering = ("ticket_id",)
    list_display = ("ticket_id", "created_at", "event_id", "user_id")


@admin.register(EventReport)
class EventReportAdmin(admin.ModelAdmin):
    """Admin interface for EventReport model."""

    model = EventReport

    ordering = ("-created_at",)
    list_display = (
        "report_id",
        "event_link",
        "user",
        "reason",
        "short_details",
        "created_at",
    )
    list_filter = ("reason", "created_at", "event__organizer")
    search_fields = ("event__title", "user__email", "details")
    readonly_fields = ("created_at",)
    fields = ("event", "user", "reason", "details", "created_at")
    date_hierarchy = "created_at"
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