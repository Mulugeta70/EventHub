from django.template.loader import render_to_string
from .providers import send_email

REMINDER_TIME = 15 # minutes before event to send reminder

def send_onboarding_email(user):
    """
    Sends welcome email after a user signs up.
    """ 
    # receipient
    to_email = user.email
    
    # subject
    subject = "Welcome to EventHub!"
    
    # template context
    context = {
        "first_name": user.first_name,
        "login_url": None, # TODO: add maybe
    }

    # render template
    html_message = render_to_string(
        "notifications/onboarding.html",
        context
    )
    
    # send email
    send_email(
        to_email=to_email,
        subject=subject,
        html_message=html_message
    )
    
def send_booking_confirmation(ticket):
    """
    Sends booking confirmation email after a user books an event.
    """ 
    # receipient
    user = ticket.user
    event = ticket.event

    to_email = user.email
    
    # subject
    subject = "Booking Confirmed for " + event.title
        
    # template context
    context = {
        "first_name": f"{user.first_name} {user.last_name}",
        "event_title": event.title,
        "event_datetime": ticket.event.datetime,
        "event_location": ticket.event.location.title
    }

    # render template
    html_message = render_to_string(
        "notifications/booking_confirmation.html",
        context
    )
    
    # send email
    send_email(
        to_email=to_email,
        subject=subject,
        html_message=html_message
    )
    
def send_event_reminder(ticket):
    """
    Sends event reminder email to the user.
    """ 
    # receipient
    user = ticket.user
    event = ticket.event
    
    to_email = user.email
    
    # subject
    subject = f"Event Reminder: {event.title} is starting soon!"
    
    # template context
    context = {
        "first_name": f"{user.first_name} {user.last_name}",
        "event_title": event.title,
        "event_datetime": event.datetime,
        "event_location": event.location.title,
        "reminder_timing": f"{REMINDER_TIME} minutes"
    }

    # render template
    html_message = render_to_string(
        "notifications/event_reminder.html",
        context
    )
    
    # send email
    send_email(
        to_email=to_email,
        subject=subject,
        html_message=html_message
    )