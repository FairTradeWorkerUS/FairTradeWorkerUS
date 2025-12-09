import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Home, Briefcase, MapPin, MessageSquare, User, Settings, Navigation, Camera } from 'lucide-react-native';

// Import screens
import HomeScreen from '@/screens/HomeScreen';
import JobPostScreen from '@/screens/JobPostScreen';
import JobDetailsScreen from '@/screens/JobDetailsScreen';
import SubmitBidScreen from '@/screens/SubmitBidScreen';
import VideoJobCreationScreen from '@/screens/VideoJobCreationScreen';
import LoginScreen from '@/screens/LoginScreen';
import PaymentScreen from '@/screens/PaymentScreen';
import TerritoriesScreen from '@/screens/TerritoriesScreen';
import JobsScreen from '@/screens/JobsScreen';
import MessagesScreen from '@/screens/MessagesScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import RouteScreen from '@/screens/RouteScreen';
import SettingsScreen from '@/screens/SettingsScreen';
import ReferralSystemScreen from '@/screens/ReferralSystemScreen';
import IntelligenceAPIManagerScreen from '@/screens/IntelligenceAPIManagerScreen';
import WarrantyScreen from '@/screens/WarrantyScreen';
import FileAClaimScreen from '@/screens/FileAClaimScreen';
import ContractorBrowserScreen from '@/screens/ContractorBrowserScreen';
import AnalyticsDashboardScreen from '@/screens/AnalyticsDashboardScreen';
import First300Screen from '@/screens/First300Screen';
import PartnerDashboardScreen from '@/screens/PartnerDashboardScreen';
import ClientPortalScreen from '@/screens/ClientPortalScreen';
import QuoteBuilderScreen from '@/screens/QuoteBuilderScreen';
import InvoiceGeneratorScreen from '@/screens/InvoiceGeneratorScreen';
import ProjectManagerScreen from '@/screens/ProjectManagerScreen';
import TimeTrackerScreen from '@/screens/TimeTrackerScreen';
import DocumentManagerScreen from '@/screens/DocumentManagerScreen';
import ExpenseTrackerScreen from '@/screens/ExpenseTrackerScreen';
import LeadManagementScreen from '@/screens/LeadManagementScreen';
import EquipmentInventoryScreen from '@/screens/EquipmentInventoryScreen';
import LiveBiddingWarRoomScreen from '@/screens/LiveBiddingWarRoomScreen';
import CrewManagementScreen from '@/screens/CrewManagementScreen';
import SubcontractorFinderScreen from '@/screens/SubcontractorFinderScreen';
import SchedulingCalendarScreen from '@/screens/SchedulingCalendarScreen';
import ComplianceTrackerScreen from '@/screens/ComplianceTrackerScreen';
import ReviewsTestimonialsScreen from '@/screens/ReviewsTestimonialsScreen';
import ReportingSuiteScreen from '@/screens/ReportingSuiteScreen';
import CommunicationHubScreen from '@/screens/CommunicationHubScreen';
import CommunityForumScreen from '@/screens/CommunityForumScreen';
import WorkflowAutomationScreen from '@/screens/WorkflowAutomationScreen';
import CustomerRelationshipManagerScreen from '@/screens/CustomerRelationshipManagerScreen';
import InventoryManagementScreen from '@/screens/InventoryManagementScreen';
import TaxHelperScreen from '@/screens/TaxHelperScreen';
import QualityAssuranceScreen from '@/screens/QualityAssuranceScreen';
import AILearningDashboardScreen from '@/screens/AILearningDashboardScreen';
import EstimateAccuracyTrendScreen from '@/screens/EstimateAccuracyTrendScreen';

