import logging
import time
import traceback
import uuid

from django.http import JsonResponse
from django.utils.deprecation import MiddlewareMixin

logger = logging.getLogger(__name__)


class RequestLoggingMiddleware(MiddlewareMixin):
    def process_request(self, request):
        request.start_time = time.time()
        request.request_id = str(uuid.uuid4())
        
        logger.info(
            "Request started",
            extra={
                "request_id": request.request_id,
                "method": request.method,
                "path": request.path,
                "user_id": getattr(request.user, "id", None) if hasattr(request, "user") else None,
            }
        )
        return None

    def process_response(self, request, response):
        if hasattr(request, "start_time"):
            duration = time.time() - request.start_time
            duration_ms = int(duration * 1000)
            
            logger.info(
                "Request completed",
                extra={
                    "request_id": getattr(request, "request_id", None),
                    "method": request.method,
                    "path": request.path,
                    "status_code": response.status_code,
                    "duration_ms": duration_ms,
                    "user_id": getattr(request.user, "id", None) if hasattr(request, "user") else None,
                }
            )
        return response

    def process_exception(self, request, exception):
        logger.error(
            "Request exception",
            extra={
                "request_id": getattr(request, "request_id", None),
                "method": request.method,
                "path": request.path,
                "exception": str(exception),
                "user_id": getattr(request.user, "id", None) if hasattr(request, "user") else None,
            },
            exc_info=True
        )
        # Return JSON for API requests so frontend gets machine-readable error
        if request.path.startswith("/api/"):
            return JsonResponse(
                {
                    "detail": str(exception),
                    "type": type(exception).__name__,
                    "traceback": traceback.format_exc(),
                },
                status=500,
            )
        return None


class AuditMiddleware(MiddlewareMixin):
    AUDIT_METHODS = {"POST", "PUT", "PATCH", "DELETE"}
    
    EXCLUDED_PATHS = {
        "/api/v1/auth/login/",
        "/api/v1/auth/logout/",
        "/api/v1/auth/refresh/",
        "/api/docs/",
        "/api/redoc/",
        "/api/schema/",
        "/admin/",
    }

    def should_audit(self, request):
        if request.method not in self.AUDIT_METHODS:
            return False
        
        for excluded in self.EXCLUDED_PATHS:
            if request.path.startswith(excluded):
                return False
        
        return True

    def get_action_from_request(self, request):
        method_action_map = {
            "POST": "CREATE",
            "PUT": "UPDATE",
            "PATCH": "UPDATE",
            "DELETE": "DELETE",
        }
        return method_action_map.get(request.method, "UNKNOWN")

    def process_response(self, request, response):
        if not self.should_audit(request):
            return response
        
        if not hasattr(request, "user") or not request.user.is_authenticated:
            return response
        
        if response.status_code >= 400:
            return response
        
        try:
            from apps.adminpanel.services import AuditService
            
            action = self.get_action_from_request(request)
            
            changes = {}
            if hasattr(request, "data") and request.data:
                changes["request_data"] = self._sanitize_data(dict(request.data))
            
            AuditService.log(
                user=request.user,
                action=action,
                entity=None,
                changes=changes,
                request=request
            )
        except Exception as e:
            logger.error(f"Audit logging error: {e}")
        
        return response

    def _sanitize_data(self, data):
        sensitive_fields = {"password", "token", "secret", "api_key", "access_token", "refresh_token"}
        sanitized = {}
        
        for key, value in data.items():
            if key.lower() in sensitive_fields:
                sanitized[key] = "***REDACTED***"
            elif isinstance(value, dict):
                sanitized[key] = self._sanitize_data(value)
            else:
                sanitized[key] = value
        
        return sanitized
