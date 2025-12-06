import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  House, 
  ChatCircle,
  BellRinging,
  Handshake,
  Gift,
  CaretDown,
  CaretRight,
  UserCircle,
  ShoppingBag,
  Package,
  Shield,
  Bank,
  Buildings,
  Question,
  ChartBar,
  Briefcase,
  Hammer,
  HardHat,
  CreditCard,
  UserGear,
  SignOut,
  SignIn,
  UserPlus,
  MapTrifold,
  Lightning,
  Brain,
  CurrencyDollar,
  MapPin,
  Users,
  CheckCircle,
  ArrowRight,
  ShieldCheck,
  Plus,
  List,
  VideoCamera,
  Clock,
  Star,
  CheckCircle as CheckCircleIcon,
  X,
  Quotes,
  User,
  TwitterLogo,
  FacebookLogo,
  InstagramLogo,
  LinkedinLogo,
  AddressBook,
} from '@phosphor-icons/react';
// Button import removed - using PushableButton instead
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LegalFooter } from '@/components/LegalFooter';
import { LoginModal } from '@/components/LoginModal';
import { useIsMobile } from '@/hooks/use-mobile';
import logoImage from '@/assets/logo.png';
import { MarketplaceBrowse } from '@/components/MarketplaceBrowse';
import { UserProfile } from '@/components/UserProfile';
import { MessagesView } from '@/components/MessagesView';
import { HomeownerDashboard } from '@/components/HomeownerDashboard';
import { TerritoryPage } from '@/components/TerritoryPage';
import { ReferralSystem } from '@/components/ReferralSystem';
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard';
import { PaymentManagement } from '@/components/PaymentManagement';
import { PartnerDashboard } from '@/components/PartnerDashboard';
import { JobBrowser } from '@/components/JobBrowser';
import { JobsTab } from '@/components/JobsTab';
import { ContractorDashboard } from '@/components/ContractorDashboard';
import { ContractorBrowser } from '@/components/ContractorBrowser';
import { AdminLearningDashboard } from '@/components/AdminDashboard/AdminLearningDashboard';
import { AdminRevenueDashboard } from '@/components/AdminRevenueDashboard';
import { AILearningDashboard } from '@/components/AILearningDashboard';
import { TerritoryTeaser } from '@/components/TerritoryTeaser';
import { PaymentModal } from '@/components/PaymentModal';
import { PaymentScreen } from '@/components/PaymentScreen';
import { IntelligenceAPIManager } from '@/components/IntelligenceAPI/IntelligenceAPIManager';
import { APIDocumentationScreen } from '@/components/IntelligenceAPI/APIDocumentationScreen';
import { ApprovalDashboard } from '@/components/ApprovalDashboard';
import { WarrantySection } from '@/components/WarrantySection';
import { FileAClaim } from '@/components/FileAClaim';
import { UnifiedJobPost } from '@/components/UnifiedJobPost';
import { NotificationsPage } from '@/components/NotificationsPage';
import { DispatchMap } from '@/components/DispatchMap';
import { TerritoryMiniMap } from '@/components/TerritoryMiniMap';
import { SubcontractorDashboard } from '@/components/SubcontractorDashboard';
import { LearningBrain } from '@/components/LearningBrain';
import { First300Page } from '@/pages/First300Page';
import { ServiceCategoriesShowcase } from '@/components/ServiceCategoriesShowcase';
import { ServiceCategoryMegaMenu } from '@/components/ServiceCategoryMegaMenu';
import { ScrollAnimatedSection } from '@/components/ScrollAnimatedSection';
import { JobDetailsScreen } from '@/components/JobDetailsScreen';
import { BidScreen } from '@/components/BidScreen';
import type { ServiceSelection } from '@/types/service-categories';
import type { Job } from '@/lib/types';
import { dataStore } from '@/lib/store';
import { initializeDemoData } from '@/lib/demo-data';
import { toast } from 'sonner';
import type { User as UserType, Referral, Analytics } from '@/lib/types';
import { ThemeToggle } from '@/components/ThemeToggle';
import { getAvailableTerritoryCount, getStateStats } from '@/lib/territory-data';
import { ActionCard } from '@/components/ActionCard';
import { PushableButton } from '@/components/PushableButton';
import { AnimatedLoader } from '@/components/AnimatedLoader';
import { ContactBook } from '@/components/ContactBook';
import { ContactUsPage } from '@/components/ContactUsPage';
import { HelpCenter } from '@/components/HelpCenter';
import { TermsOfService } from '@/pages/TermsOfService';
import { PrivacyPolicy } from '@/pages/PrivacyPolicy';
import { CookiePolicy } from '@/pages/CookiePolicy';
import { AboutUs } from '@/pages/AboutUs';
import { HowItWorks } from '@/pages/HowItWorks';
import { SettingsPage } from '@/pages/SettingsPage';
import { ResourceCenter } from '@/pages/ResourceCenter';
import { BlogPage } from '@/pages/BlogPage';
import { CompareContractors } from '@/components/CompareContractors';
import { PriceEstimator } from '@/components/PriceEstimator';
import { ProjectGallery } from '@/components/ProjectGallery';
import { InvoiceGenerator } from '@/components/InvoiceGenerator';
import { ExpenseTracker } from '@/components/ExpenseTracker';
import { TaxHelper } from '@/components/TaxHelper';
import { TrainingAcademy } from '@/pages/TrainingAcademy';
import { SuccessStories } from '@/pages/SuccessStories';
import { CommunityForum } from '@/components/CommunityForum';
import { ReviewsTestimonials } from '@/components/ReviewsTestimonials';
import { ContractorNetwork } from '@/components/ContractorNetwork';
import { ProjectManager } from '@/components/ProjectManager';
import { ClientPortal } from '@/components/ClientPortal';
import { EquipmentInventory } from '@/components/EquipmentInventory';
import { TimeTracker } from '@/components/TimeTracker';
import { QuoteBuilder } from '@/components/QuoteBuilder';
import { ContractorDirectory } from '@/components/ContractorDirectory';
import { PaymentProcessing } from '@/components/PaymentProcessing';
import { DocumentManager } from '@/components/DocumentManager';
import { SchedulingCalendar } from '@/components/SchedulingCalendar';
import { CommunicationHub } from '@/components/CommunicationHub';
import { NotificationCenter } from '@/components/NotificationCenter';
import { AdvancedSearch } from '@/components/AdvancedSearch';
import { LeadManagement } from '@/components/LeadManagement';
import { CustomerRelationshipManager } from '@/components/CustomerRelationshipManager';
import { ReportingSuite } from '@/components/ReportingSuite';
import { InventoryManagement } from '@/components/InventoryManagement';
import { QualityAssurance } from '@/components/QualityAssurance';
import { ComplianceTracker } from '@/components/ComplianceTracker';
import { WorkflowAutomation } from '@/components/WorkflowAutomation';
import { KnowledgeBase } from '@/components/KnowledgeBase';
import { ReferralProgram } from '@/components/ReferralProgram';
import { LoyaltyProgram } from '@/components/LoyaltyProgram';

type MainTab = 'home' | 'territories' | 'jobs' | 'contractors-browse' | 'homeowner' | 'contractor' | 'subcontractor' | 'api' | 'warranty' | 'partners' | 'messages' | 'payment' | 'notifications' | 'dispatch' | 'learning' | 'first300' | 'admin' | 'contact' | 'help' | 'settings' | 'resources' | 'blog' | 'compare' | 'estimator' | 'gallery' | 'invoice' | 'expenses' | 'tax' | 'training' | 'success' | 'forum' | 'reviews' | 'network' | 'analytics' | 'projects' | 'portal' | 'equipment' | 'time' | 'quote' | 'directory' | 'payments' | 'documents' | 'schedule' | 'communication' | 'notifications-center' | 'search' | 'leads' | 'crm' | 'reports' | 'inventory' | 'quality' | 'compliance' | 'workflows' | 'knowledge' | 'referrals' | 'loyalty';
type SubTab = 'overview' | 'file-claim' | 'materials' | 'insurance' | 'my-jobs' | 'post-job' | 'profile' | 'dashboard' | 'route';