export type RootStackParamList = {
  MainTabs: undefined;
  JobPost: undefined;
  JobDetails: { jobId: string };
  Messages: { jobId?: string } | undefined;
  Route: undefined;
  Settings: undefined;
  SubmitBid: { jobId: string };
  VideoJobCreation: undefined;
  Login: undefined;
  Payment: { 
    territoryId?: string; 
    amount?: number; 
    zipCode?: string; 
    type: 'territory_claim' | 'subscription' 
  };
  ReferralSystem: undefined;
  IntelligenceAPI: undefined;
  Warranty: undefined;
  FileAClaim: undefined;
  ContractorBrowser: undefined;
  Analytics: undefined;
  First300: undefined;
  PartnerDashboard: undefined;
  ClientPortal: undefined;
  QuoteBuilder: undefined;
  InvoiceGenerator: undefined;
  ProjectManager: undefined;
  TimeTracker: undefined;
  DocumentManager: undefined;
  ExpenseTracker: undefined;
  LeadManagement: undefined;
  EquipmentInventory: undefined;
  LiveBiddingWarRoom: undefined;
  CrewManagement: undefined;
  SubcontractorFinder: undefined;
  SchedulingCalendar: undefined;
  ComplianceTracker: undefined;
  ReviewsTestimonials: undefined;
  ReportingSuite: undefined;
  CommunicationHub: undefined;
  CommunityForum: undefined;
  WorkflowAutomation: undefined;
  CustomerRelationshipManager: undefined;
  InventoryManagement: undefined;
  TaxHelper: undefined;
  QualityAssurance: undefined;
  AILearningDashboard: undefined;
  EstimateAccuracyTrend: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Jobs: undefined;
  Territories: undefined;
  Messages: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#0ea5e9',
        tabBarInactiveTintColor: '#6b7280',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e5e7eb',
          paddingTop: 8,
          paddingBottom: 8,
          height: 60,
        },
        headerStyle: {
          backgroundColor: '#0ea5e9',
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
          headerTitle: 'FairTradeWorker',
        }}
      />
      <Tab.Screen
        name="Jobs"
        component={JobsScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Briefcase color={color} size={size} />,
          headerTitle: 'Browse Jobs',
        }}
      />
      <Tab.Screen
        name="Territories"
        component={TerritoriesScreen}
        options={{
          tabBarIcon: ({ color, size }) => <MapPin color={color} size={size} />,
          headerTitle: 'Territories',
        }}
      />
      <Tab.Screen
        name="Messages"
        component={MessagesScreen}
        options={{
          tabBarIcon: ({ color, size }) => <MessageSquare color={color} size={size} />,
          headerTitle: 'Messages',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
          headerTitle: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0ea5e9',
          },
          headerTintColor: '#ffffff',
          headerTitleStyle: {
            fontWeight: '600',
          },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="JobPost"
          component={JobPostScreen}
          options={{ 
            headerTitle: 'Post a Job',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="JobDetails"
          component={JobDetailsScreen}
          options={{ 
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="Messages"
          component={MessagesScreen}
          options={{ 
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="SubmitBid"
          component={SubmitBidScreen}
          options={{ 
            headerShown: false,
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="VideoJobCreation"
          component={VideoJobCreationScreen}
          options={{ 
            headerShown: false,
            presentation: 'fullScreenModal',
          }}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ 
            headerShown: false,
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="Payment"
          component={PaymentScreen}
          options={{ 
            headerShown: false,
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="Route"
          component={RouteScreen}
          options={{ headerTitle: 'Route Optimization' }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ headerTitle: 'Settings' }}
        />
        <Stack.Screen
          name="ReferralSystem"
          component={ReferralSystemScreen}
          options={{ headerTitle: 'Referral Program' }}
        />
        <Stack.Screen
          name="IntelligenceAPI"
          component={IntelligenceAPIManagerScreen}
          options={{ headerTitle: 'Intelligence API' }}
        />
        <Stack.Screen
          name="Warranty"
          component={WarrantyScreen}
          options={{ headerTitle: 'Warranty Protection' }}
        />
        <Stack.Screen
          name="FileAClaim"
          component={FileAClaimScreen}
          options={{ headerTitle: 'File a Claim' }}
        />
        <Stack.Screen
          name="ContractorBrowser"
          component={ContractorBrowserScreen}
          options={{ headerTitle: 'Find Contractors' }}
        />
        <Stack.Screen
          name="Analytics"
          component={AnalyticsDashboardScreen}
          options={{ headerTitle: 'Analytics' }}
        />
        <Stack.Screen
          name="First300"
          component={First300Screen}
          options={{ headerTitle: 'First Priority' }}
        />
        <Stack.Screen
          name="PartnerDashboard"
          component={PartnerDashboardScreen}
          options={{ headerTitle: 'Partner Dashboard' }}
        />
        <Stack.Screen
          name="ClientPortal"
          component={ClientPortalScreen}
          options={{ headerTitle: 'Client Portal' }}
        />
        <Stack.Screen
          name="QuoteBuilder"
          component={QuoteBuilderScreen}
          options={{ headerTitle: 'Quote Builder' }}
        />
        <Stack.Screen
          name="InvoiceGenerator"
          component={InvoiceGeneratorScreen}
          options={{ headerTitle: 'Invoice Generator' }}
        />
        <Stack.Screen
          name="ProjectManager"
          component={ProjectManagerScreen}
          options={{ headerTitle: 'Project Manager' }}
        />
        <Stack.Screen
          name="TimeTracker"
          component={TimeTrackerScreen}
          options={{ headerTitle: 'Time Tracker' }}
        />
        <Stack.Screen
          name="DocumentManager"
          component={DocumentManagerScreen}
          options={{ headerTitle: 'Document Manager' }}
        />
        <Stack.Screen
          name="ExpenseTracker"
          component={ExpenseTrackerScreen}
          options={{ headerTitle: 'Expense Tracker' }}
        />
        <Stack.Screen
          name="LeadManagement"
          component={LeadManagementScreen}
          options={{ headerTitle: 'Lead Management' }}
        />
        <Stack.Screen
          name="EquipmentInventory"
          component={EquipmentInventoryScreen}
          options={{ headerTitle: 'Equipment Inventory' }}
        />
        <Stack.Screen
          name="LiveBiddingWarRoom"
          component={LiveBiddingWarRoomScreen}
          options={{ headerTitle: 'Live Bidding War Room' }}
        />
        <Stack.Screen
          name="CrewManagement"
          component={CrewManagementScreen}
          options={{ headerTitle: 'Crew Management' }}
        />
        <Stack.Screen
          name="SubcontractorFinder"
          component={SubcontractorFinderScreen}
          options={{ headerTitle: 'Find Subcontractors' }}
        />
        <Stack.Screen
          name="SchedulingCalendar"
          component={SchedulingCalendarScreen}
          options={{ headerTitle: 'Schedule' }}
        />
        <Stack.Screen
          name="ComplianceTracker"
          component={ComplianceTrackerScreen}
          options={{ headerTitle: 'Compliance Tracker' }}
        />
        <Stack.Screen
          name="ReviewsTestimonials"
          component={ReviewsTestimonialsScreen}
          options={{ headerTitle: 'Reviews & Testimonials' }}
        />
        <Stack.Screen
          name="ReportingSuite"
          component={ReportingSuiteScreen}
          options={{ headerTitle: 'Reporting Suite' }}
        />
        <Stack.Screen
          name="CommunicationHub"
          component={CommunicationHubScreen}
          options={{ headerTitle: 'Communication Hub' }}
        />
        <Stack.Screen
          name="CommunityForum"
          component={CommunityForumScreen}
          options={{ headerTitle: 'Community Forum' }}
        />
        <Stack.Screen
          name="WorkflowAutomation"
          component={WorkflowAutomationScreen}
          options={{ headerTitle: 'Workflow Automation' }}
        />
        <Stack.Screen
          name="CustomerRelationshipManager"
          component={CustomerRelationshipManagerScreen}
          options={{ headerTitle: 'CRM' }}
        />
        <Stack.Screen
          name="InventoryManagement"
          component={InventoryManagementScreen}
          options={{ headerTitle: 'Inventory Management' }}
        />
        <Stack.Screen
          name="TaxHelper"
          component={TaxHelperScreen}
          options={{ headerTitle: 'Tax Helper' }}
        />
        <Stack.Screen
          name="QualityAssurance"
          component={QualityAssuranceScreen}
          options={{ headerTitle: 'Quality Assurance' }}
        />
        <Stack.Screen
          name="AILearningDashboard"
          component={AILearningDashboardScreen}
          options={{ headerTitle: 'AI Learning' }}
        />
        <Stack.Screen
          name="EstimateAccuracyTrend"
          component={EstimateAccuracyTrendScreen}
          options={{ headerTitle: 'Estimate Accuracy' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigator;
