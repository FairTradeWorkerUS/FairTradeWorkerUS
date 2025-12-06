/**
 * Tracking Dashboard
 * 
 * Track all features in one place.
 * Measure money, usage, happiness, and problems.
 */

export interface FeatureAnalytics {
  featureName: string;
  revenue: number;
  usage: number;
  contractorEarnings: number;
  customerSatisfaction: number;
  disputes: number;
  refunds: number;
}

export interface DashboardStats {
  finishToday: FeatureAnalytics;
  referralCards: FeatureAnalytics;
  travelFee: FeatureAnalytics;
  weatherAlert: FeatureAnalytics;
  getPaidNow: FeatureAnalytics;
  threeOptions: FeatureAnalytics;
  socialPost: FeatureAnalytics;
  oneYearReminder: FeatureAnalytics;
  smartSchedule: FeatureAnalytics;
  materialBreakdown: FeatureAnalytics;
  extraWork: FeatureAnalytics;
  reviewReply: FeatureAnalytics;
  seasonalReminders: FeatureAnalytics;
  homeownerTips: FeatureAnalytics;
}

/**
 * Get analytics for a specific feature
 */
export async function getFeatureAnalytics(featureName: string): Promise<FeatureAnalytics> {
  try {
    const statsKey = `${featureName}-stats`;
    const stats: any = await window.spark.kv.get(statsKey) || {};

    // Calculate revenue and earnings based on feature
    let revenue = 0;
    let contractorEarnings = 0;
    let usage = 0;

    switch (featureName) {
      case 'finish-today':
        revenue = stats.totalEarnings || 0;
        contractorEarnings = revenue; // Contractor gets the fee
        usage = stats.accepted || 0;
        break;
      case 'referral-cards':
        revenue = stats.totalMailingCost || 0;
        contractorEarnings = 0; // Platform revenue
        usage = stats.created || 0;
        break;
      case 'travel-fee':
        revenue = 0; // Contractor keeps it
        contractorEarnings = stats.totalFees || 0;
        usage = stats.added || 0;
        break;
      case 'weather-alert':
        revenue = (stats.weatherGuarantee || 0) * 25; // $25 per guarantee
        contractorEarnings = revenue; // Contractor gets paid if rained out
        usage = stats.alertsShown || 0;
        break;
      case 'get-paid-now':
        revenue = stats.totalFees || 0; // $4 per fast pay
        contractorEarnings = 0; // Platform revenue
        usage = stats.fast || 0;
        break;
      case 'three-options':
        revenue = 0;
        contractorEarnings = stats.averageRevenue || 0;
        usage = stats.selected || 0;
        break;
      case 'social-post':
        revenue = 0;
        contractorEarnings = 0;
        usage = stats.posted || 0;
        break;
      case 'one-year-reminder':
        revenue = (stats.withGiftCard || 0) * 5; // $5 per gift card
        contractorEarnings = 0;
        usage = stats.sent || 0;
        break;
      case 'smart-schedule':
        revenue = 0;
        contractorEarnings = 0; // Time saved = value
        usage = stats.slotsSelected || 0;
        break;
      case 'material-breakdown':
        revenue = 0;
        contractorEarnings = 0;
        usage = stats.withBreakdown || 0;
        break;
      case 'extra-work':
        revenue = 0;
        contractorEarnings = stats.totalAmount || 0;
        usage = stats.approved || 0;
        break;
      case 'review-reply':
        revenue = 0;
        contractorEarnings = 0;
        usage = stats.replied || 0;
        break;
      case 'seasonal-reminders':
        revenue = 0;
        contractorEarnings = 0;
        usage = stats.sent || 0;
        break;
      case 'homeowner-tips':
        revenue = 0;
        contractorEarnings = 0;
        usage = stats.opened || 0;
        break;
    }

    return {
      featureName,
      revenue,
      usage,
      contractorEarnings,
      customerSatisfaction: stats.customerSatisfaction || 0,
      disputes: stats.disputes || 0,
      refunds: stats.refunds || 0,
    };
  } catch (error) {
    console.error(`Failed to get analytics for ${featureName}:`, error);
    return {
      featureName,
      revenue: 0,
      usage: 0,
      contractorEarnings: 0,
      customerSatisfaction: 0,
      disputes: 0,
      refunds: 0,
    };
  }
}

/**
 * Get complete dashboard stats
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const features = [
    'finish-today',
    'referral-cards',
    'travel-fee',
    'weather-alert',
    'get-paid-now',
    'three-options',
    'social-post',
    'one-year-reminder',
    'smart-schedule',
    'material-breakdown',
    'extra-work',
    'review-reply',
    'seasonal-reminders',
    'homeowner-tips',
  ];

  const analytics = await Promise.all(
    features.map(feature => getFeatureAnalytics(feature))
  );

  return {
    finishToday: analytics[0],
    referralCards: analytics[1],
    travelFee: analytics[2],
    weatherAlert: analytics[3],
    getPaidNow: analytics[4],
    threeOptions: analytics[5],
    socialPost: analytics[6],
    oneYearReminder: analytics[7],
    smartSchedule: analytics[8],
    materialBreakdown: analytics[9],
    extraWork: analytics[10],
    reviewReply: analytics[11],
    seasonalReminders: analytics[12],
    homeownerTips: analytics[13],
  };
}

/**
 * Get contractor-specific analytics
 */
export async function getContractorAnalytics(contractorId: string): Promise<Partial<DashboardStats>> {
  try {
    // In production, filter by contractorId
    const allStats = await getDashboardStats();
    
    // For now, return all stats (in production, filter by contractor)
    return allStats;
  } catch (error) {
    console.error('Failed to get contractor analytics:', error);
    return {};
  }
}

/**
 * Format currency
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

/**
 * Format percentage
 */
export function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

