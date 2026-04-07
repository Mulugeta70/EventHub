from datetime import datetime, UTC
from django.utils import timezone
from urllib.parse import urlencode

from django.urls import reverse

# normalize event fields
# handles missing values
def get_calendar_event_data(event):
    if timezone.is_naive(event.datetime):
        start_time = timezone.make_aware(event.datetime, timezone.get_default_timezone())
    else:
        start_time = event.datetime

    return {
        "event_id": event.event_id,
        "title": event.title,
        "description": event.description if event.description else "",
        "start_time": format_datetime(start_time),
        "end_time": None,
        "location": event.location.title if event.location else "",
        "capacity": event.capacity,
    }

# convert datetime into Google Calendar/ iCalendar format (UTC, ISO 8601)
def format_datetime(dt):
    if timezone.is_naive(dt):
        dt = timezone.make_aware(dt, timezone.get_default_timezone())
    return dt.astimezone(UTC).strftime("%Y%m%dT%H%M%SZ")

# escape special characters for iCalendar format
def escape_ics_text(text):
    return text.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")

# build Google Calendar link
def generate_google_calendar_url(event_data):
    if event_data["end_time"]:
        dates = f"{event_data['start_time']}/{event_data['end_time']}"
    else:
        dates = event_data["start_time"]
    
    params = {
        "action": "TEMPLATE",
        "text": event_data["title"],
        "details": event_data["description"],
        "location": event_data["location"],
        "dates": dates,
    }

    return f"https://calendar.google.com/calendar/render?{urlencode(params)}"

# build iCalendar content
def generate_ics_content(event_data, event_id):
    title = escape_ics_text(event_data["title"])
    description = escape_ics_text(event_data["description"])
    location = escape_ics_text(event_data["location"])
    
    dtend_line = f"DTEND:{event_data['end_time']}\n" if event_data["end_time"] else ""

    ics_content = f"""BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Your Organization//Your Product//EN
BEGIN:VEVENT
UID:{event_id}
DTSTAMP:{format_datetime(timezone.now())}
DTSTART:{event_data["start_time"]}
{dtend_line}
SUMMARY:{title}
DESCRIPTION:{description}
LOCATION:{location}
END:VEVENT
END:VCALENDAR"""

    return ics_content

def build_ics_download_url(request, event_id):
    return request.build_absolute_uri(reverse("save_event_ics", args=[event_id]))