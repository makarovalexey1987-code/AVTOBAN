import { useAuthContext } from '@/app/providers';
import { useDashboardData } from '../hooks/useDashboardData';
import { DashboardTabs } from '../components/DashboardTabs';

export function DashboardPage() {
  const { user } = useAuthContext();
  const { data, isLoading } = useDashboardData();

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-[rgb(var(--color-text-secondary))]">
          {user?.fullName}
        </p>
      </div>

      <DashboardTabs
        stats={data?.stats}
        awaitingAction={data?.awaitingAction}
        inProgress={data?.inProgress}
        inspectionInvites={data?.inspectionInvites}
        notifications={data?.notifications}
        warrantyCases={data?.warrantyCases}
        myObjects={data?.myObjects}
        warrantyObligations={data?.warrantyObligations}
        isLoading={isLoading}
      />
    </>
  );
}
