import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CurrencyDollar,
  Bank,
  Wallet,
  TrendUp,
  Users,
  Briefcase,
  ChartLine,
  ChartBar,
  Clock,
  CheckCircle,
  XCircle,
  TestTube,
  Lightning,
  Target,
  Rocket,
  ArrowUp,
  ArrowDown,
  Play,
  Pause,
  Sparkle,
  Trophy,
  Calendar,
  Globe,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';
import { getFirst300ClaimedZips } from '@/lib/first300';
import { getTotalTerritoryCount } from '@/lib/territory-data';

type DemoScale = 'actual' | '100' | '1k' | '10k' | '50k' | '100k' | '250k' | '500k' | '1m';

interface RevenueStream {
  name: string;
  value: number;
  monthly: number;
  annual: number;
  color: string;
  icon: any;
  description: string;
  growth: number;
}

export function AdminRevenueDashboard() {
  const [demoScale, setDemoScale] = useState<DemoScale>(() => {
    const stored = localStorage.getItem('admin-demo-scale');
    return (stored as DemoScale) || 'actual';
  });
  const [demoMode, setDemoMode] = useState(false);
  const [demoSpeed, setDemoSpeed] = useState(5);
  const [isPaused, setIsPaused] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [revenueData, setRevenueData] = useState({
    // Platform Revenue Streams
    platformFees: 0, // $20 per completed job
    installmentFees: 0, // $5 + $5 + $20 = $30 for installments
    territorySubscriptions: 0, // $7.99/month after first 300
    territoryOneTime: 0, // $79 one-time fee
    
    // Operational Metrics
    escrow: 0,
    estimatedEscrow: 0,
    totalJobs: 0,
    owedToContractors: 0,
    owedToSubcontractors: 0,
    completedJobs: 0,
    activeJobs: 0,
    pendingJobs: 0,
    
    // Growth Metrics
    totalUsers: 0,
    contractors: 0,
    homeowners: 0,
    territoryOperators: 0,
    paidTerritories: 0,
    
    // Realistic Business Metrics
    avgJobValue: 0,
    avgDaysToComplete: 0,
    jobCompletionRate: 0,
    contractorChurnRate: 0,
    homeownerChurnRate: 0,
    territoryChurnRate: 0,
    seasonalMultiplier: 1.0,
    dailyActiveUsers: 0,
    weeklyActiveUsers: 0,
    monthlyActiveUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [contractors, setContractors] = useState<User[]>([]);
  const [subcontractors, setSubcontractors] = useState<User[]>([]);
  const [homeowners, setHomeowners] = useState<User[]>([]);
  const [claimedTerritories, setClaimedTerritories] = useState(0);
  const [baseData, setBaseData] = useState<typeof revenueData | null>(null);
  const [revenueHistory, setRevenueHistory] = useState<Array<{ time: number; value: number }>>([]);

  // Revenue model constants
  const PLATFORM_FEE_PER_JOB = 20; // $20 per completed job
  const INSTALLMENT_FEE_TOTAL = 30; // $5 + $5 + $20 for installments
  const INSTALLMENT_RATE = 0.15; // 15% of jobs use installments
  const TERRITORY_MONTHLY_FEE = 7.99; // $7.99/month after first 300
  const TERRITORY_ONE_TIME_FEE = 79; // $79 one-time fee
  const FIRST_300_FREE = 300; // First 300 territories are free
  const AVG_JOB_VALUE = 8500;
  const JOBS_PER_CONTRACTOR_PER_MONTH = 2;
  const CONTRACTOR_TO_OPERATOR_RATE = 0.08; // 8% of contractors become operators
  const INSTALLMENT_JOB_RATE = 0.15; // 15% of jobs use payment installments

  // Realistic business metrics
  const CONTRACTOR_CHURN_RATE = 0.02; // 2% monthly churn
  const HOMEOWNER_CHURN_RATE = 0.05; // 5% monthly churn
  const TERRITORY_CHURN_RATE = 0.01; // 1% monthly churn (very low)
  const JOB_POST_TO_ACCEPTANCE_RATE = 0.72; // 72% of posted jobs get accepted
  const JOB_ACCEPTANCE_TO_COMPLETION_RATE = 0.88; // 88% of accepted jobs complete
  const JOB_COMPLETION_RATE = JOB_POST_TO_ACCEPTANCE_RATE * JOB_ACCEPTANCE_TO_COMPLETION_RATE; // ~63% overall
  const AVG_DAYS_TO_COMPLETE = 14; // Average 14 days to complete a job
  const PAYMENT_PROCESSING_DELAY_DAYS = 3; // 3 days to process payment
  const ESCROW_RELEASE_DELAY_DAYS = 2; // 2 days after completion to release escrow
  const CONTRACTOR_ACTIVITY_VARIANCE = 0.4; // 40% variance in contractor activity
  const JOB_VALUE_STD_DEV = 3500; // Standard deviation for job values

  const scaleMultipliers = useMemo(() => {
    const actualUserCount = contractors.length + subcontractors.length + homeowners.length || 1;
    return {
      actual: 1,
      '100': 100 / actualUserCount,
      '1k': 1000 / actualUserCount,
      '10k': 10000 / actualUserCount,
      '50k': 50000 / actualUserCount,
      '100k': 100000 / actualUserCount,
      '250k': 250000 / actualUserCount,
      '500k': 500000 / actualUserCount,
      '1m': 1000000 / actualUserCount,
    };
  }, [contractors.length, subcontractors.length, homeowners.length]);

  const scaledUsers = useMemo(() => {
    const baseUsers = contractors.length + subcontractors.length + homeowners.length;
    const multiplier = scaleMultipliers[demoScale];
    return Math.round(baseUsers * multiplier);
  }, [contractors.length, subcontractors.length, homeowners.length, demoScale, scaleMultipliers]);

  useEffect(() => {
    loadRevenueData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoScale]);

  // Store base data when demo starts
  useEffect(() => {
    if (demoMode && !baseData) {
      const zeroData = {
        platformFees: 0,
        installmentFees: 0,
        territorySubscriptions: 0,
        territoryOneTime: 0,
        escrow: 0,
        estimatedEscrow: 0,
        totalJobs: 0,
        owedToContractors: 0,
        owedToSubcontractors: 0,
        completedJobs: 0,
        activeJobs: 0,
        pendingJobs: 0,
        totalUsers: 0,
        contractors: 0,
        homeowners: 0,
        territoryOperators: 0,
        paidTerritories: 0,
        avgJobValue: AVG_JOB_VALUE,
        avgDaysToComplete: AVG_DAYS_TO_COMPLETE,
        jobCompletionRate: JOB_COMPLETION_RATE * 100,
        contractorChurnRate: CONTRACTOR_CHURN_RATE * 100,
        homeownerChurnRate: HOMEOWNER_CHURN_RATE * 100,
        territoryChurnRate: TERRITORY_CHURN_RATE * 100,
        seasonalMultiplier: 1.0,
        dailyActiveUsers: 0,
        weeklyActiveUsers: 0,
        monthlyActiveUsers: 0,
      };
      setBaseData(zeroData);
      setRevenueData(zeroData);
    } else if (!isRunning) {
      setBaseData(null);
    }
  }, [isRunning, baseData]);

  // Realistic helper functions
  const getRandomGaussian = (mean: number, stdDev: number) => {
    // Box-Muller transform for normal distribution
    const u1 = Math.random();
    const u2 = Math.random();
    const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return z0 * stdDev + mean;
  };

  const getSeasonalMultiplier = (dayOfYear: number) => {
    // Spring (Mar-May): 1.15x, Summer (Jun-Aug): 1.25x, Fall (Sep-Nov): 1.0x, Winter (Dec-Feb): 0.85x
    const month = Math.floor((dayOfYear % 365) / 30.4);
    if (month >= 2 && month <= 4) return 1.15; // Spring
    if (month >= 5 && month <= 7) return 1.25; // Summer
    if (month >= 8 && month <= 10) return 1.0; // Fall
    return 0.85; // Winter
  };

  const getDayOfWeekMultiplier = (dayOfWeek: number) => {
    // More activity on weekdays (Mon-Fri: 1.1x, Sat: 0.9x, Sun: 0.7x)
    if (dayOfWeek >= 1 && dayOfWeek <= 5) return 1.1;
    if (dayOfWeek === 6) return 0.9;
    return 0.7;
  };

  const getTimeOfDayMultiplier = () => {
    // More activity during business hours (9am-5pm: 1.2x, evening: 0.9x, night: 0.5x)
    const hour = new Date().getHours();
    if (hour >= 9 && hour <= 17) return 1.2;
    if (hour >= 18 && hour <= 21) return 0.9;
    return 0.5;
  };

  const getRealisticJobValue = () => {
    // Log-normal distribution for job values (more realistic than normal)
    const normal = getRandomGaussian(0, 0.6);
    const logValue = Math.log(AVG_JOB_VALUE) + normal;
    return Math.max(500, Math.min(50000, Math.exp(logValue))); // Clamp between $500 and $50k
  };

  const getContractorActivityLevel = () => {
    // Some contractors are very active, some are occasional
    // Returns multiplier between 0.3 and 2.5
    const activity = Math.random();
    if (activity < 0.1) return 0.3; // 10% are very inactive
    if (activity < 0.3) return 0.6; // 20% are inactive
    if (activity < 0.7) return 1.0; // 40% are average
    if (activity < 0.9) return 1.5; // 20% are active
    return 2.5; // 10% are very active
  };

  // Use refs to persist simulation state across renders
  const simulationState = useRef<{
    startTime: number;
    daysElapsed: number;
    totalContractorsEver: number;
    totalHomeownersEver: number;
    totalOperatorsEver: number;
    jobsInPipeline: Array<{ value: number; postedAt: number; willComplete: boolean; completionTime: number }>;
    escrowQueue: Array<{ amount: number; releaseAt: number }>;
    paymentQueue: Array<{ amount: number; processAt: number }>;
    jobAccumulator: number; // For fractional job accumulation
  } | null>(null);

  // Live demo mode - ultra realistic revenue simulation
  useEffect(() => {
    if (!isRunning || isPaused) {
      // Reset when stopped
      if (!isRunning) {
        simulationState.current = null;
      }
      return;
    }
    
    const updateInterval = Math.max(100, 1000 / demoSpeed); // Fast enough for smooth updates
    const multiplier = scaleMultipliers[demoScale];
    
    // Initialize simulation state if starting fresh
    if (!simulationState.current) {
      // Start with some initial users and jobs to show immediate growth
      const initialContractors = 10;
      const initialHomeowners = 15;
      
      simulationState.current = {
        startTime: Date.now(),
        daysElapsed: 0,
        totalContractorsEver: initialContractors,
        totalHomeownersEver: initialHomeowners,
        totalOperatorsEver: 0,
        jobsInPipeline: [],
        escrowQueue: [],
        paymentQueue: [],
        jobAccumulator: 0,
      };
      
      // Pre-populate pipeline with some jobs in various stages
      // This ensures revenue starts showing immediately
      for (let i = 0; i < 5; i++) {
        const jobValue = getRealisticJobValue();
        const willComplete = Math.random() < JOB_COMPLETION_RATE;
        const daysAgo = Math.floor(Math.random() * 10); // Jobs started 0-10 days ago
        const completionTime = willComplete ? daysAgo + AVG_DAYS_TO_COMPLETE + getRandomGaussian(0, 3) : Infinity;
        simulationState.current.jobsInPipeline.push({
          value: jobValue,
          postedAt: -daysAgo, // Negative means started in the past
          willComplete: willComplete,
          completionTime: completionTime,
        });
      }
    }
    
    const state = simulationState.current;
    
    // Safety check
    if (!state) return;
    
    const interval = setInterval(() => {
      // Calculate days based on elapsed time (1 day = 10 seconds for demo)
      const elapsedSeconds = (Date.now() - state.startTime) / 1000;
      const newDaysElapsed = Math.floor(elapsedSeconds / 10);
      
      if (newDaysElapsed > state.daysElapsed) {
        state.daysElapsed = newDaysElapsed;
      }
      
      // Realistic growth curve - exponential growth that scales to 1M users
      // Growth rate starts high and gradually decreases as we approach market saturation
      const targetUsers = 1000000; // Target: 1M users
      const currentTotalUsers = state.totalContractorsEver + state.totalHomeownersEver;
      const growthProgress = Math.min(1, currentTotalUsers / targetUsers);
      
      // Growth rate decreases as we approach target (logistic curve)
      const growthDecay = 1 - (growthProgress * 0.7); // Slow down by 70% at target
      const baseGrowthRate = 500; // Higher base for faster initial growth
      const currentGrowthRate = baseGrowthRate * growthDecay * (1 + Math.random() * 0.2 - 0.1); // Add variance
      
      // Calculate new signups with realistic variance
      const intervalSeconds = updateInterval / 1000;
      const speedFactor = demoSpeed / 10;
      const daysInInterval = intervalSeconds / 86400; // Fraction of a day
      
      // New user signups (with churn applied) - ensure we get visible updates
      const baseNewContractors = currentGrowthRate * daysInInterval * speedFactor;
      const newContractors = Math.max(0, baseNewContractors * (1 + (Math.random() - 0.5) * 0.3));
      const newHomeowners = Math.max(0, (newContractors * 1.5 * (1 + (Math.random() - 0.5) * 0.2))); // 1.5x with variance
      
      // Ensure minimum growth for visibility (at least 0.1 contractors per update if running)
      const minContractors = state.daysElapsed > 0 ? 0.1 * speedFactor : 0;
      const actualNewContractors = Math.max(newContractors, minContractors);
      
      // Apply churn (users leaving)
      const contractorChurn = state.totalContractorsEver * (CONTRACTOR_CHURN_RATE / 30) * daysInInterval * speedFactor;
      const homeownerChurn = state.totalHomeownersEver * (HOMEOWNER_CHURN_RATE / 30) * daysInInterval * speedFactor;
      
      state.totalContractorsEver += actualNewContractors;
      state.totalHomeownersEver += newHomeowners;
      
      const currentContractors = Math.max(0, state.totalContractorsEver - contractorChurn);
      const currentHomeowners = Math.max(0, state.totalHomeownersEver - homeownerChurn);
      
      // Territory operators (realistic conversion with delay)
      const operatorConversionRate = CONTRACTOR_TO_OPERATOR_RATE * (1 - Math.exp(-state.daysElapsed / 90)); // Ramp up over 90 days
      const newOperators = Math.floor(actualNewContractors * operatorConversionRate);
      state.totalOperatorsEver += newOperators;
      
      // Territory churn
      const operatorChurn = state.totalOperatorsEver * (TERRITORY_CHURN_RATE / 30) * daysInInterval * speedFactor;
      const currentOperators = Math.max(0, state.totalOperatorsEver - operatorChurn);
      const currentPaidTerritories = Math.max(0, currentOperators - FIRST_300_FREE);
      
      // Seasonal and time-based multipliers
      const dayOfYear = state.daysElapsed % 365;
      const dayOfWeek = state.daysElapsed % 7;
      const seasonalMultiplier = getSeasonalMultiplier(dayOfYear);
      const dayOfWeekMultiplier = getDayOfWeekMultiplier(dayOfWeek);
      const timeOfDayMultiplier = getTimeOfDayMultiplier();
      const activityMultiplier = seasonalMultiplier * dayOfWeekMultiplier * timeOfDayMultiplier;
      
      // Realistic job posting - contractors complete 2 jobs per month on average
      // Calculate jobs posted per day based on contractors
      const avgJobsPerContractorPerMonth = JOBS_PER_CONTRACTOR_PER_MONTH * activityMultiplier;
      const jobsPerDayFromContractors = (currentContractors * avgJobsPerContractorPerMonth) / 30;
      
      // Scale by time interval and speed
      const daysPerUpdate = (intervalSeconds * speedFactor) / 86400; // Fraction of a day per update
      const newJobsPosted = jobsPerDayFromContractors * daysPerUpdate;
      
      // Store daysPerUpdate for use in territory revenue calculation
      const daysPerUpdateForTerritory = daysPerUpdate;
      
      // Add new jobs to pipeline - ensure visible job creation
      // Accumulate fractional jobs to ensure continuous creation
      let jobsToAdd = Math.floor(newJobsPosted);
      // Add fractional remainder to accumulator for next update
      if (!state.jobAccumulator) state.jobAccumulator = 0;
      state.jobAccumulator += newJobsPosted - jobsToAdd;
      if (state.jobAccumulator >= 1) {
        jobsToAdd += Math.floor(state.jobAccumulator);
        state.jobAccumulator -= Math.floor(state.jobAccumulator);
      }
      
      // Ensure at least some jobs if we have contractors
      if (jobsToAdd === 0 && currentContractors > 0 && state.daysElapsed > 0) {
        jobsToAdd = 1; // At least 1 job per update if we have contractors
      }
      for (let i = 0; i < jobsToAdd; i++) {
        const jobValue = getRealisticJobValue();
        const willComplete = Math.random() < JOB_COMPLETION_RATE;
        const completionTime = willComplete ? state.daysElapsed + AVG_DAYS_TO_COMPLETE + getRandomGaussian(0, 3) : Infinity;
        state.jobsInPipeline.push({
          value: jobValue,
          postedAt: state.daysElapsed,
          willComplete: willComplete,
          completionTime: completionTime,
        });
      }
      
      // Process jobs in pipeline - jobs complete after AVG_DAYS_TO_COMPLETE days
      const now = state.daysElapsed;
      let newJobsCompleted = 0;
      let newJobsActive = 0;
      let newJobsPending = 0;
      let completedJobValue = 0;
      let activeJobValue = 0;
      let pendingJobValue = 0;
      
      state.jobsInPipeline = state.jobsInPipeline.filter(job => {
        const daysSincePosted = now - job.postedAt;
        
        // Job completes when it reaches completion time
        // Use completionTime for accuracy, but also check minimum days
        if (job.willComplete && daysSincePosted >= job.completionTime && daysSincePosted >= AVG_DAYS_TO_COMPLETE - 1) {
          newJobsCompleted++;
          completedJobValue += job.value;
          return false; // Remove from pipeline
        } else if (daysSincePosted >= 1 && daysSincePosted < job.completionTime) {
          // Job is active (accepted and in progress)
          newJobsActive++;
          activeJobValue += job.value;
          return true;
        } else {
          // Job is still pending (not yet accepted)
          newJobsPending++;
          pendingJobValue += job.value;
          return true;
        }
      });
      
      // Calculate revenue from completed jobs THIS UPDATE
      // 15% use installments ($30 fee), 85% use full payment ($20 fee)
      const installmentJobs = Math.floor(newJobsCompleted * INSTALLMENT_JOB_RATE);
      const fullPaymentJobs = newJobsCompleted - installmentJobs;
      
      // Calculate platform fees from completed jobs - recognize revenue immediately
      const platformFeesFromFull = fullPaymentJobs * PLATFORM_FEE_PER_JOB;
      const platformFeesFromInstallments = installmentJobs * INSTALLMENT_FEE_TOTAL;
      const totalPlatformFeesThisUpdate = platformFeesFromFull + platformFeesFromInstallments;
      
      // Revenue is recognized immediately when jobs complete (accrual accounting)
      // Payment processing delay affects cash flow, not revenue recognition
      const recognizedRevenue = totalPlatformFeesThisUpdate;
      
      // Also track in payment queue for cash flow (optional, for future cash tracking)
      if (totalPlatformFeesThisUpdate > 0) {
        state.paymentQueue.push({
          amount: totalPlatformFeesThisUpdate,
          processAt: now + PAYMENT_PROCESSING_DELAY_DAYS,
        });
      }
      
      // Process payments from queue (for cash flow tracking)
      let processedRevenue = 0;
      state.paymentQueue = state.paymentQueue.filter(payment => {
        if (now >= payment.processAt) {
          processedRevenue += payment.amount;
          return false;
        }
        return true;
      });
      
      // Territory revenue - monthly subscription fee
      // Calculate daily revenue from territories, then scale by time interval
      const territoryDailyRevenue = (currentPaidTerritories * TERRITORY_MONTHLY_FEE) / 30; // Daily revenue
      const territoryRevenueThisUpdate = territoryDailyRevenue * daysPerUpdateForTerritory;
      
      // Escrow flow (realistic delays) - use actual active job values
      const escrowIncrease = activeJobValue * 0.90; // 90% of active jobs have escrow
      
      // Add to escrow release queue
      if (completedJobValue > 0) {
        state.escrowQueue.push({
          amount: completedJobValue * 0.92, // 92% goes to contractors/subs
          releaseAt: now + ESCROW_RELEASE_DELAY_DAYS,
        });
      }
      
      // Process escrow releases
      let escrowReleased = 0;
      state.escrowQueue = state.escrowQueue.filter(escrow => {
        if (now >= escrow.releaseAt) {
          escrowReleased += escrow.amount;
          return false;
        }
        return true;
      });
      
      setRevenueData(prev => {
        // Territory one-time fees (only when new territories are added)
        const newTerritoryOneTime = (currentPaidTerritories > prev.paidTerritories) 
          ? (currentPaidTerritories - prev.paidTerritories) * TERRITORY_ONE_TIME_FEE 
          : 0;
        
        // Territory churn (some cancel subscriptions)
        const territoryChurnAmount = prev.territorySubscriptions * (TERRITORY_CHURN_RATE / 30) * daysInInterval * speedFactor;
        
        // Calculate realistic averages
        const totalCompletedJobs = prev.completedJobs + Math.floor(newJobsCompleted);
        const avgJobValue = totalCompletedJobs > 0 
          ? (prev.totalJobs + (newJobsPosted * (completedJobValue / Math.max(1, newJobsCompleted)) * multiplier)) / totalCompletedJobs
          : AVG_JOB_VALUE;
        
        const avgDaysToComplete = AVG_DAYS_TO_COMPLETE; // Can be calculated from pipeline if needed
        
        // Calculate active users (realistic engagement)
        const dailyActiveRate = 0.35; // 35% of users active daily
        const weeklyActiveRate = 0.65; // 65% of users active weekly
        const monthlyActiveRate = 0.85; // 85% of users active monthly
        
        // Calculate accurate revenue streams - recognize revenue immediately
        // Use recognizedRevenue (immediate) instead of processedRevenue (delayed)
        const platformFeesAccumulated = prev.platformFees + (recognizedRevenue * multiplier);
        const installmentFeesAccumulated = prev.installmentFees + (platformFeesFromInstallments * multiplier);
        const territorySubscriptionsAccumulated = Math.max(0, prev.territorySubscriptions + (territoryRevenueThisUpdate * multiplier) - (territoryChurnAmount * multiplier));
        
        const newData = {
          // Revenue streams - accumulate accurately
          platformFees: platformFeesAccumulated,
          installmentFees: installmentFeesAccumulated,
          territorySubscriptions: territorySubscriptionsAccumulated,
          territoryOneTime: prev.territoryOneTime + (newTerritoryOneTime * multiplier),
          
          // Escrow and payouts
          escrow: Math.max(0, prev.escrow + (escrowIncrease * multiplier) - (escrowReleased * multiplier)),
          estimatedEscrow: prev.estimatedEscrow + (pendingJobValue * 0.90 * multiplier), // 90% of pending jobs use escrow
          totalJobs: prev.totalJobs + Math.floor(newJobsPosted * multiplier),
          owedToContractors: prev.owedToContractors + (escrowReleased * 0.88 * multiplier), // 88% to contractors
          owedToSubcontractors: prev.owedToSubcontractors + (escrowReleased * 0.12 * multiplier), // 12% to subs
          
          // Job metrics
          completedJobs: totalCompletedJobs,
          activeJobs: Math.max(0, Math.floor(prev.activeJobs + newJobsActive - newJobsCompleted)),
          pendingJobs: Math.max(0, Math.floor(prev.pendingJobs + newJobsPosted - newJobsActive)),
          
          // User metrics
          totalUsers: Math.floor((currentContractors + currentHomeowners) * multiplier),
          contractors: Math.floor(currentContractors * multiplier),
          homeowners: Math.floor(currentHomeowners * multiplier),
          territoryOperators: Math.floor(currentOperators * multiplier),
          paidTerritories: Math.floor(currentPaidTerritories * multiplier),
          
          // Business metrics
          avgJobValue: avgJobValue,
          avgDaysToComplete: avgDaysToComplete,
          jobCompletionRate: totalCompletedJobs > 0 ? (totalCompletedJobs / Math.max(1, totalCompletedJobs + prev.pendingJobs + prev.activeJobs)) * 100 : JOB_COMPLETION_RATE * 100,
          contractorChurnRate: CONTRACTOR_CHURN_RATE * 100,
          homeownerChurnRate: HOMEOWNER_CHURN_RATE * 100,
          territoryChurnRate: TERRITORY_CHURN_RATE * 100,
          seasonalMultiplier: seasonalMultiplier,
          dailyActiveUsers: Math.floor((currentContractors + currentHomeowners) * dailyActiveRate * multiplier),
          weeklyActiveUsers: Math.floor((currentContractors + currentHomeowners) * weeklyActiveRate * multiplier),
          monthlyActiveUsers: Math.floor((currentContractors + currentHomeowners) * monthlyActiveRate * multiplier),
        };
        
        // Track revenue history for charts
        const totalRevenue = newData.platformFees + newData.installmentFees + newData.territorySubscriptions + newData.territoryOneTime;
        setRevenueHistory(prev => {
          const updated = [...prev, { time: Date.now(), value: totalRevenue }];
          // Keep last 100 data points
          return updated.slice(-100);
        });
        
        return newData;
      });
    }, updateInterval);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, demoSpeed, demoScale, scaleMultipliers, isPaused]);

  const loadRevenueData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      setJobs(allJobs);

      const allUsers = await dataStore.getUsers();
      const contractorUsers = allUsers.filter(u => u.role === 'contractor');
      const subcontractorUsers = allUsers.filter(u => u.role === 'subcontractor');
      const homeownerUsers = allUsers.filter(u => u.role === 'homeowner');
      setContractors(contractorUsers);
      setSubcontractors(subcontractorUsers);
      setHomeowners(homeownerUsers);

      const claims = await getFirst300ClaimedZips();
      const totalClaimed = demoScale === 'actual' ? claims.length : 0;
      setClaimedTerritories(totalClaimed);

      // Start all metrics at 0 for demo
      const zeroData = {
        platformFees: 0,
        installmentFees: 0,
        territorySubscriptions: 0,
        territoryOneTime: 0,
        escrow: 0,
        estimatedEscrow: 0,
        totalJobs: 0,
        owedToContractors: 0,
        owedToSubcontractors: 0,
        completedJobs: 0,
        activeJobs: 0,
        pendingJobs: 0,
        totalUsers: 0,
        contractors: 0,
        homeowners: 0,
        territoryOperators: 0,
        paidTerritories: 0,
        avgJobValue: AVG_JOB_VALUE,
        avgDaysToComplete: AVG_DAYS_TO_COMPLETE,
        jobCompletionRate: JOB_COMPLETION_RATE * 100,
        contractorChurnRate: CONTRACTOR_CHURN_RATE * 100,
        homeownerChurnRate: HOMEOWNER_CHURN_RATE * 100,
        territoryChurnRate: TERRITORY_CHURN_RATE * 100,
        seasonalMultiplier: 1.0,
        dailyActiveUsers: 0,
        weeklyActiveUsers: 0,
        monthlyActiveUsers: 0,
      };
      
      setRevenueData(zeroData);
      if (!baseData && demoMode) {
        setBaseData(zeroData);
      }
    } catch (error) {
      console.error('Failed to load revenue data:', error);
      const zeroData = {
        platformFees: 0,
        installmentFees: 0,
        territorySubscriptions: 0,
        territoryOneTime: 0,
        escrow: 0,
        estimatedEscrow: 0,
        totalJobs: 0,
        owedToContractors: 0,
        owedToSubcontractors: 0,
        completedJobs: 0,
        activeJobs: 0,
        pendingJobs: 0,
        totalUsers: 0,
        contractors: 0,
        homeowners: 0,
        territoryOperators: 0,
        paidTerritories: 0,
        avgJobValue: AVG_JOB_VALUE,
        avgDaysToComplete: AVG_DAYS_TO_COMPLETE,
        jobCompletionRate: JOB_COMPLETION_RATE * 100,
        contractorChurnRate: CONTRACTOR_CHURN_RATE * 100,
        homeownerChurnRate: HOMEOWNER_CHURN_RATE * 100,
        territoryChurnRate: TERRITORY_CHURN_RATE * 100,
        seasonalMultiplier: 1.0,
        dailyActiveUsers: 0,
        weeklyActiveUsers: 0,
        monthlyActiveUsers: 0,
      };
      setRevenueData(zeroData);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(2)}M`;
    }
    if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(1)}K`;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate revenue streams
  const revenueStreams: RevenueStream[] = useMemo(() => {
    const totalPlatformRevenue = revenueData.platformFees + revenueData.installmentFees;
    const monthlyTerritory = revenueData.territorySubscriptions;
    const annualTerritory = monthlyTerritory * 12;
    
    return [
      {
        name: 'Platform Fees',
        value: totalPlatformRevenue,
        monthly: totalPlatformRevenue,
        annual: totalPlatformRevenue * 12,
        color: 'bg-blue-500',
        icon: CurrencyDollar,
        description: '$20 per completed job (or $30 for installments)',
        growth: 15.2,
      },
      {
        name: 'Territory Subscriptions',
        value: monthlyTerritory,
        monthly: monthlyTerritory,
        annual: annualTerritory,
        color: 'bg-purple-500',
        icon: Globe,
        description: '$7.99/month recurring revenue (after first 300 free)',
        growth: 8.5,
      },
      {
        name: 'Territory One-Time',
        value: revenueData.territoryOneTime,
        monthly: revenueData.territoryOneTime,
        annual: revenueData.territoryOneTime,
        color: 'bg-indigo-500',
        icon: Trophy,
        description: '$79 one-time fee per territory',
        growth: 12.3,
      },
    ];
  }, [revenueData]);

  const totalRevenue = useMemo(() => {
    return revenueStreams.reduce((sum, stream) => sum + stream.value, 0);
  }, [revenueStreams]);

  const monthlyRecurringRevenue = useMemo(() => {
    return revenueData.platformFees + revenueData.installmentFees + revenueData.territorySubscriptions;
  }, [revenueData]);

  const annualRecurringRevenue = useMemo(() => {
    return monthlyRecurringRevenue * 12 + revenueData.territoryOneTime;
  }, [monthlyRecurringRevenue, revenueData.territoryOneTime]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading revenue data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-background via-background to-muted/20 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 rounded-xl bg-primary/10">
              <TrendUp className="w-8 h-8 text-primary" weight="duotone" />
            </div>
            <div>
              <h2 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                Real-Time Revenue Simulator
              </h2>
              <p className="text-muted-foreground text-lg">
                Live platform revenue tracking & investor dashboard
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {!isRunning ? (
            <Button
              variant="default"
              onClick={() => {
                // Reset simulation state first
                simulationState.current = null;
                // Reset data when starting
                const zeroData = {
                  platformFees: 0,
                  installmentFees: 0,
                  territorySubscriptions: 0,
                  territoryOneTime: 0,
                  escrow: 0,
                  estimatedEscrow: 0,
                  totalJobs: 0,
                  owedToContractors: 0,
                  owedToSubcontractors: 0,
                  completedJobs: 0,
                  activeJobs: 0,
                  pendingJobs: 0,
                  totalUsers: 0,
                  contractors: 0,
                  homeowners: 0,
                  territoryOperators: 0,
                  paidTerritories: 0,
                  avgJobValue: AVG_JOB_VALUE,
                  avgDaysToComplete: AVG_DAYS_TO_COMPLETE,
                  jobCompletionRate: JOB_COMPLETION_RATE * 100,
                  contractorChurnRate: CONTRACTOR_CHURN_RATE * 100,
                  homeownerChurnRate: HOMEOWNER_CHURN_RATE * 100,
                  territoryChurnRate: TERRITORY_CHURN_RATE * 100,
                  seasonalMultiplier: 1.0,
                  dailyActiveUsers: 0,
                  weeklyActiveUsers: 0,
                  monthlyActiveUsers: 0,
                };
                setRevenueData(zeroData);
                setBaseData(zeroData);
                setRevenueHistory([]);
                setDemoMode(true);
                setIsPaused(false);
                // Start simulation immediately
                setIsRunning(true);
              }}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
              size="lg"
            >
              <Play className="w-5 h-5" />
              Start Simulation
            </Button>
          ) : (
            <>
              <Button
                variant="default"
                onClick={() => {
                  setIsRunning(false);
                  setIsPaused(false);
                  setDemoMode(false);
                }}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700"
                size="lg"
              >
                <XCircle className="w-5 h-5" />
                Stop
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsPaused(!isPaused)}
                size="lg"
              >
                {isPaused ? (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Resume
                  </>
                ) : (
                  <>
                    <Pause className="w-4 h-4 mr-2" />
                    Pause
                  </>
                )}
              </Button>
              <Select value={demoSpeed.toString()} onValueChange={(v) => setDemoSpeed(parseInt(v))}>
                <SelectTrigger className="w-[160px] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1x Speed (Real-time)</SelectItem>
                  <SelectItem value="2">2x Speed</SelectItem>
                  <SelectItem value="5">5x Speed</SelectItem>
                  <SelectItem value="10">10x Speed</SelectItem>
                  <SelectItem value="25">25x Speed</SelectItem>
                  <SelectItem value="50">50x Speed</SelectItem>
                  <SelectItem value="100">100x Speed</SelectItem>
                  <SelectItem value="250">250x Speed</SelectItem>
                  <SelectItem value="500">500x Speed</SelectItem>
                </SelectContent>
              </Select>
              {!isPaused && (
                <Badge className="bg-green-500 text-white animate-pulse h-11 px-4 flex items-center gap-2">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  {demoSpeed === 1 ? 'Real-time' : `${demoSpeed}x speed`} • Updates every {Math.max(500, Math.round(2000 / demoSpeed))}ms
                </Badge>
              )}
            </>
          )}
          <Select value={demoScale} onValueChange={(v) => {
            const scale = v as DemoScale;
            setDemoScale(scale);
            localStorage.setItem('admin-demo-scale', scale);
          }}>
            <SelectTrigger className="w-[180px] h-11">
              <SelectValue placeholder="Select scale" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="actual">Actual Data</SelectItem>
              <SelectItem value="100">100 Users</SelectItem>
              <SelectItem value="1k">1,000 Users</SelectItem>
              <SelectItem value="10k">10,000 Users</SelectItem>
              <SelectItem value="50k">50,000 Users</SelectItem>
              <SelectItem value="100k">100,000 Users</SelectItem>
              <SelectItem value="250k">250,000 Users</SelectItem>
              <SelectItem value="500k">500,000 Users</SelectItem>
              <SelectItem value="1m">1,000,000 Users</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Status Banner */}
      <AnimatePresence>
        {isRunning && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="bg-gradient-to-r from-green-500/20 via-emerald-500/20 to-teal-500/20 border-2 border-green-500/40 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-green-500/20">
                    <Lightning className="w-6 h-6 text-green-600" weight="fill" />
                  </div>
                  <div className="flex-1">
                    <p className="text-base font-bold text-green-700 dark:text-green-400 mb-1">
                      LIVE SIMULATION ACTIVE
                    </p>
                    <p className="text-sm text-green-600 dark:text-green-500">
                      Revenue metrics growing continuously at {demoSpeed}x speed. Watch numbers increase in real-time! 
                      {isPaused && <span className="ml-2 font-semibold">(PAUSED)</span>}
                    </p>
                  </div>
                  {!isPaused && (
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-sm font-semibold text-green-700 dark:text-green-400">LIVE</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
        {demoScale !== 'actual' && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 border-2 border-blue-500/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <TestTube className="w-5 h-5 text-blue-600" weight="duotone" />
                  <div>
                    <p className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                      Demo Scale: Projected metrics for {
                        demoScale === '100' ? '100' :
                        demoScale === '1k' ? '1,000' :
                        demoScale === '10k' ? '10,000' :
                        demoScale === '50k' ? '50,000' :
                        demoScale === '100k' ? '100,000' :
                        demoScale === '250k' ? '250,000' :
                        demoScale === '500k' ? '500,000' :
                        '1,000,000'
                      } users
                    </p>
                    {scaledUsers > 0 && (
                      <p className="text-xs text-blue-600 dark:text-blue-500 mt-1">
                        ~{scaledUsers.toLocaleString()} contractors/subcontractors • {revenueData.homeowners.toLocaleString()} homeowners
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Key Revenue Metrics - Hero Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 shadow-xl hover:shadow-2xl transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-primary/20">
                  <CurrencyDollar className="w-6 h-6 text-primary" weight="duotone" />
                </div>
                <Badge className="bg-green-500 text-white">
                  <ArrowUp className="w-3 h-3 mr-1" />
                  +{revenueStreams[0]?.growth || 0}%
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1 font-medium">Total Revenue</p>
              <p className="text-4xl font-bold mb-2">{formatCurrency(totalRevenue)}</p>
              <p className="text-xs text-muted-foreground">All revenue streams combined</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-blue-500/10 shadow-xl hover:shadow-2xl transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-blue-500/20">
                  <ChartLine className="w-6 h-6 text-blue-600" weight="duotone" />
                </div>
                <Badge className="bg-blue-500 text-white">MRR</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1 font-medium">Monthly Recurring</p>
              <p className="text-4xl font-bold mb-2">{formatCurrency(monthlyRecurringRevenue)}</p>
              <p className="text-xs text-muted-foreground">Projected: {formatCurrency(monthlyRecurringRevenue * 12)}/yr</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <Card className="border-2 border-purple-500/30 bg-gradient-to-br from-purple-500/5 to-purple-500/10 shadow-xl hover:shadow-2xl transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-purple-500/20">
                  <Rocket className="w-6 h-6 text-purple-600" weight="duotone" />
                </div>
                <Badge className="bg-purple-500 text-white">ARR</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1 font-medium">Annual Recurring</p>
              <p className="text-4xl font-bold mb-2">{formatCurrency(annualRecurringRevenue)}</p>
              <p className="text-xs text-muted-foreground">Including one-time fees</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <Card className="border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-emerald-500/10 shadow-xl hover:shadow-2xl transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-emerald-500/20">
                  <Wallet className="w-6 h-6 text-emerald-600" weight="duotone" />
                </div>
                <Badge className="bg-emerald-500 text-white">Escrow</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1 font-medium">Current Escrow</p>
              <p className="text-4xl font-bold mb-2">{formatCurrency(revenueData.escrow)}</p>
              <p className="text-xs text-muted-foreground">Funds held in escrow</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Revenue Streams Breakdown */}
      <Card className="border-2 shadow-xl">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center gap-3">
                <ChartBar className="w-6 h-6 text-primary" weight="duotone" />
                Revenue Streams
              </CardTitle>
              <CardDescription className="text-base mt-2">
                Detailed breakdown of all revenue sources
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            {revenueStreams.map((stream, index) => {
              const Icon = stream.icon;
              const percentage = totalRevenue > 0 ? (stream.value / totalRevenue) * 100 : 0;
              return (
                <motion.div
                  key={stream.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <Card className="border-2 hover:shadow-lg transition-all h-full">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className={`p-3 rounded-xl ${stream.color}/20`}>
                          <Icon className={`w-6 h-6 ${stream.color.replace('bg-', 'text-')}`} weight="duotone" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg">{stream.name}</h3>
                          <p className="text-xs text-muted-foreground">{stream.description}</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-muted-foreground">Total Value</span>
                            <span className="text-2xl font-bold">{formatCurrency(stream.value)}</span>
                          </div>
                          <Progress value={percentage} className="h-2" />
                          <p className="text-xs text-muted-foreground mt-1">{percentage.toFixed(1)}% of total revenue</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Monthly</p>
                            <p className="text-lg font-semibold">{formatCurrency(stream.monthly)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Annual</p>
                            <p className="text-lg font-semibold">{formatCurrency(stream.annual)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 pt-2 border-t">
                          <TrendUp className="w-4 h-4 text-green-600" />
                          <span className="text-sm font-medium text-green-600">+{stream.growth}% growth</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Platform Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Job Metrics */}
        <Card className="border-2 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl">
              <Briefcase className="w-6 h-6 text-primary" weight="duotone" />
              Job Metrics
            </CardTitle>
            <CardDescription>Platform activity and job flow</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-sm text-muted-foreground mb-1">Total Job Value</p>
                <p className="text-2xl font-bold">{formatCurrency(revenueData.totalJobs)}</p>
              </div>
              <div className="p-4 rounded-lg bg-green-500/5 border border-green-500/20">
                <p className="text-sm text-muted-foreground mb-1">Completed Jobs</p>
                <p className="text-2xl font-bold text-green-600">{revenueData.completedJobs.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">
                <p className="text-sm text-muted-foreground mb-1">Active Jobs</p>
                <p className="text-2xl font-bold text-blue-600">{revenueData.activeJobs.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
                <p className="text-sm text-muted-foreground mb-1">Pending Jobs</p>
                <p className="text-2xl font-bold text-yellow-600">{revenueData.pendingJobs.toLocaleString()}</p>
              </div>
            </div>
            <div className="pt-4 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Average Job Value</span>
                <span className="text-lg font-semibold">{formatCurrency(AVG_JOB_VALUE)}</span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm text-muted-foreground">Platform Fee per Job</span>
                <span className="text-lg font-semibold">${PLATFORM_FEE_PER_JOB}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User & Territory Metrics */}
        <Card className="border-2 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl">
              <Users className="w-6 h-6 text-primary" weight="duotone" />
              User & Territory Metrics
            </CardTitle>
            <CardDescription>Platform growth and territory revenue</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-sm text-muted-foreground mb-1">Total Users</p>
                <p className="text-2xl font-bold">{revenueData.totalUsers.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">
                <p className="text-sm text-muted-foreground mb-1">Contractors</p>
                <p className="text-2xl font-bold text-blue-600">{revenueData.contractors.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-purple-500/5 border border-purple-500/20">
                <p className="text-sm text-muted-foreground mb-1">Territory Operators</p>
                <p className="text-2xl font-bold text-purple-600">{revenueData.territoryOperators.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-indigo-500/5 border border-indigo-500/20">
                <p className="text-sm text-muted-foreground mb-1">Paid Territories</p>
                <p className="text-2xl font-bold text-indigo-600">{revenueData.paidTerritories.toLocaleString()}</p>
              </div>
            </div>
            <div className="pt-4 border-t space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">First 300 (Free Forever)</span>
                <span className="text-lg font-semibold text-green-600">{Math.min(revenueData.territoryOperators, FIRST_300_FREE).toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Monthly Subscription Revenue</span>
                <span className="text-lg font-semibold">{formatCurrency(revenueData.territorySubscriptions)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">One-Time Territory Fees</span>
                <span className="text-lg font-semibold">{formatCurrency(revenueData.territoryOneTime)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Realistic Business Metrics */}
      <Card className="border-2 shadow-lg bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-xl">
            <Target className="w-6 h-6 text-primary" weight="duotone" />
            Realistic Business Metrics
          </CardTitle>
          <CardDescription>Key performance indicators and operational metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg border-2 bg-white dark:bg-slate-800">
              <p className="text-xs text-muted-foreground mb-1">Average Job Value</p>
              <p className="text-2xl font-bold">{formatCurrency(revenueData.avgJobValue)}</p>
              <p className="text-xs text-muted-foreground mt-1">±{formatCurrency(JOB_VALUE_STD_DEV)} variance</p>
            </div>
            <div className="p-4 rounded-lg border-2 bg-white dark:bg-slate-800">
              <p className="text-xs text-muted-foreground mb-1">Avg Days to Complete</p>
              <p className="text-2xl font-bold">{revenueData.avgDaysToComplete.toFixed(1)} days</p>
              <p className="text-xs text-muted-foreground mt-1">±3 days standard deviation</p>
            </div>
            <div className="p-4 rounded-lg border-2 bg-white dark:bg-slate-800">
              <p className="text-xs text-muted-foreground mb-1">Job Completion Rate</p>
              <p className="text-2xl font-bold">{revenueData.jobCompletionRate.toFixed(1)}%</p>
              <p className="text-xs text-muted-foreground mt-1">{(JOB_POST_TO_ACCEPTANCE_RATE * 100).toFixed(0)}% acceptance • {(JOB_ACCEPTANCE_TO_COMPLETION_RATE * 100).toFixed(0)}% completion</p>
            </div>
            <div className="p-4 rounded-lg border-2 bg-white dark:bg-slate-800">
              <p className="text-xs text-muted-foreground mb-1">Seasonal Activity</p>
              <p className="text-2xl font-bold">{(revenueData.seasonalMultiplier * 100).toFixed(0)}%</p>
              <p className="text-xs text-muted-foreground mt-1">Current seasonal multiplier</p>
            </div>
            <div className="p-4 rounded-lg border-2 bg-white dark:bg-slate-800">
              <p className="text-xs text-muted-foreground mb-1">Contractor Churn</p>
              <p className="text-2xl font-bold text-orange-600">{revenueData.contractorChurnRate.toFixed(2)}%</p>
              <p className="text-xs text-muted-foreground mt-1">Monthly churn rate</p>
            </div>
            <div className="p-4 rounded-lg border-2 bg-white dark:bg-slate-800">
              <p className="text-xs text-muted-foreground mb-1">Homeowner Churn</p>
              <p className="text-2xl font-bold text-orange-600">{revenueData.homeownerChurnRate.toFixed(2)}%</p>
              <p className="text-xs text-muted-foreground mt-1">Monthly churn rate</p>
            </div>
            <div className="p-4 rounded-lg border-2 bg-white dark:bg-slate-800">
              <p className="text-xs text-muted-foreground mb-1">Territory Churn</p>
              <p className="text-2xl font-bold text-green-600">{revenueData.territoryChurnRate.toFixed(2)}%</p>
              <p className="text-xs text-muted-foreground mt-1">Very low monthly churn</p>
            </div>
            <div className="p-4 rounded-lg border-2 bg-white dark:bg-slate-800">
              <p className="text-xs text-muted-foreground mb-1">Daily Active Users</p>
              <p className="text-2xl font-bold">{revenueData.dailyActiveUsers.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">{((revenueData.dailyActiveUsers / Math.max(1, revenueData.totalUsers)) * 100).toFixed(0)}% of total users</p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t grid md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm font-semibold mb-2">User Engagement</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Daily Active</span>
                  <span className="text-sm font-medium">{revenueData.dailyActiveUsers.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Weekly Active</span>
                  <span className="text-sm font-medium">{revenueData.weeklyActiveUsers.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Monthly Active</span>
                  <span className="text-sm font-medium">{revenueData.monthlyActiveUsers.toLocaleString()}</span>
                </div>
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold mb-2">Payment Processing</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Processing Delay</span>
                  <span className="text-sm font-medium">{PAYMENT_PROCESSING_DELAY_DAYS} days</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Escrow Release</span>
                  <span className="text-sm font-medium">{ESCROW_RELEASE_DELAY_DAYS} days</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Total Cycle Time</span>
                  <span className="text-sm font-medium">{PAYMENT_PROCESSING_DELAY_DAYS + ESCROW_RELEASE_DELAY_DAYS} days</span>
                </div>
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold mb-2">Market Conditions</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Seasonal Factor</span>
                  <span className="text-sm font-medium">{(revenueData.seasonalMultiplier * 100).toFixed(0)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Growth Decay</span>
                  <span className="text-sm font-medium">1% per day</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Activity Variance</span>
                  <span className="text-sm font-medium">±{CONTRACTOR_ACTIVITY_VARIANCE * 100}%</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Financial Summary */}
      <Card className="border-2 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-xl">
            <Bank className="w-6 h-6 text-primary" weight="duotone" />
            Financial Summary
          </CardTitle>
          <CardDescription>Complete financial overview for investors</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="projections">Projections</TabsTrigger>
              <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6 mt-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border-2 border-primary/20">
                  <p className="text-sm text-muted-foreground mb-2">Total Platform Revenue</p>
                  <p className="text-4xl font-bold mb-2">{formatCurrency(totalRevenue)}</p>
                  <div className="flex items-center gap-2">
                    <TrendUp className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-600 font-medium">+{revenueStreams[0]?.growth || 0}% MoM</span>
                  </div>
                </div>
                <div className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-2 border-blue-500/20">
                  <p className="text-sm text-muted-foreground mb-2">Monthly Recurring Revenue</p>
                  <p className="text-4xl font-bold mb-2">{formatCurrency(monthlyRecurringRevenue)}</p>
                  <div className="flex items-center gap-2">
                    <Rocket className="w-4 h-4 text-blue-600" />
                    <span className="text-sm text-blue-600 font-medium">Projected ARR: {formatCurrency(monthlyRecurringRevenue * 12)}</span>
                  </div>
                </div>
                <div className="p-6 rounded-xl bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-2 border-purple-500/20">
                  <p className="text-sm text-muted-foreground mb-2">Annual Recurring Revenue</p>
                  <p className="text-4xl font-bold mb-2">{formatCurrency(annualRecurringRevenue)}</p>
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-purple-600" />
                    <span className="text-sm text-purple-600 font-medium">Including one-time fees</span>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="p-6 rounded-xl border-2">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-primary" />
                    Escrow Management
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Current Escrow</span>
                      <span className="text-xl font-bold">{formatCurrency(revenueData.escrow)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Estimated Escrow</span>
                      <span className="text-xl font-bold">{formatCurrency(revenueData.estimatedEscrow)}</span>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t">
                      <span className="text-sm font-semibold">Total Escrow Value</span>
                      <span className="text-2xl font-bold text-primary">
                        {formatCurrency(revenueData.escrow + revenueData.estimatedEscrow)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-xl border-2">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <CurrencyDollar className="w-5 h-5 text-primary" />
                    Payouts & Liabilities
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Owed to Contractors</span>
                      <span className="text-xl font-bold">{formatCurrency(revenueData.owedToContractors)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Owed to Subcontractors</span>
                      <span className="text-xl font-bold">{formatCurrency(revenueData.owedToSubcontractors)}</span>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t">
                      <span className="text-sm font-semibold">Total Payables</span>
                      <span className="text-2xl font-bold text-orange-600">
                        {formatCurrency(revenueData.owedToContractors + revenueData.owedToSubcontractors)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="projections" className="space-y-6 mt-6">
              <div className="grid md:grid-cols-4 gap-4">
                {[1, 3, 6, 12].map((months) => {
                  const projectedRevenue = monthlyRecurringRevenue * months;
                  return (
                    <Card key={months} className="border-2">
                      <CardContent className="p-6 text-center">
                        <p className="text-sm text-muted-foreground mb-2">{months} Month{months !== 1 ? 's' : ''} Projection</p>
                        <p className="text-3xl font-bold mb-2">{formatCurrency(projectedRevenue)}</p>
                        <p className="text-xs text-muted-foreground">Based on current MRR</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <Card className="border-2">
                <CardHeader>
                  <CardTitle>5-Year Revenue Projection</CardTitle>
                  <CardDescription>Conservative growth estimates based on current metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((year) => {
                      const growthRate = 1 + (0.15 * year); // 15% annual growth
                      const projectedMRR = monthlyRecurringRevenue * growthRate;
                      const projectedARR = projectedMRR * 12;
                      return (
                        <div key={year} className="flex items-center justify-between p-4 rounded-lg border-2 hover:border-primary/50 transition-colors">
                          <div>
                            <p className="font-bold text-lg">Year {year}</p>
                            <p className="text-sm text-muted-foreground">
                              {Math.floor(revenueData.contractors * growthRate).toLocaleString()} contractors • {Math.floor(revenueData.completedJobs * growthRate).toLocaleString()} jobs
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold">{formatCurrency(projectedARR)}</p>
                            <p className="text-xs text-muted-foreground">ARR</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="breakdown" className="space-y-6 mt-6">
              <div className="space-y-4">
                <h3 className="text-xl font-bold">Revenue Stream Details</h3>
                {revenueStreams.map((stream, index) => {
                  const Icon = stream.icon;
                  const percentage = totalRevenue > 0 ? (stream.value / totalRevenue) * 100 : 0;
                  return (
                    <Card key={stream.name} className="border-2">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${stream.color}/20`}>
                              <Icon className={`w-6 h-6 ${stream.color.replace('bg-', 'text-')}`} weight="duotone" />
                            </div>
                            <div>
                              <h4 className="font-bold text-lg">{stream.name}</h4>
                              <p className="text-sm text-muted-foreground">{stream.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-3xl font-bold">{formatCurrency(stream.value)}</p>
                            <p className="text-sm text-muted-foreground">{percentage.toFixed(1)}% of total</p>
                          </div>
                        </div>
                        <div className="grid md:grid-cols-3 gap-4 pt-4 border-t">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Current Value</p>
                            <p className="text-xl font-semibold">{formatCurrency(stream.value)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Monthly Run Rate</p>
                            <p className="text-xl font-semibold">{formatCurrency(stream.monthly)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Annual Projection</p>
                            <p className="text-xl font-semibold">{formatCurrency(stream.annual)}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
