from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    LoginView,
    LogoutView,
    TokenRefreshView,
    CurrentUserView,
    UserViewSet,
    UserRoleView,
    UserObjectAccessView,
)

router = DefaultRouter()
router.register(r'', UserViewSet, basename='user')

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('me/', CurrentUserView.as_view(), name='current_user'),
    path(
        '<int:user_id>/roles/',
        UserRoleView.as_view(),
        name='user_roles'
    ),
    path(
        '<int:user_id>/roles/<int:role_id>/',
        UserRoleView.as_view(),
        name='user_role_detail'
    ),
    path(
        '<int:user_id>/object-access/',
        UserObjectAccessView.as_view(),
        name='user_object_access'
    ),
    path(
        '<int:user_id>/object-access/<int:object_id>/',
        UserObjectAccessView.as_view(),
        name='user_object_access_detail'
    ),
    path('', include(router.urls)),
]
