import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MoreHorizontal,
  UserCheck,
  UserX,
  KeyRound,
  Edit,
  Eye,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Button,
  Badge,
  Modal,
} from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { useActivateUser, useDeactivateUser, useResetPassword } from '../hooks';
import type { AdminUser } from '../types';

interface UsersTableProps {
  users: AdminUser[];
  isLoading?: boolean;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (field: string) => void;
}

export function UsersTable({
  users,
  isLoading,
  sortField,
  sortOrder,
  onSort,
}: UsersTableProps) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState<number | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    type: 'activate' | 'deactivate' | 'reset';
    user: AdminUser;
  } | null>(null);

  const activateUser = useActivateUser();
  const deactivateUser = useDeactivateUser();
  const resetPassword = useResetPassword();

  const handleSort = (field: string) => {
    onSort?.(field);
  };

  const renderSortIcon = (field: string) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? (
      <ChevronUp className="h-4 w-4" />
    ) : (
      <ChevronDown className="h-4 w-4" />
    );
  };

  const handleAction = async () => {
    if (!confirmModal) return;

    const { type, user } = confirmModal;

    try {
      if (type === 'activate') {
        await activateUser.mutateAsync(user.id);
      } else if (type === 'deactivate') {
        await deactivateUser.mutateAsync(user.id);
      } else if (type === 'reset') {
        await resetPassword.mutateAsync(user.id);
      }
    } finally {
      setConfirmModal(null);
    }
  };

  const getConfirmMessage = () => {
    if (!confirmModal) return '';
    const { type, user } = confirmModal;
    const name = `${user.first_name} ${user.last_name}`;

    switch (type) {
      case 'activate':
        return `Вы уверены, что хотите активировать пользователя ${name}?`;
      case 'deactivate':
        return `Вы уверены, что хотите деактивировать пользователя ${name}? Пользователь потеряет доступ к системе.`;
      case 'reset':
        return `Вы уверены, что хотите сбросить пароль пользователя ${name}? Новый пароль будет отправлен на email.`;
      default:
        return '';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[rgb(var(--color-primary))] border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead
              className="cursor-pointer select-none"
              onClick={() => handleSort('email')}
            >
              <div className="flex items-center gap-1">
                Email
                {renderSortIcon('email')}
              </div>
            </TableHead>
            <TableHead
              className="cursor-pointer select-none"
              onClick={() => handleSort('last_name')}
            >
              <div className="flex items-center gap-1">
                ФИО
                {renderSortIcon('last_name')}
              </div>
            </TableHead>
            <TableHead>Организация</TableHead>
            <TableHead>Роли</TableHead>
            <TableHead
              className="cursor-pointer select-none"
              onClick={() => handleSort('is_active')}
            >
              <div className="flex items-center gap-1">
                Статус
                {renderSortIcon('is_active')}
              </div>
            </TableHead>
            <TableHead
              className="cursor-pointer select-none"
              onClick={() => handleSort('last_login')}
            >
              <div className="flex items-center gap-1">
                Последний вход
                {renderSortIcon('last_login')}
              </div>
            </TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-[rgb(var(--color-text-secondary))]">
                Пользователи не найдены
              </TableCell>
            </TableRow>
          ) : (
            users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.email}</TableCell>
                <TableCell>
                  {user.last_name} {user.first_name}
                </TableCell>
                <TableCell>{user.organization || '-'}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {user.roles.map((role) => (
                      <Badge key={role.id} variant="secondary">
                        {role.name}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={user.is_active ? 'success' : 'error'}>
                    {user.is_active ? 'Активен' : 'Неактивен'}
                  </Badge>
                </TableCell>
                <TableCell>
                  {user.last_login
                    ? new Date(user.last_login).toLocaleString('ru-RU')
                    : '-'}
                </TableCell>
                <TableCell>
                  <div className="relative">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setMenuOpen(menuOpen === user.id ? null : user.id)}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                    {menuOpen === user.id && (
                      <div
                        className={cn(
                          'absolute right-0 top-full z-10 mt-1 w-48 rounded-lg',
                          'bg-[rgb(var(--color-bg))] shadow-lg border border-[rgb(var(--color-border))]'
                        )}
                      >
                        <button
                          className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-[rgb(var(--color-bg-secondary))]"
                          onClick={() => {
                            navigate(`/users/${user.id}`);
                            setMenuOpen(null);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                          Просмотр
                        </button>
                        <button
                          className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-[rgb(var(--color-bg-secondary))]"
                          onClick={() => {
                            navigate(`/users/${user.id}/edit`);
                            setMenuOpen(null);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                          Редактировать
                        </button>
                        {user.is_active ? (
                          <button
                            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-[rgb(var(--color-bg-secondary))]"
                            onClick={() => {
                              setConfirmModal({ type: 'deactivate', user });
                              setMenuOpen(null);
                            }}
                          >
                            <UserX className="h-4 w-4" />
                            Деактивировать
                          </button>
                        ) : (
                          <button
                            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-green-500 hover:bg-[rgb(var(--color-bg-secondary))]"
                            onClick={() => {
                              setConfirmModal({ type: 'activate', user });
                              setMenuOpen(null);
                            }}
                          >
                            <UserCheck className="h-4 w-4" />
                            Активировать
                          </button>
                        )}
                        <button
                          className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-[rgb(var(--color-bg-secondary))]"
                          onClick={() => {
                            setConfirmModal({ type: 'reset', user });
                            setMenuOpen(null);
                          }}
                        >
                          <KeyRound className="h-4 w-4" />
                          Сбросить пароль
                        </button>
                      </div>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Modal
        isOpen={!!confirmModal}
        onClose={() => setConfirmModal(null)}
        title="Подтверждение действия"
        size="sm"
      >
        <p className="mb-6 text-[rgb(var(--color-text-secondary))]">
          {getConfirmMessage()}
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setConfirmModal(null)}>
            Отмена
          </Button>
          <Button
            variant={confirmModal?.type === 'deactivate' ? 'danger' : 'primary'}
            onClick={handleAction}
            disabled={
              activateUser.isPending ||
              deactivateUser.isPending ||
              resetPassword.isPending
            }
          >
            {activateUser.isPending || deactivateUser.isPending || resetPassword.isPending
              ? 'Выполнение...'
              : 'Подтвердить'}
          </Button>
        </div>
      </Modal>
    </>
  );
}
