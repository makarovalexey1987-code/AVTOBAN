from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from apps.users.services import UserService

from .services import ContractorDashboardService
from .serializers import ContractorDashboardSerializer


class ContractorDashboardViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.service = ContractorDashboardService()

    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        user = request.user
        if not UserService.has_role(user, 'CONTRACTOR'):
            return Response(
                {'detail': 'Доступ разрешен только подрядчикам.'},
                status=403
            )
        if not user.contractor_id:
            return Response(
                {'detail': 'Пользователь не привязан к подрядчику.'},
                status=403
            )
        data = self.service.get_dashboard_data(user)
        serializer = ContractorDashboardSerializer(instance=data)
        return Response(serializer.data)
