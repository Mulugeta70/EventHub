# import resend
# from django.conf import settings
# import logging

# resend.api_key = settings.RESEND_API_KEY

# def send_email(to_email, subject, html_message):
#     logger = logging.getLogger(__name__)

#     logger.info("About to send email")
#     logger.info(f"RESEND FROM: {from_email}")
#     logger.info(f"RESEND TO: {to_email}")

#     try:
#         payload = {
#             "from": settings.EMAIL_FROM,
#             "to": [to_email],
#             "subject": subject,
#             "html": html_message,
#         }
#         pass
#     except Exception as e:
#         logger.error(f"Failed to send booking confirmation: {e}")


import resend
from django.conf import settings
import logging

resend.api_key = settings.RESEND_API_KEY

def send_email(to_email, subject, html_message):
    logger = logging.getLogger(__name__)
    from_email = settings.EMAIL_FROM
    logger.info("About to send email")
    logger.info(f"RESEND FROM: {from_email}")
    logger.info(f"RESEND TO: {to_email}")
    try:
        payload = {
            "from": from_email,
            "to": [to_email],
            "subject": subject,
            "html": html_message,
        }
        resend.Emails.send(payload)
    except Exception as e:
        logger.error(f"Failed to send email to {to_email}: {e}")