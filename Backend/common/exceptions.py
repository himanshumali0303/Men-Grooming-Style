from django.http import Http404
from rest_framework.exceptions import (
    APIException,
    AuthenticationFailed,
    MethodNotAllowed,
    NotAuthenticated,
    NotFound,
    PermissionDenied,
    Throttled,
    ValidationError,
)
from rest_framework.views import exception_handler


class Conflict(APIException):
    status_code = 409
    default_detail = "The request conflicts with the current state."
    default_code = "conflict"


class ServiceUnavailable(APIException):
    status_code = 503
    default_detail = "The requested service is temporarily unavailable."
    default_code = "service_unavailable"


def _as_messages(value):
    if isinstance(value, dict):
        return {key: _as_messages(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        messages = []
        for item in value:
            converted = _as_messages(item)
            if isinstance(converted, list):
                messages.extend(converted)
            else:
                messages.append(converted)
        return messages
    return [str(value)]


def api_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        return None

    fields = None
    message = "Request failed."

    if isinstance(exc, ValidationError):
        code = "invalid_request"
        message = "Request validation failed."
        details = response.data
        if isinstance(details, dict):
            fields = _as_messages(details)
        elif isinstance(details, list):
            fields = {"nonFieldErrors": _as_messages(details)}
        else:
            fields = {"nonFieldErrors": [str(details)]}
    elif isinstance(exc, NotAuthenticated):
        code = "authentication_required"
        message = "Authentication credentials were not provided or are invalid."
    elif isinstance(exc, AuthenticationFailed):
        code = "authentication_required"
        message = "Authentication credentials were not provided or are invalid."
    elif isinstance(exc, PermissionDenied):
        code = "permission_denied"
        message = "You do not have permission to perform this action."
    elif isinstance(exc, (NotFound, Http404)):
        code = "not_found"
        message = "The requested resource was not found."
    elif isinstance(exc, MethodNotAllowed):
        code = "method_not_allowed"
        message = "This method is not allowed for this resource."
    elif isinstance(exc, Throttled):
        code = "rate_limited"
        message = "Too many requests. Please try again later."
    elif isinstance(exc, APIException):
        code = getattr(exc, "default_code", "request_failed")
        if isinstance(exc, Conflict):
            code = "conflict"
        elif isinstance(exc, ServiceUnavailable):
            code = "service_unavailable"
        detail = response.data
        if isinstance(detail, dict):
            message = str(detail.get("detail", message))
            fields = _as_messages(detail) if len(detail) > 1 else None
        elif isinstance(detail, list):
            message = " ".join(str(item) for item in detail)
        else:
            message = str(detail)
    else:
        code = "request_failed"
        message = str(getattr(exc, "detail", message))

    error = {"code": code, "message": message}
    if fields:
        error["fields"] = fields
    response.data = {"error": error}
    return response
