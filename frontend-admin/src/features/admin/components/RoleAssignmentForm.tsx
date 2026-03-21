import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button, Badge, Card, CardHeader, CardTitle, CardContent, Modal } from '@/shared/ui';
import { useRoles, useAssignRole, useRevokeRole } from '../hooks';
import type { AdminUser, Role } from '../types';

interface RoleAssignmentFormProps {
  user: AdminUser;
}

export function RoleAssignmentForm({ user }: RoleAssignmentFormProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState<Role | null>(null);

  const { data: allRoles, isLoading: rolesLoading } = useRoles();
  const assignRole = useAssignRole();
  const revokeRole = useRevokeRole();

  const availableRoles = allRoles?.filter(
    (role) => !user.roles.some((r) => r.id === role.id)
  );

  const handleAssign = async (roleId: number) => {
    await assignRole.mutateAsync({ userId: user.id, roleId });
    setIsModalOpen(false);
  };

  const handleRevoke = async () => {
    if (!confirmRevoke) return;
    await revokeRole.mutateAsync({ userId: user.id, roleId: confirmRevoke.id });
    setConfirmRevoke(null);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Роли пользователя</CardTitle>
            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              disabled={!availableRoles?.length}
            >
              <Plus className="mr-2 h-4 w-4" />
              Добавить роль
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {user.roles.length === 0 ? (
            <p className="text-[rgb(var(--color-text-secondary))]">
              У пользователя нет назначенных ролей
            </p>
          ) : (
            <div className="space-y-3">
              {user.roles.map((role) => (
                <div
                  key={role.id}
                  className="flex items-center justify-between rounded-lg border border-[rgb(var(--color-border))] p-4"
                >
                  <div>
                    <div className="font-medium text-[rgb(var(--color-text))]">
                      {role.name}
                    </div>
                    <div className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
                      {role.code}
                    </div>
                    {role.permissions.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {role.permissions.slice(0, 5).map((perm) => (
                          <Badge key={perm} variant="secondary">
                            {perm}
                          </Badge>
                        ))}
                        {role.permissions.length > 5 && (
                          <Badge variant="secondary">
                            +{role.permissions.length - 5}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmRevoke(role)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Добавить роль"
        size="md"
      >
        {rolesLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[rgb(var(--color-primary))] border-t-transparent" />
          </div>
        ) : availableRoles?.length === 0 ? (
          <p className="text-[rgb(var(--color-text-secondary))]">
            Все доступные роли уже назначены
          </p>
        ) : (
          <div className="space-y-2">
            {availableRoles?.map((role) => (
              <button
                key={role.id}
                className="w-full rounded-lg border border-[rgb(var(--color-border))] p-4 text-left transition-colors hover:bg-[rgb(var(--color-bg-secondary))]"
                onClick={() => handleAssign(role.id)}
                disabled={assignRole.isPending}
              >
                <div className="font-medium text-[rgb(var(--color-text))]">
                  {role.name}
                </div>
                <div className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
                  {role.code}
                </div>
              </button>
            ))}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!confirmRevoke}
        onClose={() => setConfirmRevoke(null)}
        title="Подтверждение"
        size="sm"
      >
        <p className="mb-6 text-[rgb(var(--color-text-secondary))]">
          Вы уверены, что хотите отозвать роль "{confirmRevoke?.name}" у пользователя?
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setConfirmRevoke(null)}>
            Отмена
          </Button>
          <Button
            variant="danger"
            onClick={handleRevoke}
            disabled={revokeRole.isPending}
          >
            {revokeRole.isPending ? 'Удаление...' : 'Удалить'}
          </Button>
        </div>
      </Modal>
    </>
  );
}
