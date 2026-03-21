from rest_framework import status
from rest_framework.exceptions import APIException
from rest_framework.response import Response


class ServiceUnavailable(APIException):
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    default_detail = "Service temporarily unavailable, try again later."
    default_code = "service_unavailable"


class ConflictError(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = "Conflict with current state of the resource."
    default_code = "conflict"


class BadRequestError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "Bad request."
    default_code = "bad_request"


class NotFoundError(APIException):
    status_code = status.HTTP_404_NOT_FOUND
    default_detail = "Resource not found."
    default_code = "not_found"


class ForbiddenError(APIException):
    status_code = status.HTTP_403_FORBIDDEN
    default_detail = "You do not have permission to perform this action."
    default_code = "forbidden"


class ValidationError(APIException):
    status_code = status.HTTP_422_UNPROCESSABLE_ENTITY
    default_detail = "Validation error."
    default_code = "validation_error"


def custom_exception_handler(exc, context):
    from rest_framework.views import exception_handler as drf_exception_handler
    from django.conf import settings
    from rest_framework import status

    response = drf_exception_handler(exc, context)

    if response is not None:
        response.data["status_code"] = response.status_code

        if hasattr(exc, "default_code"):
            response.data["error_code"] = exc.default_code

        return response

    # Unhandled exception: return JSON with error details when DEBUG (for debugging)
    if getattr(settings, "DEBUG", False):
        import traceback
        return Response(
            {
                "detail": str(exc),
                "type": type(exc).__name__,
                "status_code": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "traceback": traceback.format_exc(),
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    return None
