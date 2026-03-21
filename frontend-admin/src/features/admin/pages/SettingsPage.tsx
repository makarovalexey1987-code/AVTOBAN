import { Layout } from '@/shared/ui';
import { SystemSettings } from '../components';

export function SettingsPage() {
  return (
    <Layout
      title="Системные настройки"
      breadcrumbs={[
        { label: 'Администрирование', href: '/' },
        { label: 'Настройки' },
      ]}
    >
      <SystemSettings />
    </Layout>
  );
}
