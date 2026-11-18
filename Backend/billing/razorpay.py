from django.conf import settings

from common.exceptions import ServiceUnavailable


def get_client():
    if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
        raise ServiceUnavailable("Razorpay is not configured.")
    try:
        import razorpay
    except ImportError:
        raise ServiceUnavailable("The Razorpay SDK is not installed.")

    return razorpay.Client(
        auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
    )
