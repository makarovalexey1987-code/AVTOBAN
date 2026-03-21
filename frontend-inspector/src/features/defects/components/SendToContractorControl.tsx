import { useMemo, useState } from 'react';
import { Send, UserPlus } from 'lucide-react';
import { Button, CompactSelect, Modal } from '@/shared/ui';
import { useAssignContractor, useChangeStatus, useStatuses } from '../hooks';
import type { Defect } from '../types';
import { useContractors } from '@/features/objects/hooks';
import { useUIStore } from '@/app/store/uiStore';

interface SendToContractorControlProps {
  defect: Defect;
  buttonText?: string;
}

function normalizeStatusCode(defect: Defect): string {
  const raw = defect.status?.code ?? defect.status_code ?? '';
  return String(raw).toUpperCase();
}

export function SendToContractorControl({
  defect,
  buttonText,
}: SendToContractorControlProps) {
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [contractorId, setContractorId] = useState<number | undefined>(
    defect.assigned_contractor_id ?? defect.assigned_contractor?.id ?? undefined
  );

  const addToast = useUIStore((s) => s.addToast);
  const assignContractor = useAssignContractor();
  const changeStatus = useChangeStatus();
  const { data: contractors } = useContractors();
  const { data: statuses } = useStatuses();

  const contractorOptions = useMemo(
    () =>
      contractors?.map((contractor) => ({
        id: contractor.id,
        name: contractor.name,
      })) ?? [],
    [contractors]
  );

  const statusCode = normalizeStatusCode(defect);
  const isInitialStatus = Boolean(defect.status?.is_initial) || statusCode === 'NEW' || statusCode === 'REGISTERED';
  const hasAssignedContractor = Boolean(defect.assigned_contractor_id ?? defect.assigned_contractor?.id);
  const assignedStatusId = statuses?.find((status) => status.code === 'ASSIGNED')?.id;
  const isPending = assignContractor.isPending || changeStatus.isPending;

  if (!isInitialStatus) {
    return null;
  }

  const defaultButtonText = hasAssignedContractor ? 'Передать' : 'Назначить';

  const advanceToContractor = async (selectedContractorId?: number) => {
    const nextContractorId =
      selectedContractorId ?? defect.assigned_contractor_id ?? defect.assigned_contractor?.id;

    if (!nextContractorId) {
      setIsAssignOpen(true);
      return;
    }

    try {
      const contractorChanged = nextContractorId !== defect.assigned_contractor_id;

      if (contractorChanged) {
        await assignContractor.mutateAsync({ id: defect.id, contractorId: nextContractorId });
      }

      const needsManualStatusChange =
        statusCode === 'NEW' || (statusCode === 'REGISTERED' && !contractorChanged);

      if (needsManualStatusChange) {
        if (!assignedStatusId) {
          throw new Error('Статус ASSIGNED не найден');
        }
        await changeStatus.mutateAsync({
          id: defect.id,
          statusId: String(assignedStatusId),
          comment: 'Передан подрядчику',
        });
      }

      setIsAssignOpen(false);
      addToast({
        type: 'success',
        title: 'Дефект передан подрядчику',
        message: 'Подрядчик назначен, дефект переведён в работу подрядчика',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Ошибка передачи',
        message: err instanceof Error ? err.message : 'Не удалось передать дефект подрядчику',
      });
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        leftIcon={hasAssignedContractor ? <Send className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
        onClick={() => {
          if (hasAssignedContractor) {
            void advanceToContractor();
            return;
          }
          setIsAssignOpen(true);
        }}
        disabled={isPending}
      >
        {buttonText ?? defaultButtonText}
      </Button>

      <Modal
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        title="Назначить подрядчика"
        size="2xl"
      >
        <div className="space-y-4">
          <p className="text-sm text-[rgb(var(--color-text-secondary))]">
            Выберите подрядчика для дефекта `{defect.code}`.
          </p>
          <CompactSelect
            label="Подрядчик"
            options={contractorOptions}
            value={contractorId}
            onChange={(value) => setContractorId(value as number | undefined)}
            placeholder="Выберите подрядчика"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsAssignOpen(false)}>
              Отмена
            </Button>
            <Button
              onClick={() => void advanceToContractor(contractorId)}
              disabled={!contractorId || isPending}
            >
              Назначить и передать
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