function App() {
  const isMobile = useIsMobile();
  const [isDark, setIsDark] = useState(false);
  
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [homeownersExpanded, setHomeownersExpanded] = useState(false);
  const [forProsExpanded, setForProsExpanded] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [jobsSearchQuery, setJobsSearchQuery] = useState<string>('');
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(false);
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [activeSubTab, setActiveSubTab] = useState<SubTab | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showJobPost, setShowJobPost] = useState(false);
  const [showServiceMenu, setShowServiceMenu] = useState(false);
  const [preselectedCategoryId, setPreselectedCategoryId] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentJobData, setPaymentJobData] = useState<{ title: string; amount: number } | null>(null);
  const [loginModalMode, setLoginModalMode] = useState<'login' | 'signup'>('login');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showBidScreen, setShowBidScreen] = useState(false);
  const [pendingServiceSelection, setPendingServiceSelection] = useState<ServiceSelection | null>(null);
  const [legalPage, setLegalPage] = useState<'terms' | 'privacy' | 'cookies' | 'about' | 'how-it-works' | null>(null);

  const handleLegalNav = (page: string) => {
    setLegalPage(page as 'terms' | 'privacy' | 'cookies' | 'about' | 'how-it-works');
  };

  const mockReferrals: Referral[] = [
    {
      id: 'ref-1',
      referrerId: currentUser?.id || '',
      refereeId: 'user-123',
      status: 'rewarded',
      reward: 50,
      createdAt: new Date('2024-01-15'),
      completedAt: new Date('2024-01-20'),
    },
    {
      id: 'ref-2',
      referrerId: currentUser?.id || '',
      refereeId: 'user-456',
      status: 'completed',
      reward: 50,
      createdAt: new Date('2024-02-01'),
    },
  ];

  const mockAnalytics: Analytics = {
    totalUsers: 15420,
    totalContractors: 3542,
    totalHomeowners: 11878,
    totalOperators: 156,
    totalJobs: 28934,
    completedJobs: 24127,
    totalRevenue: 12450000,
    averageJobValue: 2850,
    platformAccuracy: 94.5,
    topStates: [
      { state: 'California', jobs: 5234 },
      { state: 'Texas', jobs: 4123 },
      { state: 'Florida', jobs: 3892 },
      { state: 'New York', jobs: 3456 },
      { state: 'Illinois', jobs: 2934 },
    ],
    topServices: [
      { service: 'Roofing', count: 6234 },
      { service: 'HVAC', count: 5123 },
      { service: 'Plumbing', count: 4892 },
      { service: 'Electrical', count: 4234 },
      { service: 'Landscaping', count: 3823 },
    ],
    revenueByMonth: [
      { month: 'Jan', revenue: 980000 },
      { month: 'Feb', revenue: 1050000 },
      { month: 'Mar', revenue: 1120000 },
      { month: 'Apr', revenue: 1080000 },
      { month: 'May', revenue: 1150000 },
      { month: 'Jun', revenue: 1200000 },
    ],
    learningMetrics: {
      totalPredictions: 10523,
      averageAccuracy: 94.5,
      improvementRate: 12.3,
    },
  };

  useEffect(() => {
    initialize();
  }, []);

  // Scroll listener for sticky header
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      // Save current scroll position
      const scrollY = window.scrollY;
      // Lock body scroll and prevent horizontal scrolling
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      document.body.style.overflowX = 'hidden';
      // Prevent touch dragging horizontally
      document.documentElement.style.overflowX = 'hidden';
      document.documentElement.style.touchAction = 'pan-y';
    } else {
      // Restore body scroll
      const scrollY = document.body.style.top;
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflowX = '';
      document.documentElement.style.overflowX = '';
      document.documentElement.style.touchAction = '';
      // Restore scroll position
      if (scrollY) {
        window.scrollTo(0, parseInt(scrollY || '0') * -1);
      }
    }

    return () => {
      // Cleanup on unmount
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflowX = '';
      document.documentElement.style.overflowX = '';
      document.documentElement.style.touchAction = '';
    };
  }, [mobileMenuOpen]);

  const initialize = async () => {
    await initializeDemoData();
    const user = await dataStore.getCurrentUser();
    
    // Allow users to browse without logging in
    if (user) {
      setCurrentUser(user);
    }
    
    setLoading(false);
  };

  const handleLogin = async (email: string, password: string, role: 'homeowner' | 'contractor' | 'subcontractor') => {
    // Try to find existing user first
    const users = await dataStore.getUsers();
    const existingUser = users.find(u => u.email === email && u.role === role);
    
    if (existingUser) {
      await dataStore.setCurrentUser(existingUser);
      setCurrentUser(existingUser);
      setShowLogin(false);
      return;
    }
    
    // If not found, create new user (demo mode)
    const newUser: UserType = {
      id: 'user-' + Date.now(),
      role: role,
      email: email,
      name: email.split('@')[0],
      createdAt: new Date(),
    };
    
    // Add contractor profile if contractor
    if (role === 'contractor' || role === 'subcontractor') {
      newUser.contractorProfile = {
        userId: newUser.id,
        contractorType: role === 'subcontractor' ? 'subcontractor' : 'general_contractor',
        rating: 85,
        completedJobs: 0,
        skills: ['General Repairs', 'Home Improvement'],
        serviceRadius: 25,
        location: {
          lat: 40.7128,
          lng: -74.0060,
          address: 'New York, NY'
        },
        hourlyRate: 75,
        availability: 'available',
        verified: false,
        licenses: [],
        insurance: {
          provider: '',
          policyNumber: '',
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          coverageAmount: 0,
          verified: false
        }
      };
    }
    
    await dataStore.saveUser(newUser);
    await dataStore.setCurrentUser(newUser);
    setCurrentUser(newUser);
    setShowLogin(false);
  };

  const handleSignUp = async (email: string, password: string, role: 'homeowner' | 'contractor' | 'subcontractor') => {
    const newUser: UserType = {
      id: 'user-' + Date.now(),
      role: role,
      email: email,
      name: email.split('@')[0],
      createdAt: new Date(),
    };
    
    // Add contractor profile if contractor
    if (role === 'contractor' || role === 'subcontractor') {
      newUser.contractorProfile = {
        userId: newUser.id,
        contractorType: role === 'subcontractor' ? 'subcontractor' : 'general_contractor',
        rating: 85,
        completedJobs: 0,
        skills: ['General Repairs', 'Home Improvement'],
        serviceRadius: 25,
        location: {
          lat: 40.7128,
          lng: -74.0060,
          address: 'New York, NY'
        },
        hourlyRate: 75,
        availability: 'available',
        verified: false,
        licenses: [],
        insurance: {
          provider: '',
          policyNumber: '',
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          coverageAmount: 0,
          verified: false
        }
      };
    }
    
    // Add homeowner profile if homeowner
    if (role === 'homeowner') {
      newUser.homeownerProfile = {
        userId: newUser.id,
        savedAddresses: [],
        completedProjects: 0,
        loyaltyPoints: 0
      };
    }
    
    await dataStore.saveUser(newUser);
    await dataStore.setCurrentUser(newUser);
    setCurrentUser(newUser);
    setShowLogin(false);
  };

  // Demo mode quick login
  const handleDemoLogin = async (role: 'homeowner' | 'contractor' | 'subcontractor' | 'admin') => {
    const demoUsers = await dataStore.getUsers();
    let demoUser: UserType | undefined;
    
    if (role === 'contractor') {
      demoUser = demoUsers.find(u => u.role === 'contractor' && u.id === 'contractor-1');
      if (!demoUser) {
        // Create demo contractor if doesn't exist
        const { initializeDemoData } = await import('@/lib/demo-data');
        await initializeDemoData();
        const users = await dataStore.getUsers();
        demoUser = users.find(u => u.role === 'contractor' && u.id === 'contractor-1');
      }
    } else if (role === 'homeowner') {
      demoUser = demoUsers.find(u => u.role === 'homeowner' && u.id === 'homeowner-1');
      if (!demoUser) {
        const { initializeDemoData } = await import('@/lib/demo-data');
        await initializeDemoData();
        const users = await dataStore.getUsers();
        demoUser = users.find(u => u.role === 'homeowner' && u.id === 'homeowner-1');
      }
    } else if (role === 'admin') {
      demoUser = demoUsers.find(u => u.role === 'admin');
      if (!demoUser) {
        demoUser = {
          id: 'admin-1',
          role: 'admin',
          email: 'admin@fairtradeworker.com',
          name: 'Admin User',
          createdAt: new Date(),
        };
        await dataStore.saveUser(demoUser);
      }
    }
    
    if (demoUser) {
      await dataStore.setCurrentUser(demoUser);
      setCurrentUser(demoUser);
      setShowLogin(false);
      toast.success(`Logged in as ${demoUser.name} (${role})`);
    }
  };

  const handleNavClick = (tab: MainTab, subTab?: SubTab) => {
    setActiveTab(tab);
    setActiveSubTab(subTab || null);
    setShowProfile(false);
    setShowJobPost(false);
    setLegalPage(null);
    if (isMobile) {
      setMobileMenuOpen(false); // Close mobile menu after navigation
      setHomeownersExpanded(false);
      setForProsExpanded(false);
    }
  };

  const handleSearch = (query: string) => {
    setJobsSearchQuery(query);
    handleNavClick('jobs');
    // Clear the search query after a short delay to allow JobsTab to read it
    setTimeout(() => {
      setJobsSearchQuery('');
    }, 100);
  };

  const handleCreateJob = (selection?: ServiceSelection) => {
    // Require authentication to post a job
    if (!currentUser) {
      setLoginModalMode('signup');
      setShowLogin(true);
      if (selection) {
        setPendingServiceSelection(selection);
      }
      return;
    }
    if (selection) {
      setPendingServiceSelection(selection);
    }
    setShowJobPost(true);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    // Don't force login after logout - allow browsing
    setActiveTab('home');
    setActiveSubTab(null);
    setShowJobPost(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          className="text-center w-full max-w-xs"
        >
          <div className="mb-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
              className="w-12 h-12 border-3 border-primary/20 border-t-primary rounded-full mx-auto"
            />
          </div>
          <div className="loading-bar mb-3" />
          <p className="text-sm text-muted-foreground font-medium">Loading FairTradeWorker...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden" style={{ maxWidth: '100vw', width: '100%' }}>
      {!showServiceMenu && (
      <motion.header
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: "spring", damping: 30, stiffness: 300, mass: 0.8 }}
        className="sticky top-0 z-[1000] border-b border-border/50 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]"
        style={{
          backgroundColor: 'transparent',
          boxShadow: 'none',
        }}
      >
        <div className="w-full px-4 md:px-6">
          <div 
            className={`flex items-center py-2 max-w-[1800px] mx-auto gap-2 md:gap-4 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${isScrolled ? 'h-16' : 'h-14 md:h-16'}`}
          >
            {/* Mobile Layout: Logo on left, Hamburger + Post a Job on right */}
            {isMobile ? (
              <>
                {/* Logo on left */}
                <div 
                  onClick={() => handleNavClick('home')}
                  className="cursor-pointer flex-shrink-0 flex items-center"
                >
                  <img 
                    src={logoImage} 
                    alt="FairTradeWorker Logo" 
                    className="h-8 w-auto"
                    style={{ maxHeight: '32px' }}
                  />
                </div>
                
                <div className="flex-1" />
                
                {/* Post a Job button and Hamburger on right */}
                <div className="flex items-center gap-2">
                  <PushableButton
                    size="sm"
                    onClick={() => handleCreateJob()}
                    color="#ffffff"
                    textColor={isDark ? '#000000' : '#000000'}
                    className="font-bold whitespace-nowrap"
                    style={{ backgroundColor: '#ffffff' }}
                    aria-label="Post a new job"
                  >
                    <Plus className="w-4 h-4 mr-1" weight="bold" />
                    <span className="hidden sm:inline">Post a Job</span>
                  </PushableButton>
                  
                  {/* Hamburger Menu Button */}
                  <PushableButton 
                    size="sm"
                    className="h-[44px] w-[44px] p-0"
                    onClick={() => setMobileMenuOpen(true)}
                    color="#ffffff"
                    textColor={isDark ? '#000000' : '#000000'}
                    aria-label="Open menu"
                  >
                    <svg 
                      width="24" 
                      height="24" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      xmlns="http://www.w3.org/2000/svg"
                      style={{ color: isDark ? '#000000' : '#000000' }}
                    >
                      <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      <line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      <line x1="3" y1="18" x2="21" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </PushableButton>
                  
                  {/* Mobile Menu Overlay */}
                  <AnimatePresence>
                    {mobileMenuOpen && (
                      <>
                        {/* Backdrop */}
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                          className="fixed inset-0 z-[1999]"
                          style={{ 
                            backgroundColor: 'rgba(0, 0, 0, 0.5)',
                            touchAction: 'none'
                          }}
                          onClick={() => setMobileMenuOpen(false)}
                          onTouchStart={(e) => {
                            // Prevent any touch interactions on backdrop
                            e.stopPropagation();
                          }}
                          onTouchMove={(e) => {
                            // Prevent dragging the backdrop
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                        />
                        
                        {/* Menu Panel */}
                        <motion.div
                          initial={{ x: '100%' }}
                          animate={{ x: 0 }}
                          exit={{ x: '100%' }}
                          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                          className="fixed top-0 right-0 w-full h-screen bg-background z-[2000] overflow-y-auto"
                          style={{ 
                            touchAction: 'pan-y',
                            overscrollBehavior: 'contain',
                            WebkitOverflowScrolling: 'touch',
                            maxWidth: '100vw',
                            width: '100%'
                          }}
                          onClick={(e) => {
                            // Prevent clicks from propagating to backdrop
                            e.stopPropagation();
                          }}
                        >
                          <div className="flex flex-col h-full">
                            {/* Header with X button */}
                            <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: '#e5e7eb' }}>
                              <div 
                                onClick={() => handleNavClick('home')}
                                className="cursor-pointer flex items-center"
                              >
                                <img 
                                  src={logoImage} 
                                  alt="FairTradeWorker Logo" 
                                  className="h-8 w-auto"
                                  style={{ maxHeight: '32px' }}
                                />
                              </div>
                              <PushableButton 
                                size="sm"
                                onClick={() => setMobileMenuOpen(false)}
                                color="#ffffff"
                                textColor={isDark ? '#000000' : '#000000'}
                                className="h-10 w-10"
                                aria-label="Close menu"
                              >
                                <X className="w-6 h-6" style={{ color: isDark ? '#000000' : '#000000' }} />
                              </PushableButton>
                            </div>
                            
                            {/* Menu Content */}
                            <nav className="flex-1 px-6 py-6">
                              {/* Spacer */}
                              <div className="h-6" />
                              
                              {/* Home */}
                              <button
                                onClick={() => handleNavClick('home')}
                                className="w-full text-left py-4 text-lg border-b"
                                style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                              >
                                Home
                              </button>
                              
                              {/* Territories */}
                              <button
                                onClick={() => handleNavClick('territories', 'overview')}
                                className="w-full text-left py-4 text-lg border-b"
                                style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                              >
                                Territories
                              </button>
                              
                              {/* Jobs */}
                              <button
                                onClick={() => handleNavClick('jobs')}
                                className="w-full text-left py-4 text-lg border-b"
                                style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                              >
                                Jobs
                              </button>
                              
                              {/* Homeowners (Expandable) */}
                              <div>
                                <button
                                  onClick={() => setHomeownersExpanded(!homeownersExpanded)}
                                  className="w-full text-left py-4 text-lg border-b flex items-center justify-between"
                                  style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                                >
                                  <span>Homeowners</span>
                                  <CaretRight 
                                    className="w-5 h-5 transition-transform duration-200"
                                    style={{ 
                                      transform: homeownersExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                                      color: '#6b7280'
                                    }}
                                  />
                                </button>
                                {homeownersExpanded && (
                                  <div className="pl-4">
                                    <button
                                      onClick={() => handleNavClick('homeowner', 'profile')}
                                      className="w-full text-left py-4 text-lg border-b"
                                      style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                                    >
                                      Profile
                                    </button>
                                    <button
                                      onClick={() => handleNavClick('homeowner', 'my-jobs')}
                                      className="w-full text-left py-4 text-lg border-b"
                                      style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                                    >
                                      My Jobs
                                    </button>
                                  </div>
                                )}
                              </div>
                              
                              {/* For Pros (Expandable) */}
                              <div>
                                <button
                                  onClick={() => setForProsExpanded(!forProsExpanded)}
                                  className="w-full text-left py-4 text-lg border-b flex items-center justify-between"
                                  style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                                >
                                  <span>For Pros</span>
                                  <CaretRight 
                                    className="w-5 h-5 transition-transform duration-200"
                                    style={{ 
                                      transform: forProsExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                                      color: '#6b7280'
                                    }}
                                  />
                                </button>
                                {forProsExpanded && (
                                  <div className="pl-4">
                                    <button
                                      onClick={() => handleNavClick('contractors-browse')}
                                      className="w-full text-left py-4 text-lg border-b"
                                      style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                                    >
                                      Browse Contractors
                                    </button>
                                    <div className="pl-4">
                                      <div className="py-2" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--card-foreground)' }}>Contractor</div>
                                      <button
                                        onClick={() => handleNavClick('contractor', 'dashboard')}
                                        className="w-full text-left py-4 text-lg border-b"
                                        style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                                      >
                                        Dashboard
                                      </button>
                                      <button
                                        onClick={() => handleNavClick('contractor', 'my-jobs')}
                                        className="w-full text-left py-4 text-lg border-b"
                                        style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                                      >
                                        My Estimates
                                      </button>
                                      <button
                                        onClick={() => handleNavClick('contractor', 'route')}
                                        className="w-full text-left py-4 text-lg border-b"
                                        style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                                      >
                                        Route Planner
                                      </button>
                                    </div>
                                    <div className="pl-4">
                                      <div className="py-2" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--card-foreground)' }}>Subcontractor</div>
                                      <button
                                        onClick={() => handleNavClick('subcontractor', 'dashboard')}
                                        className="w-full text-left py-4 text-lg border-b"
                                        style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                                      >
                                        Dashboard
                                      </button>
                                      <button
                                        onClick={() => handleNavClick('subcontractor', 'my-jobs')}
                                        className="w-full text-left py-4 text-lg border-b"
                                        style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                                      >
                                        My Estimates
                                      </button>
                                      <button
                                        onClick={() => handleNavClick('subcontractor', 'route')}
                                        className="w-full text-left py-4 text-lg border-b"
                                        style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                                      >
                                        Route Planner
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                              
                              {/* Partners */}
                              <button
                                onClick={() => handleNavClick('partners')}
                                className="w-full text-left py-4 text-lg border-b"
                                style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                              >
                                Partners
                              </button>
                              
                              {/* Warranty */}
                              <button
                                onClick={() => handleNavClick('warranty')}
                                className="w-full text-left py-4 text-lg border-b"
                                style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                              >
                                Warranty
                              </button>
                              
                              {/* Contact */}
                              <button
                                onClick={() => handleNavClick('contact')}
                                className="w-full text-left py-4 text-lg border-b"
                                style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                              >
                                Contact
                              </button>
                              
                              {/* Help Center */}
                              <button
                                onClick={() => handleNavClick('help')}
                                className="w-full text-left py-4 text-lg border-b"
                                style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                              >
                                Help Center
                              </button>
                              
                              {/* Spacer */}
                              <div className="h-6" />
                              
                              {/* Sign In Link */}
                              {!currentUser && (
                                <button
                                  onClick={() => {
                                    setLoginModalMode('login');
                                    setShowLogin(true);
                                    setMobileMenuOpen(false);
                                  }}
                                  className="w-full text-left py-4 text-lg border-b text-blue-600"
                                  style={{ fontSize: '18px', padding: '16px 0', borderColor: '#e5e7eb' }}
                                >
                                  Sign In
                                </button>
                              )}
                              
                              {/* Sign Up Button */}
                              {!currentUser && (
                                <PushableButton
                                  onClick={() => {
                                    setLoginModalMode('signup');
                                    setShowLogin(true);
                                    setMobileMenuOpen(false);
                                  }}
                                  fullWidth
                                  size="md"
                                  color="#2563eb"
                                  className="mt-4 mb-4 text-white"
                                >
                                  Sign Up
                                </PushableButton>
                              )}
                              
                              {/* Post a Job Button */}
                              <PushableButton
                                onClick={() => {
                                  handleCreateJob();
                                  setMobileMenuOpen(false);
                                }}
                                size="md"
                                fullWidth
                                color="#ffffff"
                                textColor={isDark ? '#000000' : '#000000'}
                                className="whitespace-nowrap"
                                style={{ backgroundColor: '#ffffff' }}
                              >
                                Post a Job
                              </PushableButton>
                            </nav>
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                {/* Desktop Layout */}
                {/* Logo on left */}
                <div 
                  onClick={() => handleNavClick('home')}
                  className="cursor-pointer flex-shrink-0 flex items-center mr-4"
                >
                  <img 
                    src={logoImage} 
                    alt="FairTradeWorker Logo" 
                    className="h-10 w-auto"
                    style={{ maxHeight: '40px' }}
                  />
                </div>
                {/* LEFT SIDE NAVIGATION */}
                <nav className="hidden md:flex items-center gap-1.5">
              <PushableButton
                onClick={() => handleNavClick('home')}
                size="sm"
                color={activeTab === 'home' ? '#008bf8' : '#ffffff'}
                textColor={activeTab === 'home' ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                className="button-interactive min-w-[100px]"
              >
                <span className="font-bold" style={{ fontSize: '0.85rem' }}>Home</span>
              </PushableButton>

              <PushableButton
                onClick={() => handleNavClick('territories', 'overview')}
                size="sm"
                color={activeTab === 'territories' ? '#008bf8' : '#ffffff'}
                textColor={activeTab === 'territories' ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                className="button-interactive min-w-[110px]"
              >
                <span className="font-bold" style={{ fontSize: '0.85rem' }}>Territories</span>
              </PushableButton>

              <PushableButton
                onClick={() => handleNavClick('jobs')}
                size="sm"
                color={activeTab === 'jobs' ? '#008bf8' : '#ffffff'}
                textColor={activeTab === 'jobs' ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                className="button-interactive min-w-[110px]"
              >
                <span className="font-bold" style={{ fontSize: '0.85rem' }}>Jobs</span>
              </PushableButton>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                  >
                  <PushableButton
                    size="sm"
                    color={activeTab === 'homeowner' ? '#008bf8' : '#ffffff'}
                    textColor={activeTab === 'homeowner' ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                    className="button-interactive min-w-[100px]"
                  >
                    <span className="font-bold" style={{ fontSize: '0.85rem' }}>Homeowners</span>
                    <CaretDown className="w-4 h-4 ml-1" />
                  </PushableButton>
                  </motion.div>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="border-0" style={{ backgroundColor: 'var(--card)' }}>
                  <DropdownMenuItem onClick={() => handleNavClick('homeowner', 'profile')}>
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavClick('homeowner', 'my-jobs')}>
                    My Jobs
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                  >
                  <PushableButton
                    size="sm"
                    color={(activeTab === 'contractor' || activeTab === 'subcontractor' || activeTab === 'contractors-browse') ? '#008bf8' : '#ffffff'}
                    textColor={(activeTab === 'contractor' || activeTab === 'subcontractor' || activeTab === 'contractors-browse') ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                    className="button-interactive min-w-[110px]"
                  >
                    <span className="font-bold" style={{ fontSize: '0.85rem' }}>For Pros</span>
                    <CaretDown className="w-3 h-3 ml-1" />
                  </PushableButton>
                  </motion.div>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="border-0" style={{ backgroundColor: 'var(--card)' }}>
                  <DropdownMenuItem onClick={() => handleNavClick('contractors-browse')}>
                    Browse Contractors
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel style={{ fontSize: '20px', fontWeight: 700 }}>Contractor</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => handleNavClick('contractor', 'dashboard')}>
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavClick('contractor', 'my-jobs')}>
                    My Estimates
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavClick('contractor', 'route')}>
                    Route Planner
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavClick('dispatch')}>
                    Dispatch Map
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel style={{ fontSize: '20px', fontWeight: 700 }}>Subcontractor</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => handleNavClick('subcontractor', 'dashboard')}>
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavClick('subcontractor', 'my-jobs')}>
                    My Estimates
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavClick('subcontractor', 'route')}>
                    Route Planner
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
                </nav>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <PushableButton
                        size="sm"
                        onClick={() => handleCreateJob()}
                        color="#ffffff"
                        textColor={isDark ? '#000000' : '#000000'}
                        className="font-bold ml-2 md:ml-4 min-w-[110px] whitespace-nowrap"
                        style={{ backgroundColor: '#ffffff' }}
                        aria-label="Post a new job"
                      >
                        <Plus className="w-4 h-4 mr-1.5 md:mr-2" style={{ color: isDark ? '#000000' : '#000000' }} weight="bold" />
                        <span className="font-bold" style={{ color: isDark ? '#000000' : '#000000', fontSize: '0.85rem' }}>Post a Job</span>
                      </PushableButton>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Create a new job posting to connect with qualified contractors</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <div className="flex-1" />

                {/* RIGHT SIDE NAVIGATION */}
                <nav className="flex items-center gap-2 mr-4">
              <PushableButton
                onClick={() => handleNavClick('first300')}
                size="sm"
                color={activeTab === 'first300' ? '#008bf8' : '#ffffff'}
                textColor={activeTab === 'first300' ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                className="button-interactive min-w-[110px] px-3 py-1.5 rounded-full whitespace-nowrap"
              >
                <span className="font-bold" style={{ fontSize: '0.85rem' }}>First 300 Launch</span>
              </PushableButton>
              <PushableButton
                onClick={() => handleNavClick('partners')}
                size="sm"
                color={activeTab === 'partners' ? '#008bf8' : '#ffffff'}
                textColor={activeTab === 'partners' ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                className="button-interactive min-w-[110px]"
              >
                <span className="font-bold" style={{ fontSize: '0.85rem' }}>Partners</span>
              </PushableButton>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <PushableButton
                    size="sm"
                    color={activeTab === 'warranty' ? '#008bf8' : '#ffffff'}
                    textColor={activeTab === 'warranty' ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                    className="button-interactive min-w-[100px]"
                  >
                    <span className="font-bold" style={{ fontSize: '0.85rem' }}>Warranty</span>
                    <CaretDown className="w-3 h-3 ml-1" />
                  </PushableButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="border-0" style={{ backgroundColor: 'var(--card)' }}>
                  <DropdownMenuItem onClick={() => handleNavClick('warranty', undefined)}>
                    Coverage
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavClick('warranty', 'file-claim')}>
                    File a Claim
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <PushableButton
                onClick={() => handleNavClick('contact')}
                size="sm"
                color={activeTab === 'contact' ? '#008bf8' : '#ffffff'}
                textColor={activeTab === 'contact' ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                className="button-interactive min-w-[100px]"
              >
                <span className="font-bold" style={{ fontSize: '0.85rem' }}>Contact</span>
              </PushableButton>
                </nav>

            <div className="flex items-center gap-2">
                <PushableButton
                  onClick={() => handleNavClick('messages')}
                  size="sm"
                  color={activeTab === 'messages' ? '#008bf8' : '#ffffff'}
                  textColor={activeTab === 'messages' ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                  className="button-interactive min-w-[100px] relative"
                >
                  <span className="font-bold" style={{ fontSize: '0.85rem' }}>Messages</span>
                  <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full" />
                </PushableButton>


                <PushableButton 
                  size="md"
                  color={activeTab === 'notifications' ? '#008bf8' : '#ffffff'}
                  textColor={activeTab === 'notifications' ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                  className="button-interactive relative h-10 w-10 !p-0"
                  onClick={() => handleNavClick('notifications')}
                >
                <div className="flex items-center justify-center w-full h-full relative" style={{ padding: 0 }}>
                  <BellRinging 
                    className="w-6 h-6" 
                    style={{ 
                      color: activeTab === 'notifications' ? '#ffffff' : (isDark ? '#000000' : '#000000'),
                      zIndex: 10,
                      display: 'block'
                    }} 
                    weight={activeTab === 'notifications' ? 'fill' : 'bold'}
                  />
                  <span className="absolute top-0 right-0 w-2 h-2 rounded-full z-20" style={{ backgroundColor: '#ef4444' }} />
                </div>
                </PushableButton>

              {currentUser?.role === 'admin' && (
                <PushableButton
                  onClick={() => handleNavClick('admin')}
                  size="sm"
                  color={activeTab === 'admin' ? '#008bf8' : '#ffffff'}
                  textColor={activeTab === 'admin' ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                  className="button-interactive min-w-[100px]"
                >
                  <span className="font-bold" style={{ fontSize: '0.85rem' }}>Admin</span>
                </PushableButton>
              )}

              <PushableButton
                size="md"
                onClick={() => {
                  setActiveTab('payment');
                  setActiveSubTab(null);
                  setShowProfile(false);
                }}
                color={activeTab === 'payment' ? '#008bf8' : '#ffffff'}
                textColor={activeTab === 'payment' ? '#ffffff' : (isDark ? '#000000' : '#000000')}
                className="button-interactive h-10 w-10 !p-0"
                title="Make a Payment"
              >
                <div className="flex items-center justify-center w-full h-full" style={{ padding: 0 }}>
                  <CreditCard 
                    className="w-6 h-6" 
                    style={{ 
                      color: activeTab === 'payment' ? '#ffffff' : (isDark ? '#000000' : '#000000'),
                      zIndex: 10,
                      display: 'block'
                    }} 
                    weight={activeTab === 'payment' ? 'fill' : 'bold'}
                  />
                </div>
                </PushableButton>

              <ThemeToggle />

              {currentUser ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <motion.div 
                      whileHover={{ scale: 1.02 }} 
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                    >
                      <PushableButton
                        size="sm"
                        color="#ffffff"
                        textColor={isDark ? '#000000' : '#000000'}
                        className="button-interactive flex items-center gap-1.5 px-2 h-8"
                      >
                        <Avatar className="w-6 h-6">
                          <AvatarImage src={currentUser?.avatar} />
                          <AvatarFallback className="text-xs">
                            {currentUser?.name?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="hidden md:inline text-sm font-medium">
                          {currentUser?.name || 'User'}
                        </span>
                        {(currentUser?.role === 'contractor' || currentUser?.role === 'subcontractor') && 
                          currentUser?.contractorProfile?.specialties && 
                          currentUser.contractorProfile.specialties.length > 0 && (
                          <span className="hidden lg:inline text-xs text-muted-foreground ml-1">
                            ({currentUser.contractorProfile.specialties[0]})
                          </span>
                        )}
                        <CaretDown className="w-3 h-3" />
                      </PushableButton>
                    </motion.div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="glass-card border-border/50 w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold">{currentUser?.name || 'User'}</span>
                        {(currentUser?.role === 'contractor' || currentUser?.role === 'subcontractor') && 
                          currentUser?.contractorProfile?.specialties && 
                          currentUser.contractorProfile.specialties.length > 0 && (
                          <span className="text-xs text-muted-foreground">
                            {currentUser.contractorProfile.specialties[0]}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground">{currentUser?.email}</span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => {
                      setShowProfile(false);
                      handleNavClick('settings');
                    }}>
                      <UserGear className="w-4 h-4 mr-2" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      setShowProfile(true);
                    }}>
                      <UserCircle className="w-4 h-4 mr-2" />
                      View Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      setActiveTab('payment');
                      setActiveSubTab(null);
                      setShowProfile(false);
                    }}>
                      <CreditCard className="w-4 h-4 mr-2" />
                      Billing & Payments
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                      <SignOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2">
                  <PushableButton
                    size="sm"
                    onClick={() => {
                      setLoginModalMode('login');
                      setShowLogin(true);
                    }}
                    color="#ffffff"
                    textColor={isDark ? '#000000' : '#000000'}
                    className="button-interactive min-w-[100px]"
                  >
                    <span className="font-bold" style={{ fontSize: '0.85rem' }}>Sign In</span>
                  </PushableButton>
                  <PushableButton
                    size="sm"
                    onClick={() => {
                      setLoginModalMode('signup');
                      setShowLogin(true);
                    }}
                    color="#ffffff"
                    textColor={isDark ? '#000000' : '#000000'}
                    className="button-interactive min-w-[100px]"
                  >
                    <span className="font-bold" style={{ fontSize: '0.85rem' }}>Sign Up</span>
                  </PushableButton>
                </div>
              )}
              </div>
              </>
            )}
          </div>
        </div>
      </motion.header>
      )}
      <main className="flex-1 py-8 overflow-x-hidden" style={{ maxWidth: '100vw', width: '100%' }}>
        <div className="max-w-7xl mx-auto px-4" style={{ maxWidth: '100%' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeTab}-${activeSubTab}-${showProfile}-${showJobPost}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
            >
              {showProfile && (
                <UserProfile 
                  user={currentUser} 
                  onEditProfile={() => {
                    setShowProfile(false);
                    handleNavClick('settings');
                  }}
                  onViewAnalytics={() => {
                    if (currentUser?.role === 'contractor') {
                      setShowProfile(false);
                      handleNavClick('contractor', 'dashboard');
                    }
                  }}
                />
              )}
              {showJobPost && (
                <UnifiedJobPost 
                  onJobCreated={(jobData) => {
                    toast.success('Job created successfully!');
                    setShowJobPost(false);
                    setPendingServiceSelection(null);
                    setActiveTab('homeowner');
                    setActiveSubTab('my-jobs');
                  }}
                  onCancel={() => {
                    setShowJobPost(false);
                    setPendingServiceSelection(null);
                  }}
                  serviceSelection={pendingServiceSelection || undefined}
                />
              )}
              <ServiceCategoryMegaMenu
                open={showServiceMenu}
                onClose={() => {
                  setShowServiceMenu(false);
                  setPreselectedCategoryId(null);
                }}
                onSelect={(selection: ServiceSelection) => {
                  setShowServiceMenu(false);
                  handleCreateJob(selection);
                }}
                initialCategoryId={preselectedCategoryId}
              />
              {!showProfile && !showJobPost && (
                <>
                  {activeTab === 'payment' && <PaymentScreen onPaymentComplete={() => {
                    setActiveTab('home');
                    toast.success('Payment completed successfully!');
                  }} />}
                  {activeTab === 'notifications' && <NotificationsPage />}
                  {activeTab === 'home' && (
                    <div className="space-y-8 text-base">
                      {/* Service Categories at top */}
                      <ServiceCategoriesShowcase
                        onCategoryClick={(categoryId) => {
                          // Open service selector focused on this category,
                          // then launch Post a Job with the chosen service.
                          setPreselectedCategoryId(categoryId);
                          setShowServiceMenu(true);
                        }}
                        onServiceSelect={() => {
                          setPreselectedCategoryId(null);
                          setShowServiceMenu(true);
                        }}
                        onSearch={handleSearch}
                      />

                      {/* Top section with Post Job */}
                      <ScrollAnimatedSection>
                        <div className="flex justify-center">
                          <Card 
                            className="glass-card p-4 md:p-5 border-0 bg-transparent hover:bg-transparent cursor-pointer max-w-4xl w-full"
                            onClick={() => handleCreateJob()}
                          >
                            <div className="flex flex-col gap-4 items-center text-center">
                              <div className="flex flex-col items-center gap-4 w-full">
                                <div className="flex flex-col items-center gap-3 w-full">
                                  <div className="p-2.5 rounded-xl bg-primary flex-shrink-0">
                                    <Plus className="w-5 h-5 text-white" weight="bold" />
                                  </div>
                                  <div className="w-full">
                                    <h3 className="text-base md:text-lg font-bold mb-0.5">Post a New Job</h3>
                                    <p className="text-sm md:text-xs text-muted-foreground">
                                      Get estimates from qualified contractors in your area
                                    </p>
                                  </div>
                                </div>
                                <div className="flex flex-col items-center gap-1 w-full">
                                  <PushableButton
                                    onClick={() => handleCreateJob()}
                                    color="#2563eb"
                                    fullWidth
                                    className="w-full md:w-auto"
                                  >
                                    Get Started
                                  </PushableButton>
                                  <p className="text-xs" style={{ color: '#6b7280' }}>
                                    Free to post • No credit card required
                                  </p>
                                </div>
                              </div>
                              <div className="flex flex-wrap justify-center gap-4 text-sm md:text-base text-muted-foreground">
                                <div className="flex items-center gap-2">
                                  <VideoCamera className="w-5 h-5 md:w-6 md:h-6" />
                                  <span>Post by video, photos, or text</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Lightning className="w-5 h-5 md:w-6 md:h-6" />
                                  <span>Instant matches to nearby pros</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <ShieldCheck className="w-5 h-5 md:w-6 md:h-6" />
                                  <span>No platform fees for contractors</span>
                                </div>
                              </div>
                              
                              {/* How It Works Section */}
                              <div className="pt-6 w-full">
                                <h4 className="text-base md:text-lg font-semibold mb-6 flex items-center justify-center gap-2">
                                  <Brain className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                                  How It Works
                                </h4>
                                <div 
                                  className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 relative max-w-4xl mx-auto"
                                  style={{ 
                                    backgroundColor: 'var(--card)',
                                    padding: '24px',
                                    borderRadius: '12px'
                                  }}
                                >
                                  {/* Connection line for desktop */}
                                  <div className="hidden md:block absolute top-8 left-0 right-0 h-0.5 bg-border/30" style={{ margin: '0 8%' }} />
                                  
                                  <ScrollAnimatedSection staggerDelay={0}>
                                    <motion.div 
                                      className="relative border-0 rounded-lg p-4 md:p-5 shadow-sm hover:shadow-md transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]"
                                      style={{ backgroundColor: 'var(--card)' }}
                                      whileHover={{ boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)' }}
                                    >
                                      <div className="flex flex-col md:flex-row items-start gap-4">
                                        <div className="p-3 rounded-lg flex-shrink-0 shadow-sm" style={{ backgroundColor: 'var(--muted)' }}>
                                          <span className="text-lg md:text-xl font-bold" style={{ color: 'var(--primary)' }}>1</span>
                                        </div>
                                        <div className="flex-1">
                                          <p 
                                            className="text-sm md:text-base font-semibold mb-1"
                                            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
                                          >
                                            Post Your Job
                                          </p>
                                          <p 
                                            className="text-xs md:text-sm"
                                            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
                                          >
                                            Upload video, photos, or describe your project
                                          </p>
                                        </div>
                                      </div>
                                    </motion.div>
                                  </ScrollAnimatedSection>
                                  
                                  <ScrollAnimatedSection staggerDelay={0.15}>
                                    <motion.div 
                                      className="relative border-0 rounded-lg p-4 md:p-5 shadow-sm hover:shadow-md transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]"
                                      style={{ backgroundColor: 'var(--card)' }}
                                      whileHover={{ boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)' }}
                                    >
                                      <div className="flex flex-col md:flex-row items-start gap-4">
                                        <div className="p-3 rounded-lg flex-shrink-0 shadow-sm" style={{ backgroundColor: 'var(--muted)' }}>
                                          <span className="text-lg md:text-xl font-bold" style={{ color: 'var(--primary)' }}>2</span>
                                        </div>
                                        <div className="flex-1">
                                          <p 
                                            className="text-sm md:text-base font-semibold mb-1"
                                            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
                                          >
                                            Get Matched
                                          </p>
                                          <p 
                                            className="text-xs md:text-sm"
                                            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
                                          >
                                            AI connects you with verified local contractors
                                          </p>
                                        </div>
                                      </div>
                                    </motion.div>
                                  </ScrollAnimatedSection>
                                  
                                  <ScrollAnimatedSection staggerDelay={0.3}>
                                    <motion.div 
                                      className="relative border-0 rounded-lg p-4 md:p-5 shadow-sm hover:shadow-md transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]"
                                      style={{ backgroundColor: 'var(--card)' }}
                                      whileHover={{ boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)' }}
                                    >
                                      <div className="flex flex-col md:flex-row items-start gap-4">
                                        <div className="p-3 rounded-lg flex-shrink-0 shadow-sm" style={{ backgroundColor: 'var(--muted)' }}>
                                          <span className="text-lg md:text-xl font-bold" style={{ color: 'var(--primary)' }}>3</span>
                                        </div>
                                        <div className="flex-1">
                                          <p 
                                            className="text-sm md:text-base font-semibold mb-1"
                                            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
                                          >
                                            Compare & Choose
                                          </p>
                                          <p 
                                            className="text-xs md:text-sm"
                                            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
                                          >
                                            Review bids, ratings, and select the best fit
                                          </p>
                                        </div>
                                      </div>
                                    </motion.div>
                                  </ScrollAnimatedSection>
                                </div>
                              </div>

                              {/* Testimonials Section */}
                              <ScrollAnimatedSection>
                                <div 
                                  style={{ 
                                    background: 'var(--card)',
                                    padding: '80px 24px',
                                    width: '100%',
                                    marginTop: '48px'
                                  }}
                                >
                                  <div style={{ maxWidth: '1392px', margin: '0 auto' }}>
                                    {/* Section Header */}
                                    <div 
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        marginBottom: '48px',
                                        textAlign: 'center',
                                        maxWidth: '800px',
                                        marginLeft: 'auto',
                                        marginRight: 'auto',
                                        justifyContent: 'center'
                                      }}
                                    >
                                      <Quotes size={32} color="#0066FF" weight="duotone" />
                                      <h2 
                                        style={{
                                          fontSize: '32px',
                                          fontWeight: 700,
                                          color: 'var(--card-foreground)',
                                          lineHeight: 1.2,
                                          letterSpacing: '-0.01em',
                                          margin: 0
                                        }}
                                      >
                                        What Homeowners Are Saying
                                      </h2>
                                    </div>

                                    {/* Testimonials Grid */}
                                    <div 
                                      style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                                        gap: '24px',
                                        width: '100%'
                                      }}
                                      className="grid-cols-1 md:grid-cols-3"
                                    >
                                  {/* Testimonial Card 1 */}
                                      <motion.div
                                        className="testimonial-card"
                                        style={{
                                          background: 'var(--card)',
                                          border: 'none',
                                          borderRadius: '12px',
                                          padding: '32px 24px',
                                          display: 'flex',
                                          flexDirection: 'column',
                                          minHeight: '220px',
                                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                          cursor: 'pointer'
                                        }}
                                        whileHover={{
                                          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                                          y: -2
                                        }}
                                      >
                                        {/* Stars Rating */}
                                        <div style={{ display: 'flex', gap: '4px', marginBottom: '16px' }}>
                                      {[1, 2, 3, 4, 5].map((i) => (
                                            <Star key={i} size={20} weight="fill" color="#F59E0B" />
                                      ))}
                                    </div>

                                        {/* Testimonial Text */}
                                        <p 
                                          style={{
                                            fontSize: '15px',
                                            fontWeight: 400,
                                            color: 'var(--muted-foreground)',
                                            lineHeight: 1.6,
                                            marginBottom: '20px',
                                            flex: 1
                                          }}
                                        >
                                          <span style={{ color: 'var(--muted-foreground)' }}>"</span>
                                          Got 5 quotes in 24 hours. Way faster than Angi or Thumbtack.
                                          <span style={{ color: 'var(--muted-foreground)' }}>"</span>
                                        </p>

                                        {/* Author Info */}
                                        <div 
                                          style={{
                                            marginTop: 'auto',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px'
                                          }}
                                        >
                                          <div 
                                            style={{
                                              width: '40px',
                                              height: '40px',
                                              borderRadius: '50%',
                                              background: '#F3F4F6',
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              flexShrink: 0
                                            }}
                                          >
                                            <UserCircle size={24} color="#9CA3AF" weight="duotone" />
                                          </div>
                                          <div>
                                            <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--card-foreground)', margin: 0 }}>
                                              Sarah M.
                                            </p>
                                            <p style={{ fontSize: '13px', fontWeight: 400, color: 'var(--muted-foreground)', margin: 0 }}>
                                              Seattle, WA
                                    </p>
                                  </div>
                                        </div>
                                      </motion.div>

                                  {/* Testimonial Card 2 */}
                                      <motion.div
                                        className="testimonial-card"
                                        style={{
                                          background: 'var(--card)',
                                          border: 'none',
                                          borderRadius: '12px',
                                          padding: '32px 24px',
                                          display: 'flex',
                                          flexDirection: 'column',
                                          minHeight: '220px',
                                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                          cursor: 'pointer'
                                        }}
                                        whileHover={{
                                          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                                          y: -2
                                        }}
                                      >
                                        <div style={{ display: 'flex', gap: '4px', marginBottom: '16px' }}>
                                      {[1, 2, 3, 4, 5].map((i) => (
                                            <Star key={i} size={20} weight="fill" color="#F59E0B" />
                                      ))}
                                    </div>
                                        <p 
                                          style={{
                                            fontSize: '15px',
                                            fontWeight: 400,
                                            color: '#4B5563',
                                            lineHeight: 1.6,
                                            marginBottom: '20px',
                                            flex: 1
                                          }}
                                        >
                                          <span style={{ color: '#9CA3AF' }}>"</span>
                                          Finally, a platform that doesn't charge contractors crazy fees. Better pros signed up.
                                          <span style={{ color: '#9CA3AF' }}>"</span>
                                        </p>
                                        <div 
                                          style={{
                                            marginTop: 'auto',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px'
                                          }}
                                        >
                                          <div 
                                            style={{
                                              width: '40px',
                                              height: '40px',
                                              borderRadius: '50%',
                                              background: '#F3F4F6',
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              flexShrink: 0
                                            }}
                                          >
                                            <UserCircle size={24} color="#9CA3AF" weight="duotone" />
                                          </div>
                                          <div>
                                            <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--card-foreground)', margin: 0 }}>
                                              Marcus T.
                                            </p>
                                            <p style={{ fontSize: '13px', fontWeight: 400, color: 'var(--muted-foreground)', margin: 0 }}>
                                              Denver, CO
                                    </p>
                                  </div>
                                        </div>
                                      </motion.div>

                                  {/* Testimonial Card 3 */}
                                      <motion.div
                                        className="testimonial-card"
                                        style={{
                                          background: 'var(--card)',
                                          border: 'none',
                                          borderRadius: '12px',
                                          padding: '32px 24px',
                                          display: 'flex',
                                          flexDirection: 'column',
                                          minHeight: '220px',
                                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                          cursor: 'pointer'
                                        }}
                                        whileHover={{
                                          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                                          y: -2
                                        }}
                                      >
                                        <div style={{ display: 'flex', gap: '4px', marginBottom: '16px' }}>
                                      {[1, 2, 3, 4, 5].map((i) => (
                                            <Star key={i} size={20} weight="fill" color="#F59E0B" />
                                      ))}
                                    </div>
                                        <p 
                                          style={{
                                            fontSize: '15px',
                                            fontWeight: 400,
                                            color: '#4B5563',
                                            lineHeight: 1.6,
                                            marginBottom: '20px',
                                            flex: 1
                                          }}
                                        >
                                          <span style={{ color: '#9CA3AF' }}>"</span>
                                          Posted a video of my leaky roof. Contractor knew exactly what to quote. So easy.
                                          <span style={{ color: '#9CA3AF' }}>"</span>
                                        </p>
                                        <div 
                                          style={{
                                            marginTop: 'auto',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px'
                                          }}
                                        >
                                          <div 
                                            style={{
                                              width: '40px',
                                              height: '40px',
                                              borderRadius: '50%',
                                              background: '#F3F4F6',
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              flexShrink: 0
                                            }}
                                          >
                                            <UserCircle size={24} color="#9CA3AF" weight="duotone" />
                                          </div>
                                          <div>
                                            <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--card-foreground)', margin: 0 }}>
                                              Jennifer L.
                                            </p>
                                            <p style={{ fontSize: '13px', fontWeight: 400, color: 'var(--muted-foreground)', margin: 0 }}>
                                              Phoenix, AZ
                                            </p>
                                          </div>
                                        </div>
                                      </motion.div>
                                    </div>
                                  </div>
                                </div>
                              </ScrollAnimatedSection>

                              {/* Featured Pros Section */}
                              <ScrollAnimatedSection>
                                <div 
                                  style={{ 
                                    background: 'var(--card)',
                                    padding: '80px 24px',
                                    width: '100%'
                                  }}
                                >
                                  <div style={{ maxWidth: '1392px', margin: '0 auto' }}>
                                    {/* Section Header */}
                                    <div 
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        marginBottom: '48px'
                                      }}
                                    >
                                      <User size={32} color="#0066FF" weight="duotone" />
                                      <h2 
                                        style={{
                                          fontSize: '32px',
                                          fontWeight: 700,
                                          color: 'var(--card-foreground)',
                                          lineHeight: 1.2,
                                          letterSpacing: '-0.01em',
                                          margin: 0
                                        }}
                                      >
                                        Featured Local Pros
                                      </h2>
                                    </div>

                                    {/* Pros Grid */}
                                    <div 
                                      style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                        gap: '16px',
                                        width: '100%'
                                      }}
                                      className="grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                                    >
                                      {/* Pro Card 1 */}
                                      <motion.div
                                        style={{
                                          background: 'var(--card)',
                                          border: 'none',
                                          borderRadius: '12px',
                                          padding: '24px',
                                          display: 'flex',
                                          flexDirection: 'column',
                                          alignItems: 'center',
                                          textAlign: 'center',
                                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                          cursor: 'pointer'
                                        }}
                                        whileHover={{
                                          background: '#F9FAFB',
                                          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                                          y: -2
                                        }}
                                      >
                                        {/* Pro Avatar */}
                                        <div 
                                          style={{
                                            width: '80px',
                                            height: '80px',
                                            borderRadius: '50%',
                                            marginBottom: '16px',
                                            border: 'none',
                                            background: '#F3F4F6',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            overflow: 'hidden'
                                          }}
                                        >
                                          <User size={48} color="#9CA3AF" weight="duotone" />
                                        </div>

                                        {/* Pro Name */}
                                        <p 
                                          style={{
                                            fontSize: '18px',
                                            fontWeight: 600,
                                            color: 'var(--card-foreground)',
                                            marginBottom: '4px',
                                            margin: 0
                                          }}
                                        >
                                          Mike Johnson
                                        </p>

                                        {/* Pro Category */}
                                        <p 
                                          style={{
                                            fontSize: '14px',
                                            fontWeight: 400,
                                            color: 'var(--muted-foreground)',
                                            marginBottom: '12px',
                                            margin: 0
                                          }}
                                        >
                                          Roofing Specialist
                                        </p>

                                        {/* Pro Rating */}
                                        <div 
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            marginBottom: '12px',
                                            justifyContent: 'center'
                                          }}
                                        >
                                          {[1, 2, 3, 4, 5].map((i) => (
                                            <Star key={i} size={16} weight="fill" color="#F59E0B" />
                                          ))}
                                          <span 
                                            style={{
                                              fontSize: '14px',
                                              color: 'var(--muted-foreground)',
                                              marginLeft: '4px'
                                            }}
                                          >
                                            4.9 (128 reviews)
                                          </span>
                                        </div>

                                        {/* Contact Button */}
                                        <button
                                          style={{
                                            background: 'transparent',
                                            color: '#0066FF',
                                            border: '1px solid #0066FF',
                                            borderRadius: '8px',
                                            padding: '8px 16px',
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            marginTop: 'auto',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            cursor: 'pointer',
                                            width: '100%'
                                          }}
                                          onMouseEnter={(e) => {
                                            e.currentTarget.style.background = '#0066FF';
                                            e.currentTarget.style.color = '#FFFFFF';
                                          }}
                                          onMouseLeave={(e) => {
                                            e.currentTarget.style.background = 'transparent';
                                            e.currentTarget.style.color = '#0066FF';
                                          }}
                                        >
                                          Contact
                                        </button>
                                      </motion.div>

                                      {/* Pro Card 2 */}
                                      <motion.div
                                        style={{
                                          background: 'var(--card)',
                                          border: 'none',
                                          borderRadius: '12px',
                                          padding: '24px',
                                          display: 'flex',
                                          flexDirection: 'column',
                                          alignItems: 'center',
                                          textAlign: 'center',
                                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                          cursor: 'pointer'
                                        }}
                                        whileHover={{
                                          background: '#F9FAFB',
                                          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                                          y: -2
                                        }}
                                      >
                                        <div 
                                          style={{
                                            width: '80px',
                                            height: '80px',
                                            borderRadius: '50%',
                                            marginBottom: '16px',
                                            border: 'none',
                                            background: '#F3F4F6',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            overflow: 'hidden'
                                          }}
                                        >
                                          <User size={48} color="#9CA3AF" weight="duotone" />
                                        </div>
                                        <p 
                                          style={{
                                            fontSize: '18px',
                                            fontWeight: 600,
                                            color: 'var(--card-foreground)',
                                            marginBottom: '4px',
                                            margin: 0
                                          }}
                                        >
                                          Sarah Chen
                                        </p>
                                        <p 
                                          style={{
                                            fontSize: '14px',
                                            fontWeight: 400,
                                            color: 'var(--muted-foreground)',
                                            marginBottom: '12px',
                                            margin: 0
                                          }}
                                        >
                                          HVAC Expert
                                        </p>
                                        <div 
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            marginBottom: '12px',
                                            justifyContent: 'center'
                                          }}
                                        >
                                          {[1, 2, 3, 4, 5].map((i) => (
                                            <Star key={i} size={16} weight="fill" color="#F59E0B" />
                                          ))}
                                          <span 
                                            style={{
                                              fontSize: '14px',
                                              color: 'var(--muted-foreground)',
                                              marginLeft: '4px'
                                            }}
                                          >
                                            4.8 (95 reviews)
                                          </span>
                                        </div>
                                        <button
                                          style={{
                                            background: 'transparent',
                                            color: '#0066FF',
                                            border: '1px solid #0066FF',
                                            borderRadius: '8px',
                                            padding: '8px 16px',
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            marginTop: 'auto',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            cursor: 'pointer',
                                            width: '100%'
                                          }}
                                          onMouseEnter={(e) => {
                                            e.currentTarget.style.background = '#0066FF';
                                            e.currentTarget.style.color = '#FFFFFF';
                                          }}
                                          onMouseLeave={(e) => {
                                            e.currentTarget.style.background = 'transparent';
                                            e.currentTarget.style.color = '#0066FF';
                                          }}
                                        >
                                          Contact
                                        </button>
                                      </motion.div>

                                      {/* Pro Card 3 */}
                                      <motion.div
                                        style={{
                                          background: 'var(--card)',
                                          border: 'none',
                                          borderRadius: '12px',
                                          padding: '24px',
                                          display: 'flex',
                                          flexDirection: 'column',
                                          alignItems: 'center',
                                          textAlign: 'center',
                                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                          cursor: 'pointer'
                                        }}
                                        whileHover={{
                                          background: '#F9FAFB',
                                          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                                          y: -2
                                        }}
                                      >
                                        <div 
                                          style={{
                                            width: '80px',
                                            height: '80px',
                                            borderRadius: '50%',
                                            marginBottom: '16px',
                                            border: 'none',
                                            background: '#F3F4F6',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            overflow: 'hidden'
                                          }}
                                        >
                                          <User size={48} color="#9CA3AF" weight="duotone" />
                                        </div>
                                        <p 
                                          style={{
                                            fontSize: '18px',
                                            fontWeight: 600,
                                            color: 'var(--card-foreground)',
                                            marginBottom: '4px',
                                            margin: 0
                                          }}
                                        >
                                          David Martinez
                                        </p>
                                        <p 
                                          style={{
                                            fontSize: '14px',
                                            fontWeight: 400,
                                            color: 'var(--muted-foreground)',
                                            marginBottom: '12px',
                                            margin: 0
                                          }}
                                        >
                                          Plumbing Pro
                                        </p>
                                        <div 
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            marginBottom: '12px',
                                            justifyContent: 'center'
                                          }}
                                        >
                                          {[1, 2, 3, 4, 5].map((i) => (
                                            <Star key={i} size={16} weight="fill" color="#F59E0B" />
                                          ))}
                                          <span 
                                            style={{
                                              fontSize: '14px',
                                              color: 'var(--muted-foreground)',
                                              marginLeft: '4px'
                                            }}
                                          >
                                            5.0 (203 reviews)
                                          </span>
                                        </div>
                                        <button
                                          style={{
                                            background: 'transparent',
                                            color: '#0066FF',
                                            border: '1px solid #0066FF',
                                            borderRadius: '8px',
                                            padding: '8px 16px',
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            marginTop: 'auto',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            cursor: 'pointer',
                                            width: '100%'
                                          }}
                                          onMouseEnter={(e) => {
                                            e.currentTarget.style.background = '#0066FF';
                                            e.currentTarget.style.color = '#FFFFFF';
                                          }}
                                          onMouseLeave={(e) => {
                                            e.currentTarget.style.background = 'transparent';
                                            e.currentTarget.style.color = '#0066FF';
                                          }}
                                        >
                                          Contact
                                        </button>
                                      </motion.div>

                                      {/* Pro Card 4 */}
                                      <motion.div
                                        style={{
                                          background: 'var(--card)',
                                          border: 'none',
                                          borderRadius: '12px',
                                          padding: '24px',
                                          display: 'flex',
                                          flexDirection: 'column',
                                          alignItems: 'center',
                                          textAlign: 'center',
                                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                          cursor: 'pointer'
                                        }}
                                        whileHover={{
                                          background: '#F9FAFB',
                                          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                                          y: -2
                                        }}
                                      >
                                        <div 
                                          style={{
                                            width: '80px',
                                            height: '80px',
                                            borderRadius: '50%',
                                            marginBottom: '16px',
                                            border: 'none',
                                            background: '#F3F4F6',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            overflow: 'hidden'
                                          }}
                                        >
                                          <User size={48} color="#9CA3AF" weight="duotone" />
                                        </div>
                                        <p 
                                          style={{
                                            fontSize: '18px',
                                            fontWeight: 600,
                                            color: 'var(--card-foreground)',
                                            marginBottom: '4px',
                                            margin: 0
                                          }}
                                        >
                                          Lisa Anderson
                                        </p>
                                        <p 
                                          style={{
                                            fontSize: '14px',
                                            fontWeight: 400,
                                            color: 'var(--muted-foreground)',
                                            marginBottom: '12px',
                                            margin: 0
                                          }}
                                        >
                                          Electrical Contractor
                                        </p>
                                        <div 
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            marginBottom: '12px',
                                            justifyContent: 'center'
                                          }}
                                        >
                                          {[1, 2, 3, 4, 5].map((i) => (
                                            <Star key={i} size={16} weight="fill" color="#F59E0B" />
                                          ))}
                                          <span 
                                            style={{
                                              fontSize: '14px',
                                              color: 'var(--muted-foreground)',
                                              marginLeft: '4px'
                                            }}
                                          >
                                            4.9 (156 reviews)
                                          </span>
                                        </div>
                                        <button
                                          style={{
                                            background: 'transparent',
                                            color: '#0066FF',
                                            border: '1px solid #0066FF',
                                            borderRadius: '8px',
                                            padding: '8px 16px',
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            marginTop: 'auto',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            cursor: 'pointer',
                                            width: '100%'
                                          }}
                                          onMouseEnter={(e) => {
                                            e.currentTarget.style.background = '#0066FF';
                                            e.currentTarget.style.color = '#FFFFFF';
                                          }}
                                          onMouseLeave={(e) => {
                                            e.currentTarget.style.background = 'transparent';
                                            e.currentTarget.style.color = '#0066FF';
                                          }}
                                        >
                                          Contact
                                        </button>
                                      </motion.div>
                                  </div>
                                </div>
                              </div>
                              </ScrollAnimatedSection>

                              {/* Benefits & Stats */}
                              <ScrollAnimatedSection>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-3">
                                <div className="text-center">
                                  <div className="flex items-center justify-center gap-2 mb-2">
                                    <Clock className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                                    <span className="text-base md:text-lg font-bold">24hr</span>
                                  </div>
                                  <p className="text-xs md:text-sm text-muted-foreground">Avg Response</p>
                                </div>
                                <div className="text-center">
                                  <div className="flex items-center justify-center gap-2 mb-2">
                                    <Star className="w-5 h-5 md:w-6 md:h-6 text-amber-500" weight="fill" />
                                    <span className="text-base md:text-lg font-bold">4.8/5</span>
                                  </div>
                                  <p className="text-xs md:text-sm text-muted-foreground">Avg Rating</p>
                                </div>
                                <div className="text-center">
                                  <div className="flex items-center justify-center gap-2 mb-2">
                                    <Users className="w-5 h-5 md:w-6 md:h-6 text-accent" />
                                    <span className="text-base md:text-lg font-bold">3.5K+</span>
                                  </div>
                                  <p className="text-xs md:text-sm text-muted-foreground">Contractors</p>
                                </div>
                                <div className="text-center">
                                  <div className="flex items-center justify-center gap-2 mb-2">
                                    <CheckCircleIcon className="w-5 h-5 md:w-6 md:h-6 text-secondary" weight="fill" />
                                    <span className="text-base md:text-lg font-bold">$20</span>
                                  </div>
                                  <p className="text-xs md:text-sm text-muted-foreground">One-time Fee</p>
                                </div>
                              </div>
                              </ScrollAnimatedSection>
                            </div>
                          </Card>
                        </div>
                      </ScrollAnimatedSection>
                      
                      <ScrollAnimatedSection>
                        <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--card-foreground)' }}>Quick Actions</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <ActionCard
                            icon={MapTrifold}
                            title="Claim Your Territory"
                            description={`Join the first 300 to get FREE forever access with First Priority on every lead in your area. ${getAvailableTerritoryCount().toLocaleString()}+ territories available across ${getStateStats().length} states.`}
                            onPress={() => handleNavClick('territories', 'overview')}
                            buttonText="Explore Territories"
                            iconColor="#008bf8"
                          />

                          <ActionCard
                            icon={Briefcase}
                            title="Browse Jobs"
                            description="Discover 2,800+ active job opportunities across all trades. Find roofing, HVAC, plumbing, electrical work, and more in your local area."
                            onPress={() => handleNavClick('jobs')}
                            buttonText="View Jobs"
                            iconColor="#22c55e"
                          />

                          <ActionCard
                            icon={Hammer}
                            title="Find Contractors"
                            description="Connect with 3,500+ verified professional contractors. View detailed profiles, ratings, reviews, and portfolios to find the perfect match for your project."
                            onPress={() => handleNavClick('contractors-browse')}
                            buttonText="Browse Pros"
                            iconColor="#a855f7"
                          />

                          <ActionCard
                            icon={CurrencyDollar}
                            title="API Integration"
                            description="Access our intelligence and pricing endpoints starting at just $99. Get real-time market data, contractor insights, and automated job matching for your platform."
                            onPress={() => handleNavClick('api')}
                            buttonText="Learn More"
                            iconColor="#008bf8"
                          />
                        </div>
                      </ScrollAnimatedSection>

                      <TerritoryTeaser onExplore={() => handleNavClick('territories', 'overview')} />

                        <Card className="glass-card p-8 border-0 bg-transparent">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                          <div>
                            <h3 className="text-2xl font-bold mb-2">Zero Fees for Contractors</h3>
                            <Badge variant="secondary" className="mb-4">100% Earnings Guarantee</Badge>
                            <p className="text-muted-foreground mb-6">
                              Unlike other platforms that charge 15-30% fees, FairTradeWorker contractors keep 100% of their job earnings. The first 300 territory operators get First Priority forever = FREE. After that, pricing is FIPS-based and highly competitive (starting at $79 one-time + $7.99/month). Homeowners pay a one-time $20 platform fee per job.
                            </p>
                            <div className="space-y-3">
                              <div className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-secondary flex-shrink-0" weight="fill" />
                                <div>
                                  <p className="text-sm font-semibold">No platform fees for contractors</p>
                                  <p className="text-xs text-muted-foreground">Never lose a percentage of your earnings</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-secondary flex-shrink-0" weight="fill" />
                                <div>
                                  <p className="text-sm font-semibold">Keep 100% of job payments</p>
                                  <p className="text-xs text-muted-foreground">Full payment released upon completion</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-secondary flex-shrink-0" weight="fill" />
                                <div>
                                  <p className="text-sm font-semibold">Instant payouts available</p>
                                  <p className="text-xs text-muted-foreground">Get paid immediately after job approval</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-secondary flex-shrink-0" weight="fill" />
                                <div>
                                  <p className="text-sm font-semibold">Secure escrow protection</p>
                                  <p className="text-xs text-muted-foreground">Funds guaranteed before starting work</p>
                                </div>
                              </div>
                            </div>
                            <PushableButton 
                              size="lg" 
                              className="mt-6 transition-colors border-2 border-gray-300 text-gray-600" 
                              onClick={() => handleNavClick('contractor', 'dashboard')}
                              color="#ffffff"
                            >
                              Join as Contractor
                              <ArrowRight className="w-5 h-5 ml-2" />
                            </PushableButton>
                          </div>
                          <div className="bg-white rounded-2xl p-6 shadow-2xl border-2 border-muted">
                            <h4 className="font-bold mb-2 text-center">$10,000 Job Payment Example</h4>
                            <p className="text-xs text-muted-foreground text-center mb-4">How the money flows</p>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                                <div>
                                  <span className="text-sm font-semibold">Job Payment</span>
                                  <p className="text-xs text-muted-foreground">From homeowner</p>
                                </div>
                                <span className="font-bold">$10,000</span>
                              </div>
                              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                                <div>
                                  <span className="text-sm font-semibold">Platform Fee</span>
                                  <p className="text-xs text-muted-foreground">One-time charge</p>
                                </div>
                                <span className="font-bold text-blue-600">$20</span>
                              </div>
                              <div className="flex items-center justify-between p-3 bg-secondary/10 rounded-lg border-2 border-secondary/30">
                                <div>
                                  <span className="text-sm font-semibold">Contractor Receives</span>
                                  <p className="text-xs text-muted-foreground">100% of job amount</p>
                                </div>
                                <span className="font-bold text-secondary text-lg">$10,000</span>
                              </div>
                            </div>
                            <div className="mt-4 p-3 rounded-lg border" style={{ backgroundColor: 'var(--muted)', borderColor: 'var(--border)' }}>
                              <p className="text-xs text-muted-foreground">
                                <span className="font-semibold text-foreground">Territory operators</span> get First Priority on every lead. The first 300 get it forever free. After that, pricing is FIPS-based and highly competitive (starting at $79 one-time + $7.99/month).
                              </p>
                            </div>
                          </div>
                        </div>
                        </Card>

                        {/* Why FairTradeWorker? Comparison Section */}
                        <ScrollAnimatedSection>
                          <div className="mt-12 space-y-6">
                          <div className="text-center">
                            <h3 className="text-3xl font-bold mb-2" style={{ color: 'var(--card-foreground)' }}>The Fairer Way to Hire</h3>
                            <p style={{ color: 'var(--muted-foreground)' }}>See how we compare to traditional platforms</p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Left Column - Traditional Platforms */}
                            <Card className="p-6 shadow-md rounded-lg w-full" style={{ backgroundColor: 'var(--card)' }}>
                              <h4 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>Traditional Platforms</h4>
                              <ul className="space-y-3">
                                <li className="flex items-start gap-3">
                                  <span className="text-xl" style={{ color: '#ef4444' }}>❌</span>
                                  <span className="text-sm" style={{ color: 'var(--card-foreground)' }}>Platform fees up to 20%</span>
                                </li>
                                <li className="flex items-start gap-3">
                                  <span className="text-xl" style={{ color: '#ef4444' }}>❌</span>
                                  <span className="text-sm" style={{ color: 'var(--card-foreground)' }}>Contractors pay for every lead</span>
                                </li>
                                <li className="flex items-start gap-3">
                                  <span className="text-xl" style={{ color: '#ef4444' }}>❌</span>
                                  <span className="text-sm" style={{ color: 'var(--card-foreground)' }}>Generic matching algorithms</span>
                                </li>
                                <li className="flex items-start gap-3">
                                  <span className="text-xl" style={{ color: '#ef4444' }}>❌</span>
                                  <span className="text-sm" style={{ color: 'var(--card-foreground)' }}>Slow response times</span>
                                </li>
                                <li className="flex items-start gap-3">
                                  <span className="text-xl" style={{ color: '#ef4444' }}>❌</span>
                                  <span className="text-sm" style={{ color: 'var(--card-foreground)' }}>Race to the bottom pricing</span>
                                </li>
                              </ul>
                            </Card>

                            {/* Right Column - FairTradeWorker */}
                            <Card className="p-6 shadow-md rounded-lg w-full" style={{ backgroundColor: 'var(--card)' }}>
                              <h4 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>FairTradeWorker</h4>
                              <ul className="space-y-3">
                                <li className="flex items-start gap-3">
                                  <span className="text-xl" style={{ color: '#22c55e' }}>✅</span>
                                  <span className="text-sm" style={{ color: 'var(--card-foreground)' }}>Zero platform fees</span>
                                </li>
                                <li className="flex items-start gap-3">
                                  <span className="text-xl" style={{ color: '#22c55e' }}>✅</span>
                                  <span className="text-sm" style={{ color: 'var(--card-foreground)' }}>Free for contractors to quote</span>
                                </li>
                                <li className="flex items-start gap-3">
                                  <span className="text-xl" style={{ color: '#22c55e' }}>✅</span>
                                  <span className="text-sm" style={{ color: 'var(--card-foreground)' }}>AI-powered instant matching</span>
                                </li>
                                <li className="flex items-start gap-3">
                                  <span className="text-xl" style={{ color: '#22c55e' }}>✅</span>
                                  <span className="text-sm" style={{ color: 'var(--card-foreground)' }}>24hr average response time</span>
                                </li>
                                <li className="flex items-start gap-3">
                                  <span className="text-xl" style={{ color: '#22c55e' }}>✅</span>
                                  <span className="text-sm" style={{ color: 'var(--card-foreground)' }}>Quality pros, fair prices</span>
                                </li>
                              </ul>
                            </Card>
                          </div>

                          {/* CTA Button */}
                          <div className="text-center">
                            <PushableButton 
                              size="lg" 
                              onClick={() => handleCreateJob()}
                              color="#2563eb"
                              className="font-bold text-white w-full md:w-auto"
                            >
                              Post Your First Job — It's Free
                            </PushableButton>
                          </div>
                          </div>
                        </ScrollAnimatedSection>
                    </div>
                  )}
                  {activeTab === 'jobs' && (
                    <JobsTab 
                      user={currentUser || undefined}
                      onPostJob={handleCreateJob}
                      onJobSelect={(job) => {
                        setSelectedJob(job);
                      }}
                      initialSearchTerm={jobsSearchQuery}
                    />
                  )}
                  {activeTab === 'contractors-browse' && <ContractorBrowser />}
                  {activeTab === 'homeowner' && (
                    currentUser ? (
                      <HomeownerDashboard user={currentUser} activeSubTab={activeSubTab} />
                    ) : (
                      <div className="space-y-6">
                        <div className="text-center py-12">
                          <h2 className="text-2xl font-bold mb-4">Homeowner Dashboard</h2>
                          <p className="text-muted-foreground mb-6">
                            Sign in or create an account to access your homeowner dashboard
                          </p>
                          <div className="flex gap-4 justify-center">
                            <PushableButton
                              onClick={() => {
                                setLoginModalMode('login');
                                setShowLogin(true);
                              }}
                              size="md"
                              color="#008bf8"
                            >
                              <SignIn className="w-4 h-4 mr-2" />
                              Sign In
                            </PushableButton>
                            <PushableButton
                              onClick={() => {
                                setLoginModalMode('signup');
                                setShowLogin(true);
                              }}
                              size="md"
                              color="#ffffff"
                              className="border-2 border-primary text-primary"
                            >
                              <UserPlus className="w-4 h-4 mr-2" />
                              Sign Up
                            </PushableButton>
                          </div>
                        </div>
                      </div>
                    )
                  )}
                  {activeTab === 'territories' && (
                    <TerritoryPage currentUser={currentUser} />
                  )}
                  {activeTab === 'contractor' && (
                    currentUser ? (
                      <ContractorDashboard user={currentUser} subTab={activeSubTab} />
                    ) : (
                      <div className="space-y-6">
                        <div className="text-center py-12">
                          <h2 className="text-2xl font-bold mb-4">Contractor Dashboard</h2>
                          <p className="text-muted-foreground mb-6">
                            Sign in or create a contractor account to access your dashboard
                          </p>
                          <div className="flex gap-4 justify-center">
                            <Button
                              onClick={() => {
                                setLoginModalMode('login');
                                setShowLogin(true);
                              }}
                            >
                              <SignIn className="w-4 h-4 mr-2" />
                              Sign In
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setLoginModalMode('signup');
                                setShowLogin(true);
                              }}
                            >
                              <UserPlus className="w-4 h-4 mr-2" />
                              Sign Up
                            </Button>
                          </div>
                        </div>
                      </div>
                    )
                  )}
                  {activeTab === 'subcontractor' && <SubcontractorDashboard user={currentUser || undefined} subTab={activeSubTab} />}
                  {activeTab === 'dispatch' && <DispatchMap />}
                  {activeTab === 'messages' && <MessagesView userId={currentUser?.id || ''} />}
                  {activeTab === 'api' && <IntelligenceAPIManager userId={currentUser?.id || ''} />}
                  {activeTab === 'partners' && <PartnerDashboard activeSubTab={activeSubTab} />}
                  {activeTab === 'warranty' && activeSubTab === 'file-claim' && <FileAClaim />}
                  {activeTab === 'warranty' && activeSubTab !== 'file-claim' && (
                    <WarrantySection onFileClaimClick={() => handleNavClick('warranty', 'file-claim')} />
                  )}
                  {activeTab === 'contact' && <ContactUsPage />}
                  {activeTab === 'help' && <HelpCenter />}
                  {activeTab === 'settings' && <SettingsPage />}
                  {activeTab === 'resources' && <ResourceCenter />}
                  {activeTab === 'blog' && <BlogPage />}
                  {activeTab === 'compare' && <CompareContractors />}
                  {activeTab === 'estimator' && <PriceEstimator />}
                  {activeTab === 'gallery' && <ProjectGallery />}
                  {activeTab === 'invoice' && <InvoiceGenerator />}
                  {activeTab === 'expenses' && <ExpenseTracker />}
                  {activeTab === 'tax' && <TaxHelper />}
                  {activeTab === 'training' && <TrainingAcademy />}
                  {activeTab === 'success' && <SuccessStories />}
                  {activeTab === 'forum' && <CommunityForum />}
                  {activeTab === 'reviews' && <ReviewsTestimonials />}
                  {activeTab === 'network' && <ContractorNetwork />}
                  {activeTab === 'analytics' && <AnalyticsDashboard />}
                  {activeTab === 'projects' && <ProjectManager />}
                  {activeTab === 'portal' && <ClientPortal />}
                  {activeTab === 'equipment' && <EquipmentInventory />}
                  {activeTab === 'time' && <TimeTracker />}
                  {activeTab === 'quote' && <QuoteBuilder />}
                  {activeTab === 'directory' && <ContractorDirectory />}
                  {activeTab === 'payments' && <PaymentProcessing />}
                  {activeTab === 'documents' && <DocumentManager />}
                  {activeTab === 'schedule' && <SchedulingCalendar />}
                  {activeTab === 'communication' && <CommunicationHub />}
                  {activeTab === 'notifications-center' && <NotificationCenter />}
                  {activeTab === 'search' && <AdvancedSearch />}
                  {activeTab === 'leads' && <LeadManagement />}
                  {activeTab === 'crm' && <CustomerRelationshipManager />}
                  {activeTab === 'reports' && <ReportingSuite />}
                  {activeTab === 'inventory' && <InventoryManagement />}
                  {activeTab === 'quality' && <QualityAssurance />}
                  {activeTab === 'compliance' && <ComplianceTracker />}
                  {activeTab === 'workflows' && <WorkflowAutomation />}
                  {activeTab === 'knowledge' && <KnowledgeBase />}
                  {activeTab === 'referrals' && <ReferralProgram />}
                  {activeTab === 'loyalty' && <LoyaltyProgram />}
                  {legalPage === 'terms' && <TermsOfService />}
                  {legalPage === 'privacy' && <PrivacyPolicy />}
                  {legalPage === 'cookies' && <CookiePolicy />}
                  {legalPage === 'about' && <AboutUs />}
                  {legalPage === 'how-it-works' && <HowItWorks />}
                  {activeTab === 'learning' && (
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
                  )}
                  {activeTab === 'first300' && <First300Page />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <LegalFooter onNavigate={handleLegalNav} />
      {paymentJobData && (
        <PaymentModal
          open={showPaymentModal}
          onOpenChange={setShowPaymentModal}
          amount={paymentJobData.amount}
          jobTitle={paymentJobData.title}
          onPaymentComplete={() => {
            setShowPaymentModal(false);
            setPaymentJobData(null);
          }}
        />
      )}
      {activeTab === 'admin' && currentUser?.role === 'admin' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
          className="border-t-2 border-primary/20 bg-muted/20"
        >
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-primary">
                  <ChartBar className="w-6 h-6 text-white" weight="fill" />
                </div>
                <h2 className="text-2xl font-bold">Admin Dashboard - Platform Analytics</h2>
              </div>
              <p className="text-muted-foreground">Platform analytics, learning metrics, and performance</p>
            </div>
            
            <Tabs defaultValue="revenue" className="w-full">
              <TabsList className="grid w-full max-w-4xl grid-cols-6 mb-6" style={{ backgroundColor: 'var(--card)' }}>
                <TabsTrigger value="revenue">
                  <CurrencyDollar className="w-4 h-4 mr-2" />
                  Revenue
                </TabsTrigger>
                <TabsTrigger value="learning">
                  <Brain className="w-4 h-4 mr-2" />
                  Learning
                </TabsTrigger>
                <TabsTrigger value="analytics">
                  <ChartBar className="w-4 h-4 mr-2" />
                  Analytics
                </TabsTrigger>
                <TabsTrigger value="api-docs">
                  <Lightning className="w-4 h-4 mr-2" />
                  API Docs
                </TabsTrigger>
                <TabsTrigger value="approvals">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approvals
                </TabsTrigger>
              </TabsList>

              <TabsContent value="revenue">
                <AdminRevenueDashboard />
              </TabsContent>

              <TabsContent value="learning">
                <AdminLearningDashboard />
              </TabsContent>

              <TabsContent value="analytics">
                <AnalyticsDashboard />
              </TabsContent>

    <TabsContent value="api-docs">
      <APIDocumentationScreen />
    </TabsContent>
    <TabsContent value="approvals">
      <ApprovalDashboard />
    </TabsContent>
  </Tabs>
          </div>
        </motion.div>
      )}

      {/* Login Modal Overlay */}
      {showLogin && (
        <LoginModal
          onLogin={handleLogin}
          onSignUp={handleSignUp}
          onDemoLogin={handleDemoLogin}
          onClose={() => setShowLogin(false)}
          initialMode={loginModalMode}
        />
      )}
      

      {/* Job Details Screen */}
      {selectedJob && currentUser && !showBidScreen && (
        <JobDetailsScreen
          job={selectedJob}
          user={currentUser}
          onClose={() => {
            setSelectedJob(null);
            setActiveTab('jobs');
          }}
          onBidClick={() => setShowBidScreen(true)}
          onJobUpdated={async () => {
            // Reload job data to get updated bid status
            const updatedJob = await dataStore.getJobById(selectedJob.id);
            if (updatedJob) {
              setSelectedJob(updatedJob);
              // If bid was accepted, show payment tab
              const acceptedBid = updatedJob.bids.find(b => b.status === 'accepted');
              if (acceptedBid && currentUser?.role === 'homeowner') {
                toast.success('Bid accepted! Payment schedule is now available.');
              }
            }
          }}
        />
      )}

      {/* Bid Screen */}
      {selectedJob && currentUser && showBidScreen && (
        <BidScreen
          job={selectedJob}
          user={currentUser}
          onClose={() => setShowBidScreen(false)}
          onBidSubmitted={async () => {
            setShowBidScreen(false);
            // Reload job data to show the new bid
            const updatedJob = await dataStore.getJobById(selectedJob.id);
            if (updatedJob) {
              setSelectedJob(updatedJob);
              toast.success('Bid submitted successfully! Your bid is now visible.');
            } else {
              toast.success('Bid submitted successfully!');
            }
          }}
        />
      )}
    </div>
  );
}

export default App;
