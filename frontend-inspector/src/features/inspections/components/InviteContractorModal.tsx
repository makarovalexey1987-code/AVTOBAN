import { useState, useCallback } from 'react';
import { Modal, Button, Input } from '@/shared/ui';
import type { ParticipantRole, InviteParticipantData } from '../types';

interface InviteContractorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInvite: (data: InviteParticipantData) => void;
  isLoading?: boolean;
  isOptionsLoading?: boolean;
  contractors?: Array<{ id: number; name: string }>;
  users?: Array<{ id: number | string; fullName: string }>;
}

const ROLES: { value: ParticipantRole; label: string }[] = [
  { value: 'INSPECTOR', label: 'Инспектор' },
  { value: 'CONTRACTOR_REP', label: 'Представитель подрядчика' },
  { value: 'OBSERVER', label: 'Наблюдатель' },
];

export function InviteContractorModal({
  isOpen,
  onClose,
  onInvite,
  isLoading,
  isOptionsLoading,
  contractors = [],
  users = [],
}: InviteContractorModalProps) {
  const [participantType, setParticipantType] = useState<'user' | 'contractor'>('user');
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedContractorId, setSelectedContractorId] = useState<number | null>(null);
  const [role, setRole] = useState<ParticipantRole>('INSPECTOR');
  const [invitationDeadline, setInvitationDeadline] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = useCallback(() => {
    setParticipantType('user');
    setSelectedUserId('');
    setSelectedContractorId(null);
    setRole('INSPECTOR');
    setInvitationDeadline('');
    setNotes('');
    setErrors({});
  }, []);

  const handleClose = useCallback(() => {
    resetForm();
    onClose();
  }, [onClose, resetForm]);

  const validate = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (participantType === 'user' && !selectedUserId) {
      newErrors.user = 'Выберите пользователя';
    }
    if (participantType === 'contractor' && !selectedContractorId) {
      newErrors.contractor = 'Выберите подрядчика';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [participantType, selectedUserId, selectedContractorId]);

  const handleSubmit = useCallback(() => {
    if (!validate()) return;

    const data: InviteParticipantData = {
      role,
      invitation_deadline: invitationDeadline || undefined,
      notes: notes || undefined,
    };

    if (participantType === 'user') {
      data.user_id = Number(selectedUserId);
    } else {
      data.contractor_id = selectedContractorId!;
    }

    onInvite(data);
    handleClose();
  }, [
    validate,
    role,
    invitationDeadline,
    notes,
    participantType,
    selectedUserId,
    selectedContractorId,
    onInvite,
    handleClose,
  ]);

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Пригласить участника">
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Тип участника
          </label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="participantType"
                checked={participantType === 'user'}
                onChange={() => setParticipantType('user')}
                className="h-4 w-4"
              />
              <span className="text-sm text-[rgb(var(--color-text))]">Пользователь</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="participantType"
                checked={participantType === 'contractor'}
                onChange={() => setParticipantType('contractor')}
                className="h-4 w-4"
              />
              <span className="text-sm text-[rgb(var(--color-text))]">Подрядчик</span>
            </label>
          </div>
        </div>

        {participantType === 'user' ? (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Пользователь *
            </label>
            <select
              className={`w-full rounded-lg border px-3 py-2 text-sm ${
                errors.user ? 'border-danger-500' : 'border-[rgb(var(--color-border))]'
              } bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]`}
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              <option value="">
                {isOptionsLoading ? 'Загрузка...' : 'Выберите пользователя'}
              </option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.fullName}
                </option>
              ))}
            </select>
            {errors.user && <p className="mt-1 text-sm text-danger-600">{errors.user}</p>}
          </div>
        ) : (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Подрядчик *
            </label>
            <select
              className={`w-full rounded-lg border px-3 py-2 text-sm ${
                errors.contractor ? 'border-danger-500' : 'border-[rgb(var(--color-border))]'
              } bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]`}
              value={selectedContractorId || ''}
              onChange={(e) =>
                setSelectedContractorId(e.target.value ? Number(e.target.value) : null)
              }
            >
              <option value="">
                {isOptionsLoading ? 'Загрузка...' : 'Выберите подрядчика'}
              </option>
              {contractors.map((contractor) => (
                <option key={contractor.id} value={contractor.id}>
                  {contractor.name}
                </option>
              ))}
            </select>
            {errors.contractor && (
              <p className="mt-1 text-sm text-danger-600">{errors.contractor}</p>
            )}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Роль
          </label>
          <select
            className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
            value={role}
            onChange={(e) => setRole(e.target.value as ParticipantRole)}
          >
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Срок подтверждения
          </label>
          <Input
            type="datetime-local"
            value={invitationDeadline}
            onChange={(e) => setInvitationDeadline(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Примечание
          </label>
          <textarea
            className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Дополнительная информация"
          />
        </div>

        <div className="flex justify-end gap-3 border-t border-[rgb(var(--color-border))] pt-4">
          <Button variant="outline" onClick={handleClose}>
            Отмена
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? 'Отправка...' : 'Пригласить'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
