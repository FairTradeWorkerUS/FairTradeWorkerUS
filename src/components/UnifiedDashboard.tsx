import { useState, useEffect } from 'react';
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
import { PartnerDashboard } from './PartnerDashboard';
import { WarrantySection } from './WarrantySection';
import { FileAClaim } from './FileAClaim';
import { ContactUsPage } from './ContactUsPage';
import { HelpCenter } from './HelpCenter';
import { ResourceCenter } from '@/pages/ResourceCenter';
import { BlogPage } from '@/pages/BlogPage';
import { CompareContractors } from './CompareContractors';
import { PriceEstimator } from './PriceEstimator';
import { ProjectGallery } from './ProjectGallery';
import { InvoiceGenerator } from './InvoiceGenerator';
import { ExpenseTracker } from './ExpenseTracker';
import { TaxHelper } from './TaxHelper';
import { TrainingAcademy } from '@/pages/TrainingAcademy';
import { SuccessStories } from '@/pages/SuccessStories';
import { CommunityForum } from './CommunityForum';
import { ReviewsTestimonials } from './ReviewsTestimonials';
import { ContractorNetwork } from './ContractorNetwork';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { ProjectManager } from './ProjectManager';
import { ClientPortal } from './ClientPortal';
import { EquipmentInventory } from './EquipmentInventory';
import { TimeTracker } from './TimeTracker';
import { QuoteBuilder } from './QuoteBuilder';
import { ContractorDirectory } from './ContractorDirectory';
import { PaymentProcessing } from './PaymentProcessing';
import { DocumentManager } from './DocumentManager';
import { SchedulingCalendar } from './SchedulingCalendar';
import { CommunicationHub } from './CommunicationHub';
import { NotificationCenter } from './NotificationCenter';
import { AdvancedSearch } from './AdvancedSearch';
import { LeadManagement } from './LeadManagement';
import { CustomerRelationshipManager } from './CustomerRelationshipManager';
import { ReportingSuite } from './ReportingSuite';
import { InventoryManagement } from './InventoryManagement';
import { QualityAssurance } from './QualityAssurance';
import { ComplianceTracker } from './ComplianceTracker';
import { WorkflowAutomation } from './WorkflowAutomation';
import { KnowledgeBase } from './KnowledgeBase';
import { ReferralProgram } from './ReferralProgram';
import { LoyaltyProgram } from './LoyaltyProgram';
import { IntelligenceAPIManager } from './IntelligenceAPI/IntelligenceAPIManager';
import { DispatchMap } from './DispatchMap';
import { First300Page } from '@/pages/First300Page';
import { LearningBrain } from './LearningBrain';
import { OperatorDashboard } from './OperatorDashboard';
import { MyJobsTab } from './MyJobsTab';
import { MyBidsTab } from './MyBidsTab';
import { EarningsDashboard } from './EarningsDashboard';
import { RouteOptimizer } from './RouteOptimizer';
import { AILearningDashboard } from './AILearningDashboard';
import { OwnedCountiesDashboard } from './OwnedCountiesDashboard';
import { ContractorSkillsPage } from './ContractorSkillsPage';
import { ActiveJobsView } from './ActiveJobsView';
import { CompletedJobsView } from './CompletedJobsView';
import { RoutePlanView } from './RoutePlanView';
import { EarningsView } from './EarningsView';
import { FindHelpView } from './FindHelpView';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import type { User, Territory, OperatorProfile, Earnings } from '@/lib/types';
import type { Job } from '@/lib/types';
import { dataStore } from '@/lib/store';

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
    // Role-based dashboard - show dashboards for logged-in users
    if (currentUser) {
      switch (role) {
        case 'homeowner':
          return <HomeownerDashboard user={currentUser} activeSubTab={activeSubTab} />;
        case 'contractor':
          return <ContractorDashboard user={currentUser} subTab={activeSubTab} />;
        case 'subcontractor':
          return <SubcontractorDashboard user={currentUser} subTab={activeSubTab} />;
        case 'admin':
          // Admin home page
          return (
            <div className="space-y-6">
              <div className="text-center py-8">
                <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
                <p className="text-muted-foreground">Platform management and analytics</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Platform Analytics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">View comprehensive platform metrics and insights</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>User Management</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Manage users, roles, and permissions</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>System Health</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Monitor platform performance and status</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          );
        default:
          return <HomeownerDashboard user={currentUser} activeSubTab={activeSubTab} />;
      }
    }
    // For non-logged-in users, return null so App.tsx can show the original home screen
    return null;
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
    // Restrict homeowners from browsing contractors directly - they must post a job first
    if (currentUser?.role === 'homeowner') {
      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
          <Card className="p-8 max-w-md">
            <h2 className="text-2xl font-bold mb-4">Post a Job First</h2>
            <p className="text-muted-foreground mb-6">
              To connect with contractors, please post a job first. Once you post a job, you'll be able to browse and compare contractor profiles who match your project.
            </p>
            <Button 
              onClick={() => {
                if (onPostJob) {
                  onPostJob();
                }
              }}
              className="w-full"
            >
              Post a Job
            </Button>
          </Card>
        </div>
      );
    }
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

  // All legacy pages - ensure nothing is lost
  if (activeTab === 'partners') return <PartnerDashboard activeSubTab={activeSubTab} />;
  if (activeTab === 'warranty') {
    if (activeSubTab === 'file-claim') return <FileAClaim />;
    return <WarrantySection onFileClaimClick={() => {}} currentUserId={currentUser?.id} />;
  }
  if (activeTab === 'contact') return <ContactUsPage />;
  if (activeTab === 'help') return <HelpCenter />;
  if (activeTab === 'settings') return <SettingsPage />;
  if (activeTab === 'resources') return <ResourceCenter />;
  if (activeTab === 'blog') return <BlogPage />;
  if (activeTab === 'compare') return <CompareContractors />;
  if (activeTab === 'estimator') return <PriceEstimator />;
  if (activeTab === 'gallery') return <ProjectGallery />;
  if (activeTab === 'invoice') return <InvoiceGenerator />;
  if (activeTab === 'expenses') return <ExpenseTracker />;
  if (activeTab === 'tax') return <TaxHelper />;
  if (activeTab === 'training') return <TrainingAcademy />;
  if (activeTab === 'success') return <SuccessStories />;
  if (activeTab === 'forum') return <CommunityForum />;
  if (activeTab === 'reviews') return <ReviewsTestimonials />;
  if (activeTab === 'network') return <ContractorNetwork />;
  if (activeTab === 'analytics') return <AnalyticsDashboard />;
  if (activeTab === 'projects') return <ProjectManager />;
  if (activeTab === 'portal') return <ClientPortal />;
  if (activeTab === 'equipment') return <EquipmentInventory />;
  if (activeTab === 'time') return <TimeTracker />;
  if (activeTab === 'quote') return <QuoteBuilder />;
  if (activeTab === 'directory') return <ContractorDirectory />;
  if (activeTab === 'payments') return <PaymentProcessing />;
  if (activeTab === 'documents') return <DocumentManager />;
  if (activeTab === 'schedule') return <SchedulingCalendar />;
  if (activeTab === 'communication') return <CommunicationHub />;
  if (activeTab === 'notifications-center') return <NotificationCenter />;
  if (activeTab === 'notifications') return <NotificationsPage />;
  if (activeTab === 'payment') return <PaymentScreen onPaymentComplete={() => {}} />;
  if (activeTab === 'search') return <AdvancedSearch />;
  if (activeTab === 'leads') return <LeadManagement />;
  if (activeTab === 'crm') return <CustomerRelationshipManager />;
  if (activeTab === 'reports') return <ReportingSuite />;
  if (activeTab === 'inventory') return <InventoryManagement />;
  if (activeTab === 'quality') return <QualityAssurance />;
  if (activeTab === 'compliance') return <ComplianceTracker />;
  if (activeTab === 'workflows') return <WorkflowAutomation />;
  if (activeTab === 'knowledge') return <KnowledgeBase />;
  if (activeTab === 'referrals') return <ReferralProgram />;
  if (activeTab === 'loyalty') return <LoyaltyProgram />;
  if (activeTab === 'api') return <IntelligenceAPIManager userId={currentUser?.id || ''} />;
  if (activeTab === 'dispatch') return <DispatchMap />;
  if (activeTab === 'learning') {
    return (
      <div className="min-h-screen bg-background -m-8 p-8">
        <div className="container max-w-6xl mx-auto px-4 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              The AI Learns From Every Job
            </h1>
            <p className="text-xl text-muted-foreground mt-4 max-w-2xl mx-auto">
              Every completed job — whether you upload an invoice or give feedback — makes every future estimate more accurate.
            </p>
          </div>
          <LearningBrain />
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 text-center">
              <div className="text-2xl font-semibold">Real Jobs Only</div>
              <p className="text-muted-foreground mt-2">No synthetic data. Only real outcomes from your jobs.</p>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-2xl font-semibold">Zero Click Learning</div>
              <p className="text-muted-foreground mt-2">Just upload invoice photos — AI reads and learns automatically.</p>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-2xl font-semibold">Exponential Growth</div>
              <p className="text-muted-foreground mt-2">Accuracy compounds. 10 jobs → smarter. 100 jobs → unbeatable.</p>
            </Card>
          </div>
        </div>
      </div>
    );
  }
  if (activeTab === 'first300') return <First300Page />;

  // Contractor-specific navigation items
  if (activeTab === 'my-jobs' && currentUser && (currentUser.role === 'contractor' || currentUser.role === 'subcontractor')) {
    return <MyJobsTab user={currentUser} />;
  }

  if (activeTab === 'my-bids' && currentUser && (currentUser.role === 'contractor' || currentUser.role === 'subcontractor')) {
    return <MyBidsTab user={currentUser} />;
  }

  if (activeTab === 'active' && currentUser && (currentUser.role === 'contractor' || currentUser.role === 'subcontractor')) {
    return <ActiveJobsView user={currentUser} />;
  }

  if (activeTab === 'route-plan' && currentUser && (currentUser.role === 'contractor' || currentUser.role === 'subcontractor')) {
    return <RoutePlanView user={currentUser} />;
  }

  if (activeTab === 'completed' && currentUser && (currentUser.role === 'contractor' || currentUser.role === 'subcontractor')) {
    return <CompletedJobsView user={currentUser} />;
  }

  if (activeTab === 'earnings' && currentUser && (currentUser.role === 'contractor' || currentUser.role === 'subcontractor')) {
    return <EarningsView user={currentUser} />;
  }

  if (activeTab === 'ai-learning' && currentUser && (currentUser.role === 'contractor' || currentUser.role === 'subcontractor')) {
    return <AILearningDashboard contractorId={currentUser.id} />;
  }

  if (activeTab === 'find-help' && currentUser && (currentUser.role === 'contractor' || currentUser.role === 'subcontractor')) {
    return <FindHelpView user={currentUser} />;
  }

  if (activeTab === 'my-territories' && currentUser && currentUser.role === 'contractor') {
    return <OwnedCountiesDashboard user={currentUser} />;
  }

  if (activeTab === 'skills' && currentUser && (currentUser.role === 'contractor' || currentUser.role === 'subcontractor')) {
    return <ContractorSkillsPage user={currentUser} />;
  }

  // Subcontractor-specific routes (these also work for contractors)
  // Most subcontractor tools use the same components as contractors
  // Quotes, Invoices, Schedule, Analytics, Projects, Expenses, Tax Helper, Equipment, Time Tracker, Documents, Communication
  // These are already routed above (quote, invoice, schedule, analytics, projects, expenses, tax, equipment, time, documents, communication)

  // Operator Dashboard for territory operators
  if (activeTab === 'operator-dashboard') {
    if (currentUser?.role !== 'operator') {
      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
          <Card className="p-8 max-w-md">
            <h2 className="text-2xl font-bold mb-4">Operator Dashboard</h2>
            <p className="text-muted-foreground mb-6">
              This dashboard is only available for territory operators. Claim a territory to access operator features.
            </p>
            <Button 
              onClick={() => {
                // Navigate to territories
                window.location.hash = 'territories';
              }}
              className="w-full"
            >
              View Territories
            </Button>
          </Card>
        </div>
      );
    }
    
    // Load operator data
    return <OperatorDashboardLoader currentUser={currentUser} />;
  }

  return null;
}

