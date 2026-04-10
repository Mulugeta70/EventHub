# import logging

# from django.template.loader import render_to_string
# from .providers import send_email

# logger = logging.getLogger(__name__)

# REMINDER_TIME = 15 # minutes before event to send reminder

# def send_onboarding_email(user):
#     """
#     Sends welcome email after a user signs up.
#     """ 
#     # receipient
#     to_email = user.email
    
#     # subject
#     subject = "Welcome to EventHub!"
    
#     # template context
#     context = {
#         "first_name": user.first_name,
#         "login_url": None, # TODO: add maybe
#     }
#     # render template
#     html_message = render_to_string(
#         "notifications/onboarding.html",
#         context
#     )
    
#     # send email
#     try:
#         send_email(
#             to_email=to_email,
#             subject=subject,
#             html_message=html_message
#         )
#     except Exception as e:
#         logger.error(f"Failed to send onboarding email to {to_email}: {e}")
    
# def send_booking_confirmation(ticket):
#     """
#     Sends booking confirmation email after a user books an event.
#     """ 
#     # receipient
#     user = ticket.user
#     event = ticket.event
#     to_email = user.email
    
#     # subject
#     subject = "Booking Confirmed for " + event.title
        
#     # template context
#     context = {
#         "first_name": f"{user.first_name} {user.last_name}",
#         "event_title": event.title,
#         "event_datetime": event.datetime,
#         "event_location": event.location.title if event.location else "Online",
#     }
#     # render template
#     html_message = render_to_string(
#         "notifications/booking_confirmation.html",
#         context
#     )
    
#     # send email
#     try:
#         send_email(
#             to_email=to_email,
#             subject=subject,
#             html_message=html_message
#         )
#     except Exception as e:
#         logger.error(f"Failed to send booking confirmation to {to_email}: {e}")
    
# def send_event_reminder(ticket):
#     """
#     Sends event reminder email to the user.
#     """ 
#     # receipient
#     user = ticket.user
#     event = ticket.event
    
#     to_email = user.email
    
#     # subject
#     subject = f"Event Reminder: {event.title} is starting soon!"
    
#     # template context
#     context = {
#         "first_name": f"{user.first_name} {user.last_name}",
#         "event_title": event.title,
#         "event_datetime": event.datetime,
#         "event_location": event.location.title if event.location else "Online",
#         "reminder_timing": f"{REMINDER_TIME} minutes"
#     }
#     # render template
#     html_message = render_to_string(
#         "notifications/event_reminder.html",
#         context
#     )
    
#     # send email
#     try:
#         send_email(
#             to_email=to_email,
#             subject=subject,
#             html_message=html_message
#         )
#     except Exception as e:
#         logger.error(f"Failed to send event reminder to {to_email}: {e}")



import logging
from django.template.loader import render_to_string
from .providers import send_email

logger = logging.getLogger(__name__)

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
    try:
        send_email(
            to_email=to_email,
            subject=subject,
            html_message=html_message
        )
    except Exception as e:
        logger.error(f"Failed to send onboarding email to {to_email}: {e}")

    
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
        "event_datetime": event.datetime,
        "event_location": event.location.title if event.location else "Online",
    }
    # render template
    html_message = render_to_string(
        "notifications/booking_confirmation.html",
        context
    )
    
    # send email
    try:
        send_email(
            to_email=to_email,
            subject=subject,
            html_message=html_message
        )
    except Exception as e:
        logger.error(f"Failed to send booking confirmation to {to_email}: {e}")

    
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
        "event_location": event.location.title if event.location else "Online",
        "reminder_timing": f"{REMINDER_TIME} minutes"
    }
    # render template
    html_message = render_to_string(
        "notifications/event_reminder.html",
        context
    )
    
    # send email
    try:
        send_email(
            to_email=to_email,
            subject=subject,
            html_message=html_message
        )
    except Exception as e:
        logger.error(f"Failed to send event reminder to {to_email}: {e}")


def send_password_reset_email(user, reset_url):
    """
    Sends a password reset email with a tokenized link.
    """
    to_email = user.email
    subject = "Reset your EventHub password"

    context = {
        "first_name": user.first_name or "there",
        "reset_url": reset_url,
    }

    html_message = render_to_string(
        "notifications/password_reset.html",
        context,
    )

    try:
        send_email(
            to_email=to_email,
            subject=subject,
            html_message=html_message,
        )
    except Exception as e:
        logger.error(f"Failed to send password reset email to {to_email}: {e}")