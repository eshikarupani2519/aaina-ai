
import smtplib
from email.message import EmailMessage

from app.core.config import (
    MAIL_USERNAME,
    MAIL_PASSWORD,
    MAIL_FROM,
    MAIL_SERVER,
    MAIL_PORT
)


def send_reset_email(receiver_email: str, reset_link: str):

    if not all([MAIL_USERNAME, MAIL_PASSWORD, MAIL_FROM]):
        raise RuntimeError("Email configuration is incomplete")

    message = EmailMessage()

    message["Subject"] = "Reset Your Aaina AI Password"
    message["From"] = MAIL_FROM
    message["To"] = receiver_email

    message.set_content(
        f"""
Hello,

We received a request to reset your Aaina AI password.

Click the link below to create a new password:

{reset_link}

This link expires in 15 minutes and can only be used once.

If you did not request this, you can safely ignore this email.

Regards,
Aaina AI Team
"""
    )

    with smtplib.SMTP(MAIL_SERVER, MAIL_PORT) as server:
        server.starttls()
        server.login(MAIL_USERNAME, MAIL_PASSWORD)
        server.send_message(message)
