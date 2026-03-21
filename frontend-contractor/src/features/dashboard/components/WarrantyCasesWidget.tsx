import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent, EmptyState } from '@/shared/ui';
import { Shield } from 'lucide-react';
import { DefectCard } from '@/features/defects/components/DefectCard';
import { WarrantyQuickActions } from '@/features/defects/components/WarrantyQuickActions';
import { useDefectActions } from '@/features/defects/hooks/useDefectActions';
import type { Defect } from '@/shared/types/defect';

interface WarrantyCasesWidgetProps {
  defects?: Defect[];
  isLoading?: boolean;
}

function WarrantyCaseItem({ defect }: { defect: Defect }) {
  const navigate = useNavigate();
  const { accept, isAccepting, submitResolution: _submitResolution, isSubmittingResolution } =
    useDefectActions(defect.id);

  const handleAccept = () => {
    accept(undefined);
  };

  const handleDispute = () => {
    navigate(`/defects/${defect.id}`, { state: { openDispute: true } });
  };

  const handleSubmitResolution = () => {
    navigate(`/defects/${defect.id}`, { state: { openResolution: true } });
  };

  return (
    <div className="space-y-2">
      <DefectCard
        defect={defect}
        showSwipeActions={defect.status === 'assigned'}
        onAccept={defect.status === 'assigned' ? handleAccept : undefined}
        onDispute={defect.status === 'assigned' ? handleDispute : undefined}
      />
      <WarrantyQuickActions
        defect={defect}
        onAccept={handleAccept}
        onDispute={handleDispute}
        onSubmitResolution={handleSubmitResolution}
        isAccepting={isAccepting}
        isSubmitting={isSubmittingResolution}
      />
    </div>
  );
}

export function WarrantyCasesWidget({ defects = [], isLoading }: WarrantyCasesWidgetProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Гарантийные случаи</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-lg bg-secondary-100 dark:bg-secondary-800" />
            ))}
          </div>
        ) : defects.length === 0 ? (
          <EmptyState
            icon={<Shield className="h-8 w-8" />}
            title="Нет гарантийных случаев"
            description="Дефекты с гарантийным типом появятся здесь"
          />
        ) : (
          <div className="space-y-3">
            {defects.slice(0, 5).map((defect) => (
              <WarrantyCaseItem key={defect.id} defect={defect} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
