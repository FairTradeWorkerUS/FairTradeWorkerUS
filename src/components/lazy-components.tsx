// Lazy-loaded component exports for code splitting
import { lazy } from 'react';

// Dashboard components - lazy load
export const ContractorDashboard = lazy(() => 
  import('./ContractorDashboard').then(m => ({ default: m.ContractorDashboard }))
);

export const HomeownerDashboard = lazy(() => 
  import('./HomeownerDashboard').then(m => ({ default: m.HomeownerDashboard }))
);

export const SubcontractorDashboard = lazy(() => 
  import('./SubcontractorDashboard').then(m => ({ default: m.SubcontractorDashboard }))
);

export const PartnerDashboard = lazy(() => 
  import('./PartnerDashboard').then(m => ({ default: m.PartnerDashboard }))
);

// Heavy components - lazy load
export const AnalyticsDashboard = lazy(() => 
  import('./AnalyticsDashboard').then(m => ({ default: m.AnalyticsDashboard }))
);

export const AILearningDashboard = lazy(() => 
  import('./AILearningDashboard').then(m => ({ default: m.AILearningDashboard }))
);

export const AdminLearningDashboard = lazy(() => 
  import('./AdminDashboard/AdminLearningDashboard').then(m => ({ default: m.AdminLearningDashboard }))
);

export const AdminRevenueDashboard = lazy(() => 
  import('./AdminRevenueDashboard').then(m => ({ default: m.AdminRevenueDashboard }))
);

export const IntelligenceAPIManager = lazy(() => 
  import('./IntelligenceAPI/IntelligenceAPIManager').then(m => ({ default: m.IntelligenceAPIManager }))
);

export const APIDocumentationScreen = lazy(() => 
  import('./IntelligenceAPI/APIDocumentationScreen').then(m => ({ default: m.APIDocumentationScreen }))
);

// Map components - lazy load
export const TerritoryPage = lazy(() => 
  import('./TerritoryPage').then(m => ({ default: m.TerritoryPage }))
);

export const DispatchMap = lazy(() => 
  import('./DispatchMap').then(m => ({ default: m.DispatchMap }))
);

export const TerritoryMiniMap = lazy(() => 
  import('./TerritoryMiniMap').then(m => ({ default: m.TerritoryMiniMap }))
);

// Job components - lazy load
export const JobBrowser = lazy(() => 
  import('./JobBrowser').then(m => ({ default: m.JobBrowser }))
);

export const JobsTab = lazy(() => 
  import('./JobsTab').then(m => ({ default: m.JobsTab }))
);

export const UnifiedJobPost = lazy(() => 
  import('./UnifiedJobPost').then(m => ({ default: m.UnifiedJobPost }))
);

export const JobDetailsScreen = lazy(() => 
  import('./JobDetailsScreen').then(m => ({ default: m.JobDetailsScreen }))
);

export const JobUpdatesPanel = lazy(() => 
  import('./JobUpdatesPanel').then(m => ({ default: m.JobUpdatesPanel }))
);

// Other heavy components
export const MarketplaceBrowse = lazy(() => 
  import('./MarketplaceBrowse').then(m => ({ default: m.MarketplaceBrowse }))
);

export const MessagesView = lazy(() => 
  import('./MessagesView').then(m => ({ default: m.MessagesView }))
);

export const ContractorBrowser = lazy(() => 
  import('./ContractorBrowser').then(m => ({ default: m.ContractorBrowser }))
);

export const ReferralSystem = lazy(() => 
  import('./ReferralSystem').then(m => ({ default: m.ReferralSystem }))
);

export const PaymentManagement = lazy(() => 
  import('./PaymentManagement').then(m => ({ default: m.PaymentManagement }))
);

export const PaymentScreen = lazy(() => 
  import('./PaymentScreen').then(m => ({ default: m.PaymentScreen }))
);

export const WarrantySection = lazy(() => 
  import('./WarrantySection').then(m => ({ default: m.WarrantySection }))
);

export const FileAClaim = lazy(() => 
  import('./FileAClaim').then(m => ({ default: m.FileAClaim }))
);

export const NotificationsPage = lazy(() => 
  import('./NotificationsPage').then(m => ({ default: m.NotificationsPage }))
);

export const ApprovalDashboard = lazy(() => 
  import('./ApprovalDashboard').then(m => ({ default: m.ApprovalDashboard }))
);

export const LearningBrain = lazy(() => 
  import('./LearningBrain').then(m => ({ default: m.LearningBrain }))
);

export const First300Page = lazy(() => 
  import('../pages/First300Page').then(m => ({ default: m.First300Page }))
);

export const ServiceCategoriesShowcase = lazy(() => 
  import('./ServiceCategoriesShowcase').then(m => ({ default: m.ServiceCategoriesShowcase }))
);

export const ServiceCategoryMegaMenu = lazy(() => 
  import('./ServiceCategoryMegaMenu').then(m => ({ default: m.ServiceCategoryMegaMenu }))
);

