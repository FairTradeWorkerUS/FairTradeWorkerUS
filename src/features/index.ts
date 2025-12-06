/**
 * Honest Value Add Features
 * 
 * All features exported from a single entry point for easy importing.
 */

// Invoice features
export { FinishToday } from './invoice/FinishToday';
export { ExtraWork, ExtraWorkApproval } from './invoice/ExtraWork';
export type { ExtraWorkRequest } from './invoice/ExtraWork';

// Marketing features
export { ReferralCards } from './marketing/ReferralCards';
export type { ReferralCardData } from './marketing/ReferralCards';
export { SocialPost } from './marketing/SocialPost';
export type { SocialPostData } from './marketing/SocialPost';

// Quote features
export { TravelFee, TravelFeeDisplay } from './quote/TravelFee';
export { WeatherAlert } from './quote/WeatherAlert';
export { ThreeOptions, ThreeOptionsDisplay } from './quote/ThreeOptions';
export type { QuoteOption } from './quote/ThreeOptions';
export { MaterialList, MaterialListDisplay } from './quote/MaterialList';
export type { MaterialItem } from './quote/MaterialList';

// Payment features
export { GetPaidNow } from './payments/GetPaidNow';

// CRM features
export { OneYearReminder } from './crm/OneYearReminder';
export type { ReminderData, ReminderMessage } from './crm/OneYearReminder';
export { SeasonalReminders } from './crm/SeasonalReminders';
export type { SeasonalReminder } from './crm/SeasonalReminders';

// Scheduling features
export { SmartSchedule } from './scheduling/SmartSchedule';
export type { ScheduledJob } from './scheduling/SmartSchedule';

// Review features
export { ReplyHelper } from './reviews/ReplyHelper';
export type { Review } from './reviews/ReplyHelper';

// Education features
export { HomeownerTips } from './education/HomeownerTips';

// Analytics
export {
  getFeatureAnalytics,
  getDashboardStats,
  getContractorAnalytics,
  formatCurrency,
  formatPercentage,
} from '../lib/analytics/dashboard';
export type { FeatureAnalytics, DashboardStats } from '../lib/analytics/dashboard';

