import { Layout } from '@/shared/ui';
import { DeadlineRulesForm } from '../components';

export function DeadlinesPage() {
  return (
    <Layout
      title="Настройка сроков"
      breadcrumbs={[
        { label: 'Администрирование', href: '/' },
        { label: 'Сроки' },
      ]}
    >
      <DeadlineRulesForm />
    </Layout>
  );
}
