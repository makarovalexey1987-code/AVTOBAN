import { Layout, Card, CardContent } from '@/shared/ui';
import { AuditLogViewer } from '../components';

export function AuditPage() {
  return (
    <Layout
      title="Журнал аудита"
      breadcrumbs={[
        { label: 'Администрирование', href: '/' },
        { label: 'Журнал аудита' },
      ]}
    >
      <Card>
        <CardContent className="pt-6">
          <AuditLogViewer />
        </CardContent>
      </Card>
    </Layout>
  );
}
