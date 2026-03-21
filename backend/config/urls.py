import os
import re

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path, re_path
from django.views.generic import RedirectView
from django.views.static import serve
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView


def health_view(request):
    return JsonResponse({"status": "ok"}, status=200)


urlpatterns = [
    path("api/health/", health_view),
    path("admin/", admin.site.urls),
    
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
    
    path("api/v1/auth/", include("apps.users.urls")),
    path("api/v1/users/", include("apps.users.urls")),
    path(
        "api/v1/object-types/",
        RedirectView.as_view(url="/api/v1/objects/types/", permanent=False),
    ),
    path("api/v1/objects/", include("apps.objects.urls")),
    path("api/v1/defects/", include("apps.defects.urls")),
    path("api/v1/inspections/", include("apps.inspections.urls")),
    path("api/v1/notifications/", include("apps.notifications.urls")),
    path("api/v1/reports/", include("apps.reports.urls")),
    path("api/v1/acts/", include("apps.reports.urls")),
    path("api/v1/analytics/", include("apps.analytics.urls")),
    path("api/v1/contractor/", include("apps.contractor.urls")),
    path("api/v1/admin/", include("apps.adminpanel.urls")),
]

# По умолчанию включаем раздачу /media/ и при DEBUG=False (nginx → backend), пока явно не DJANGO_SERVE_MEDIA=0|false|no.
_raw_serve = os.environ.get("DJANGO_SERVE_MEDIA")
if _raw_serve is None:
    _serve_media_extra = True
else:
    _serve_media_extra = _raw_serve.strip().lower() not in ("0", "false", "no", "")
_serve_media = settings.DEBUG or _serve_media_extra
# static() подключает /media только при DEBUG=True; при DEBUG=False возвращает [].
# Иначе DJANGO_SERVE_MEDIA не даёт маршрутов — Vite/nginx получают 404 на /media/.
if _serve_media:
    if settings.DEBUG:
        urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    else:
        urlpatterns += [
            re_path(
                r"^%s(?P<path>.*)$"
                % re.escape(settings.MEDIA_URL.lstrip("/")),
                serve,
                {"document_root": settings.MEDIA_ROOT},
            ),
        ]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

    if "debug_toolbar" in settings.INSTALLED_APPS:
        import debug_toolbar
        urlpatterns = [path("__debug__/", include(debug_toolbar.urls))] + urlpatterns
