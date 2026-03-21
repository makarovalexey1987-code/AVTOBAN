import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/ui';
import { DefectForm } from '../components';

export function DefectCreatePage() {
  const navigate = useNavigate();

  return (
    <div className="w-full py-2">
      <div className="mb-6 flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">
          Создание дефекта
        </h1>
      </div>

      <DefectForm />
    </div>
  );
}
