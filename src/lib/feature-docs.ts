/**
 * Feature Documentation Mapping
 * Maps features to their help content, documentation links, and explanations
 */

export interface FeatureDoc {
  title: string;
  description: string;
  features?: string[];
  helpContent: string;
  docLink?: string;
  category: string;
}

export const FEATURE_DOCS: Record<string, FeatureDoc> = {
  // Dashboard Features
  'contractor-dashboard': {
    title: 'Contractor Dashboard',
    description: 'Your central hub for managing all aspects of your contracting business.',
    features: [
      'View and manage all your active and completed jobs',
      'Track earnings with 100% fee-free payouts',
      'Optimize routes to save time and fuel',
      'Access AI learning tools to improve estimates',
      'Find subcontractors and manage your team',
      'Monitor compliance and certifications'
    ],
    helpContent: 'Manage all aspects of your contracting business from one place. Track jobs, earnings, optimize routes, and grow your business with AI-powered insights.',
    docLink: '#help',
    category: 'dashboard'
  },
  'homeowner-dashboard': {
    title: 'Homeowner Dashboard',
    description: 'Manage your home improvement projects from start to finish.',
    features: [
      'Post jobs and get matched with contractors',
      'Review and compare contractor bids',
      'Track project progress in real-time',
      'Communicate with contractors',
      'Make secure payments',
      'Rate and review completed work'
    ],
    helpContent: 'Post jobs, compare bids, track progress, and manage payments all from your dashboard.',
    docLink: '#help',
    category: 'dashboard'
  },
  'earnings': {
    title: 'Earnings Dashboard',
    description: 'Track all your earnings with complete transparency. You keep 100% of what you earn.',
    features: [
      'View total earnings, available balance, and pending payments',
      'Request instant or standard payouts',
      'Track earnings by job with detailed breakdowns',
      'See payment history and transaction details'
    ],
    helpContent: 'You keep 100% of your earnings - zero platform fees. View payment history, request payouts, and manage your finances.',
    docLink: '#help',
    category: 'financial'
  },
  'route-planner': {
    title: 'Route Planner',
    description: 'Optimize your daily route to visit multiple job sites efficiently.',
    features: [
      'Automatically optimize route order for efficiency',
      'Calculate total distance, time, and fuel costs',
      'Avoid tolls, highways, or ferries as needed',
      'Get turn-by-turn directions for optimized route',
      'Save time and reduce fuel expenses'
    ],
    helpContent: 'Save time and fuel costs with AI-powered route planning that considers traffic, distance, and job priorities.',
    docLink: '#help',
    category: 'productivity'
  },
  'ai-learning': {
    title: 'AI Learning & Accuracy Metrics',
    description: 'Our AI learns from every job to improve estimate accuracy.',
    features: [
      'Track estimate accuracy over time',
      'See how AI learns from your completed jobs',
      'Get insights to improve your bidding strategy',
      'View confidence scores and prediction accuracy'
    ],
    helpContent: 'Track your estimation performance, see how the platform learns from your work, and get insights to improve your bidding.',
    docLink: '#help',
    category: 'ai'
  },
  'compliance': {
    title: 'Compliance Dashboard',
    description: 'Stay compliant and verified. Manage all your licenses, insurance, permits, and certifications.',
    features: [
      'Track license expiration dates and renewals',
      'Manage insurance policies and coverage',
      'Store permits and certifications',
      'Get reminders for upcoming renewals',
      'Maintain verified contractor status'
    ],
    helpContent: 'Keep your profile up-to-date to maintain verification status and stay compliant with all requirements.',
    docLink: '#help',
    category: 'compliance'
  },
  'subcontractors': {
    title: 'Find Help & Subcontractors',
    description: 'Expand your capabilities by finding qualified subcontractors for specialized work.',
    features: [
      'Find verified subcontractors by specialty',
      'Hire subcontractors for specific jobs',
      'Manage your crew and team members',
      'Track subcontractor performance',
      'Build your professional network'
    ],
    helpContent: 'Hire help for large projects, manage your crew, and build your network of trusted professionals.',
    docLink: '#help',
    category: 'team'
  },
  'my-jobs': {
    title: 'My Jobs',
    description: 'View all jobs assigned to you. Track progress, communicate with homeowners, and manage deliverables.',
    helpContent: 'See all your active and completed jobs in one place. Track milestones, communicate with clients, and manage your workflow.',
    docLink: '#help',
    category: 'jobs'
  },
  'my-bids': {
    title: 'My Bids',
    description: 'All bids you\'ve submitted on jobs. Track status, see if you\'re the best match, and manage your bidding strategy.',
    helpContent: 'Track all your submitted bids, see which ones are winning, and improve your bidding strategy over time.',
    docLink: '#help',
    category: 'jobs'
  },
  'intelligence': {
    title: 'Business Intelligence',
    description: 'AI-powered insights to grow your business.',
    features: [
      'Get job recommendations based on your specialties',
      'Benchmark your performance against others',
      'Understand market trends and opportunities',
      'Optimize your business strategy'
    ],
    helpContent: 'Get intelligent recommendations, performance benchmarks, and market insights to grow your business.',
    docLink: '#help',
    category: 'ai'
  },
  'analytics': {
    title: 'Analytics Dashboard',
    description: 'Deep analytics on your performance, portfolio insights, and business metrics.',
    features: [
      'Track revenue trends and growth',
      'Analyze service category performance',
      'View location-based insights',
      'Monitor key performance indicators'
    ],
    helpContent: 'Track your business growth with comprehensive analytics and insights.',
    docLink: '#help',
    category: 'analytics'
  },
  'team': {
    title: 'Team Management',
    description: 'Manage your team, track skills development, certifications, and collaboration tools.',
    helpContent: 'Build and manage your team, track skills, certifications, and improve collaboration.',
    docLink: '#help',
    category: 'team'
  },
  'financial': {
    title: 'Financial Planning',
    description: 'Financial planning, competitive analysis, tax helpers, and business financial management tools.',
    helpContent: 'Plan your finances, analyze competition, get tax help, and manage your business finances effectively.',
    docLink: '#help',
    category: 'financial'
  },
  'warranty': {
    title: 'Warranty Management',
    description: 'Track warranty claims and manage warranty work. You have 3 opportunities to fix issues before removal.',
    helpContent: 'Manage warranty claims effectively. You have 3 chances to fix issues - use them wisely to maintain your reputation.',
    docLink: '#help',
    category: 'compliance'
  },
  'territories': {
    title: 'My Territories',
    description: 'Manage territories you own as an operator. Build your contractor network and earn from territory activity.',
    helpContent: 'As a territory operator, manage your territory, build your contractor network, and earn passive income.',
    docLink: '#help',
    category: 'territories'
  }
};

export function getFeatureDoc(featureKey: string): FeatureDoc | undefined {
  return FEATURE_DOCS[featureKey];
}

export function getFeatureHelpContent(featureKey: string): string {
  return FEATURE_DOCS[featureKey]?.helpContent || 'Get help with this feature in the Help Center.';
}

export function getFeatureDocLink(featureKey: string): string {
  return FEATURE_DOCS[featureKey]?.docLink || '#help';
}
