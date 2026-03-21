from django.conf import settings
from rest_framework import status, viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

from .models import User, Role
from .permissions import IsAdmin
from .serializers import (
    UserSerializer,
    UserCreateSerializer,
    UserUpdateSerializer,
    LoginSerializer,
    AssignRoleSerializer,
    GrantObjectAccessSerializer,
)
from .services import UserService


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data['user']
        refresh = RefreshToken.for_user(user)

        response = Response({
            'user': UserSerializer(user).data,
            'accessToken': str(refresh.access_token),
            'refreshToken': str(refresh),
            'message': 'Вход выполнен успешно.'
        })

        response.set_cookie(
            key=settings.SIMPLE_JWT.get('AUTH_COOKIE', 'access_token'),
            value=str(refresh.access_token),
            httponly=True,
            secure=settings.SIMPLE_JWT.get('AUTH_COOKIE_SECURE', True),
            samesite=settings.SIMPLE_JWT.get('AUTH_COOKIE_SAMESITE', 'Lax'),
            max_age=int(
                settings.SIMPLE_JWT.get(
                    'ACCESS_TOKEN_LIFETIME'
                ).total_seconds()
            )
        )

        response.set_cookie(
            key=settings.SIMPLE_JWT.get('REFRESH_COOKIE', 'refresh_token'),
            value=str(refresh),
            httponly=True,
            secure=settings.SIMPLE_JWT.get('AUTH_COOKIE_SECURE', True),
            samesite=settings.SIMPLE_JWT.get('AUTH_COOKIE_SAMESITE', 'Lax'),
            max_age=int(
                settings.SIMPLE_JWT.get(
                    'REFRESH_TOKEN_LIFETIME'
                ).total_seconds()
            )
        )

        return response


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.COOKIES.get(
            settings.SIMPLE_JWT.get('REFRESH_COOKIE', 'refresh_token')
        )

        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except TokenError:
                pass

        response = Response({
            'message': 'Выход выполнен успешно.'
        })

        response.delete_cookie(
            settings.SIMPLE_JWT.get('AUTH_COOKIE', 'access_token')
        )
        response.delete_cookie(
            settings.SIMPLE_JWT.get('REFRESH_COOKIE', 'refresh_token')
        )

        return response


class TokenRefreshView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.data.get('refreshToken') or request.COOKIES.get(
            settings.SIMPLE_JWT.get('REFRESH_COOKIE', 'refresh_token')
        )

        if not refresh_token:
            return Response(
                {'error': 'Refresh token не найден.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            refresh = RefreshToken(refresh_token)
            access_token = str(refresh.access_token)
            new_refresh_token = str(refresh)

            response = Response({
                'accessToken': access_token,
                'refreshToken': new_refresh_token,
                'message': 'Токен обновлен успешно.'
            })

            response.set_cookie(
                key=settings.SIMPLE_JWT.get('AUTH_COOKIE', 'access_token'),
                value=access_token,
                httponly=True,
                secure=settings.SIMPLE_JWT.get('AUTH_COOKIE_SECURE', True),
                samesite=settings.SIMPLE_JWT.get('AUTH_COOKIE_SAMESITE', 'Lax'),
                max_age=int(
                    settings.SIMPLE_JWT.get(
                        'ACCESS_TOKEN_LIFETIME'
                    ).total_seconds()
                )
            )

            return response

        except TokenError:
            return Response(
                {'error': 'Недействительный refresh token.'},
                status=status.HTTP_401_UNAUTHORIZED
            )


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        serializer = UserUpdateSerializer(
            request.user,
            data=request.data,
            partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSerializer(request.user).data)


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        if self.action in ['update', 'partial_update']:
            return UserUpdateSerializer
        return UserSerializer

    def get_queryset(self):
        return User.objects.select_related('contractor').prefetch_related(
            'user_roles__role',
            'object_accesses'
        ).all()

    def perform_destroy(self, instance):
        instance.is_active = False
        instance.save()


class UserRoleView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request, user_id):
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response(
                {'error': 'Пользователь не найден.'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = AssignRoleSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        role = Role.objects.get(id=serializer.validated_data['role_id'])
        UserService.assign_role(user, role, request.user)

        return Response({
            'message': 'Роль назначена успешно.',
            'user': UserSerializer(user).data
        })

    def delete(self, request, user_id, role_id):
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response(
                {'error': 'Пользователь не найден.'},
                status=status.HTTP_404_NOT_FOUND
            )

        try:
            role = Role.objects.get(id=role_id)
        except Role.DoesNotExist:
            return Response(
                {'error': 'Роль не найдена.'},
                status=status.HTTP_404_NOT_FOUND
            )

        if UserService.revoke_role(user, role):
            return Response({
                'message': 'Роль отозвана успешно.',
                'user': UserSerializer(user).data
            })

        return Response(
            {'error': 'У пользователя нет данной роли.'},
            status=status.HTTP_400_BAD_REQUEST
        )


class UserObjectAccessView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request, user_id):
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response(
                {'error': 'Пользователь не найден.'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = GrantObjectAccessSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        UserService.grant_object_access(
            user,
            serializer.validated_data['object_id'],
            serializer.validated_data['access_type'],
            request.user
        )

        return Response({
            'message': 'Доступ предоставлен успешно.',
            'user': UserSerializer(user).data
        })

    def delete(self, request, user_id, object_id):
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response(
                {'error': 'Пользователь не найден.'},
                status=status.HTTP_404_NOT_FOUND
            )

        access_type = request.query_params.get('access_type')

        if UserService.revoke_object_access(user, object_id, access_type):
            return Response({
                'message': 'Доступ отозван успешно.',
                'user': UserSerializer(user).data
            })

        return Response(
            {'error': 'Доступ не найден.'},
            status=status.HTTP_400_BAD_REQUEST
        )
