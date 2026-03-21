import { Layout } from '@/shared/ui';
import { ExportBuilder } from '../components';

export function ExportPage() {
  return (
    <Layout
      title="Экспорт данных"
      breadcrumbs={[
        { label: 'Администрирование', href: '/' },
        { label: 'Экспорт' },
      ]}
    >
      <ExportBuilder />
    </Layout>
  );
}
