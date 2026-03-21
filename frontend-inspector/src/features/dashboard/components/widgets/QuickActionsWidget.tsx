import { useNavigate } from 'react-router-dom';
import { Plus, ClipboardList, FileText } from 'lucide-react';
import { CollapsibleCard, Button } from '@/shared/ui';

export function QuickActionsWidget() {
  const navigate = useNavigate();

  const actions = [
    {
      id: 'create-defect',
      label: 'Создать дефект',
      icon: Plus,
      path: '/defects/new',
      variant: 'primary' as const,
    },
    {
      id: 'create-inspection',
      label: 'Создать осмотр',
      icon: ClipboardList,
      path: '/inspections/new',
      variant: 'secondary' as const,
    },
    {
      id: 'create-report',
      label: 'Сформировать отчет',
      icon: FileText,
      path: '/reports/new',
      variant: 'secondary' as const,
    },
  ];

  return (
    <CollapsibleCard
      id="quickActions"
      title="Быстрые действия"
      defaultOpen={false}
      className="h-full"
    >
      <div className="flex flex-col gap-3">
        {actions.map((action) => (
          <Button
            key={action.id}
            variant={action.variant}
            onClick={() => navigate(action.path)}
            leftIcon={<action.icon className="h-4 w-4" />}
            className="w-full justify-start"
          >
            {action.label}
          </Button>
        ))}
      </div>
    </CollapsibleCard>
  );
}
