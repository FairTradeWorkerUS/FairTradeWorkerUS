import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HomeownerDashboard } from './HomeownerDashboard';
import { ContractorDashboard } from './ContractorDashboard';
import { SubcontractorDashboard } from './SubcontractorDashboard';
import { JobsTab } from './JobsTab';
import { MessagesView } from './MessagesView';
import { UserProfile } from './UserProfile';
import { ContractorBrowser } from './ContractorBrowser';
import { TerritoryPage } from './TerritoryPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { PaymentScreen } from './PaymentScreen';
import { NotificationsPage } from './NotificationsPage';
import type { User } from '@/lib/types';
import type { Job } from '@/lib/types';

interface UnifiedDashboardProps {
  currentUser: User | null;
  activeTab: string;
  onJobSelect?: (job: Job) => void;
  onPostJob?: () => void;
  onJobCreated?: () => void;
}

export function UnifiedDashboard({ 
  currentUser, 
  activeTab, 
  onJobSelect,
  onPostJob,
  onJobCreated 
}: UnifiedDashboardProps) {
  const role = currentUser?.role || 'homeowner';
  const [activeSubTab, setActiveSubTab] = useState<string | null>(null);

  // Core tabs that everyone sees
  if (activeTab === 'home') {
    if (!currentUser) {
      // Show landing page for non-logged-in users
      return (
        <div className="space-y-8">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4">Welcome to FairTradeWorker</h2>
            <p className="text-muted-foreground mb-6">
              Sign in or create an account to get started
            </p>
          </div>
        </div>
      );
    }

    // Role-based dashboard
    switch (role) {
      case 'homeowner':
        return <HomeownerDashboard user={currentUser} activeSubTab={activeSubTab} />;
      case 'contractor':
        return <ContractorDashboard user={currentUser} subTab={activeSubTab} />;
      case 'subcontractor':
        return <SubcontractorDashboard user={currentUser} subTab={activeSubTab} />;
      case 'admin':
        // Admin dashboard is handled separately in App.tsx
        return null;
      default:
        return <HomeownerDashboard user={currentUser} activeSubTab={activeSubTab} />;
    }
  }

  if (activeTab === 'jobs') {
    return (
      <JobsTab 
        user={currentUser || undefined}
        onPostJob={onPostJob}
        onJobSelect={onJobSelect}
      />
    );
  }

  if (activeTab === 'messages') {
    return <MessagesView userId={currentUser?.id || ''} />;
  }

  if (activeTab === 'browse-contractors') {
    return <ContractorBrowser />;
  }

  if (activeTab === 'territories') {
    return <TerritoryPage currentUser={currentUser} />;
  }

  if (activeTab === 'profile') {
    return (
      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <UserProfile 
            user={currentUser} 
            onEditProfile={() => setActiveSubTab('settings')}
          />
        </TabsContent>
        <TabsContent value="settings">
          <SettingsPage />
        </TabsContent>
        <TabsContent value="payments">
          <PaymentScreen onPaymentComplete={() => {}} />
        </TabsContent>
      </Tabs>
    );
  }

  return null;
}

