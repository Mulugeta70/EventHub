from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta

from events.models import Event, Ticket
from notifications.services import send_event_reminder

REMINDER_TIME = timedelta(minutes=15) # Send reminder 15 minutes before the event starts)

class Command(BaseCommand):
    help = "Send reminder emails for upcoming events"
    
    def handle(self, * args, **kwargs):
        
        # get current time
        now = timezone.now()
        reminder_time = now + REMINDER_TIME
        
        tickets = Ticket.objects.filter(
            event__datetime__gte=now,
            event__datetime__lte=reminder_time,
            event__reminder_sent=False
        )
        
        for ticket in tickets:
            send_event_reminder(ticket.user, ticket.event)
            
            ticket.event.remnder_sent = True
            ticket.event.save()
                
            self.stdout.write(self.style.SUCCESS(f"Sent reminders for event: {event.title}"))
        