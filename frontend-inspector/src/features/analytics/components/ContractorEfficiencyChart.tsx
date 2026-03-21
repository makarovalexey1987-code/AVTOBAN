import { Card, CardHeader, CardTitle, CardContent, Spinner, Badge } from '@/shared/ui';
import { useContractorEfficiency } from '../hooks';
import type { AnalyticsFilters } from '../types';

interface ContractorEfficiencyChartProps {
  filters: AnalyticsFilters;
}

export function ContractorEfficiencyChart({ filters }: ContractorEfficiencyChartProps) {
  const { data, isLoading, error } = useContractorEfficiency(filters);

  const getEfficiencyColor = (rate: number): 'success' | 'warning' | 'danger' => {
    if (rate >= 80) return 'success';
    if (rate >= 50) return 'warning';
    return 'danger';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Эффективность подрядчиков</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="flex justify-center items-center h-64">
            <Spinner className="w-8 h-8" />
          </div>
        )}

        {error && (
          <div className="flex justify-center items-center h-64 text-red-500">
            Ошибка загрузки данных
          </div>
        )}

        {data && data.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    Подрядчик
                  </th>
                  <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    Всего
                  </th>
                  <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    В срок
                  </th>
                  <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    С просрочкой
                  </th>
                  <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    В работе
                  </th>
                  <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    Ср. время (дн.)
                  </th>
                  <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    Эффективность
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.map((contractor) => (
                  <tr
                    key={contractor.id}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <td className="py-3 px-2 text-gray-900 dark:text-white">
                      {contractor.name}
                    </td>
                    <td className="py-3 px-2 text-center text-gray-700 dark:text-gray-300">
                      {contractor.total_defects}
                    </td>
                    <td className="py-3 px-2 text-center text-green-600 dark:text-green-400">
                      {contractor.resolved_on_time}
                    </td>
                    <td className="py-3 px-2 text-center text-red-600 dark:text-red-400">
                      {contractor.resolved_late}
                    </td>
                    <td className="py-3 px-2 text-center text-yellow-600 dark:text-yellow-400">
                      {contractor.in_progress}
                    </td>
                    <td className="py-3 px-2 text-center text-gray-700 dark:text-gray-300">
                      {(contractor.avg_resolution_days ?? 0).toFixed(1)}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <Badge variant={getEfficiencyColor(contractor.efficiency_rate ?? 0)}>
                        {(contractor.efficiency_rate ?? 0).toFixed(0)}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && data.length === 0 && (
          <div className="flex justify-center items-center h-64 text-gray-500">
            Нет данных за выбранный период
          </div>
        )}
      </CardContent>
    </Card>
  );
}
