import { Link } from 'react-router-dom';
import { Button } from '@/shared/ui';
import { ReportBuilder } from '../components';

export function ReportsPage() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Отчеты
        </h1>
        <Link to="/reports/history">
          <Button variant="secondary">История отчетов</Button>
        </Link>
      </div>

      <ReportBuilder />
    </div>
  );
}