// Helper component to load operator data
function OperatorDashboardLoader({ currentUser }: { currentUser: User }) {
  const [operatorProfile, setOperatorProfile] = useState<OperatorProfile | null>(null);
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOperatorData();
  }, [currentUser]);

  const loadOperatorData = async () => {
    try {
      // Load territories owned by this operator
      const allTerritories = await dataStore.getTerritories();
      const operatorTerritories = allTerritories.filter(t => t.operatorId === currentUser.id);
      setTerritories(operatorTerritories);

      // Create or load operator profile
      const profile: OperatorProfile = {
        userId: currentUser.id,
        territories: operatorTerritories.map(t => t.id),
        totalEarnings: 0,
        totalInvestment: 0,
        approvedContractors: 0,
      };
      setOperatorProfile(profile);
    } catch (error) {
      console.error('Failed to load operator data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading operator dashboard...</p>
        </div>
      </div>
    );
  }

  if (!operatorProfile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
        <Card className="p-8 max-w-md">
          <h2 className="text-2xl font-bold mb-4">No Operator Profile</h2>
          <p className="text-muted-foreground mb-6">
            Unable to load operator profile. Please contact support.
          </p>
        </Card>
      </div>
    );
  }

  return <OperatorDashboard operatorProfile={operatorProfile} territories={territories} />;
}

