import { Link } from 'react-router-dom';
import { Button } from '@/shared/ui';
import { ReportHistory } from '../components';

export function ReportHistoryPage() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          История отчетов
        </h1>
        <Link to="/reports">
          <Button>Создать отчет</Button>
        </Link>
      </div>

      <ReportHistory />
    </div>
  );
}
