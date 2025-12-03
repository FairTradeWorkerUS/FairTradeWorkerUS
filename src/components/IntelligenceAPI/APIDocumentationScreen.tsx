import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Code, 
  Lightning, 
  Lock, 
  CheckCircle, 
  Info, 
  MagnifyingGlass,
  CaretDown,
  CaretUp,
  Copy
} from '@phosphor-icons/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

interface APIEndpoint {
  id: string;
  name: string;
  endpoint: string;
  method: 'GET' | 'POST';
  description: string;
  category: 'core' | 'premium' | 'nuclear' | 'batch-2';
  tier: 'free' | 'professional' | 'enterprise';
  price: string;
  unlockDate?: string;
  exampleRequest?: any;
  exampleResponse?: any;
  useCases: string[];
}

const ALL_APIS: APIEndpoint[] = [
  // Core APIs (Available Now)
  {
    id: 'job-scope',
    name: 'Job Scope',
    endpoint: '/api/intelligence/job-scope',
    method: 'POST',
    description: 'AI-powered job analysis that generates detailed scope of work, cost estimates, materials list, and timeline from job descriptions, images, or videos.',
    category: 'core',
    tier: 'free',
    price: '$0.50/call',
    useCases: [
      'Generate accurate job estimates from homeowner descriptions',
      'Analyze video job posts for scope and pricing',
      'Create detailed work breakdowns for contractors'
    ],
    exampleRequest: {
      description: 'Kitchen cabinet replacement',
      location: { zipCode: '78701', state: 'TX' },
      videoUrl: 'https://example.com/video.mp4'
    }
  },
  {
    id: 'instant-quote',
    name: 'Instant Quote',
    endpoint: '/api/intelligence/instant-quote',
    method: 'POST',
    description: 'Generate instant price quotes for home service jobs with market-adjusted pricing and win probability analysis.',
    category: 'core',
    tier: 'free',
    price: '$0.25/call',
    useCases: [
      'Provide instant quotes to homeowners',
      'Price jobs competitively in real-time',
      'Estimate project costs before site visits'
    ]
  },
  {
    id: 'contractor-match',
    name: 'Contractor Match',
    endpoint: '/api/intelligence/contractor-match',
    method: 'POST',
    description: 'AI-powered contractor matching that finds the best contractors for specific jobs based on skills, location, availability, and past performance.',
    category: 'core',
    tier: 'free',
    price: '$0.15/call',
    useCases: [
      'Match homeowners with qualified contractors',
      'Find contractors for specific job types',
      'Optimize contractor-job assignments'
    ]
  },
  {
    id: 'demand-heatmap',
    name: 'Demand Heatmap',
    endpoint: '/api/intelligence/demand-heatmap',
    method: 'POST',
    description: 'Visualize demand patterns across geographic regions to identify high-opportunity areas and optimize service deployment.',
    category: 'core',
    tier: 'free',
    price: '$0.10/call',
    useCases: [
      'Identify high-demand geographic areas',
      'Plan service territory expansion',
      'Optimize marketing spend by location'
    ]
  },
  
  // Premium APIs (Unlock June 1, 2026)
  {
    id: 'pricing-oracle',
    name: 'Pricing Oracle',
    endpoint: '/api/intelligence/pricing-oracle',
    method: 'POST',
    description: 'Advanced pricing intelligence that determines optimal pricing strategies to maximize win probability while maintaining profitability.',
    category: 'premium',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Optimize bid pricing for maximum win rate',
      'Analyze market pricing trends',
      'Determine competitive pricing strategies'
    ]
  },
  {
    id: 'storm-alert',
    name: 'Storm Alert',
    endpoint: '/api/intelligence/storm-alert',
    method: 'POST',
    description: 'Predictive weather event intelligence that forecasts storms, hail, and severe weather to anticipate demand surges and optimize resource deployment.',
    category: 'premium',
    tier: 'professional',
    price: '$0.40/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Prepare for weather-related demand surges',
      'Deploy crews ahead of storm events',
      'Stock materials before weather events'
    ]
  },
  {
    id: 'material-price',
    name: 'Material Price',
    endpoint: '/api/intelligence/material-price',
    method: 'POST',
    description: 'Real-time material pricing intelligence with historical trends and future price forecasts to optimize purchasing decisions.',
    category: 'premium',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Track material price trends',
      'Optimize material purchasing timing',
      'Forecast project material costs'
    ]
  },
  {
    id: 'win-probability',
    name: 'Win Probability',
    endpoint: '/api/intelligence/win-probability',
    method: 'POST',
    description: 'Calculate the probability of winning a bid based on price, contractor profile, competition, and market factors.',
    category: 'premium',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Assess bid win likelihood',
      'Optimize bid strategies',
      'Prioritize high-probability opportunities'
    ]
  },
  {
    id: 'scope-creep-risk',
    name: 'Scope Creep Risk',
    endpoint: '/api/intelligence/scope-creep-risk',
    method: 'POST',
    description: 'Predict and mitigate scope creep by analyzing job characteristics, contractor experience, and homeowner history to identify high-risk projects.',
    category: 'premium',
    tier: 'professional',
    price: '$0.35/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Identify projects at risk of scope creep',
      'Develop mitigation strategies',
      'Price change orders accurately'
    ]
  },
  {
    id: 'damage-detection',
    name: 'Damage Detection',
    endpoint: '/api/intelligence/damage-detection',
    method: 'POST',
    description: 'AI-powered damage assessment from images and videos that identifies damage types, severity, and repair cost estimates.',
    category: 'premium',
    tier: 'professional',
    price: '$0.35/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Assess property damage from photos',
      'Generate insurance claim estimates',
      'Identify hidden damage risks'
    ]
  },
  {
    id: 'roof-age-estimator',
    name: 'Roof Age Estimator',
    endpoint: '/api/intelligence/roof-age-estimator',
    method: 'POST',
    description: 'Estimate roof age and condition from images, predict remaining lifespan, and recommend replacement timing.',
    category: 'premium',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Assess roof condition remotely',
      'Plan roof replacement timing',
      'Generate roof inspection reports'
    ]
  },
  {
    id: 'dynamic-pricing',
    name: 'Dynamic Pricing',
    endpoint: '/api/intelligence/dynamic-pricing',
    method: 'POST',
    description: 'Real-time price adjustments based on market conditions, demand, competition, and contractor capacity.',
    category: 'premium',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Adjust pricing based on demand',
      'Optimize revenue during peak periods',
      'Respond to market conditions in real-time'
    ]
  },
  {
    id: 'contractor-performance',
    name: 'Contractor Performance',
    endpoint: '/api/intelligence/contractor-performance',
    method: 'POST',
    description: 'Comprehensive contractor performance analysis including completion rates, quality scores, customer satisfaction, and trend analysis.',
    category: 'premium',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Evaluate contractor quality',
      'Track performance trends',
      'Identify improvement opportunities'
    ]
  },
  {
    id: 'permit-prediction',
    name: 'Permit Prediction',
    endpoint: '/api/intelligence/permit-prediction',
    method: 'POST',
    description: 'Predict permit requirements, costs, and processing times based on job type, location, and scope.',
    category: 'premium',
    tier: 'professional',
    price: '$0.15/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Determine permit needs before starting',
      'Estimate permit costs and timelines',
      'Plan project schedules around permits'
    ]
  },
  {
    id: 'labor-forecast',
    name: 'Labor Forecast',
    endpoint: '/api/intelligence/labor-forecast',
    method: 'POST',
    description: 'Forecast labor availability, demand, and shortage risks by trade and location to optimize crew planning.',
    category: 'premium',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Plan crew availability',
      'Anticipate labor shortages',
      'Optimize hiring strategies'
    ]
  },
  {
    id: 'competitive-bid',
    name: 'Competitive Bid',
    endpoint: '/api/intelligence/competitive-bid',
    method: 'POST',
    description: 'Analyze competitive bid positioning, recommend optimal bid amounts, and calculate win probability.',
    category: 'premium',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Position bids competitively',
      'Analyze competitor pricing',
      'Maximize win probability'
    ]
  },
  {
    id: 'renovation-roi',
    name: 'Renovation ROI',
    endpoint: '/api/intelligence/renovation-roi',
    method: 'POST',
    description: 'Calculate return on investment for renovation projects including payback period, value increase, and market comparison.',
    category: 'premium',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Evaluate renovation investment value',
      'Compare ROI across project types',
      'Advise homeowners on best investments'
    ]
  },
  {
    id: 'supplier-inventory',
    name: 'Supplier Inventory',
    endpoint: '/api/intelligence/supplier-inventory',
    method: 'POST',
    description: 'Find suppliers with available inventory, compare pricing, lead times, and ratings for materials.',
    category: 'premium',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Find material suppliers quickly',
      'Compare supplier options',
      'Optimize material sourcing'
    ]
  },
  {
    id: 'homeowner-behavior',
    name: 'Homeowner Behavior',
    endpoint: '/api/intelligence/homeowner-behavior',
    method: 'POST',
    description: 'Predict homeowner behavior patterns including responsiveness, decision speed, price sensitivity, and communication preferences.',
    category: 'premium',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Tailor communication strategies',
      'Predict homeowner responses',
      'Optimize sales approaches'
    ]
  },
  {
    id: 'contractor-recruitment',
    name: 'Contractor Recruitment',
    endpoint: '/api/intelligence/contractor-recruitment',
    method: 'POST',
    description: 'Develop recruitment strategies including optimal channels, messaging, compensation ranges, and market insights.',
    category: 'premium',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Recruit contractors effectively',
      'Determine competitive compensation',
      'Optimize recruitment channels'
    ]
  },
  {
    id: 'territory-valuation',
    name: 'Territory Valuation',
    endpoint: '/api/intelligence/territory-valuation',
    method: 'POST',
    description: 'Value service territories by calculating revenue potential, market metrics, growth projections, and competition levels.',
    category: 'premium',
    tier: 'professional',
    price: '$0.35/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Evaluate territory value',
      'Plan territory expansion',
      'Assess market opportunities'
    ]
  },
  {
    id: 'capacity-optimization',
    name: 'Capacity Optimization',
    endpoint: '/api/intelligence/capacity-optimization',
    method: 'POST',
    description: 'Optimize contractor capacity utilization, recommend optimal job loads, and suggest scheduling improvements.',
    category: 'premium',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Maximize contractor utilization',
      'Optimize job scheduling',
      'Balance workload efficiently'
    ]
  },
  {
    id: 'failure-prediction',
    name: 'Failure Prediction',
    endpoint: '/api/intelligence/failure-prediction',
    method: 'POST',
    description: 'Predict project failure risks, identify risk factors, and recommend mitigation strategies.',
    category: 'premium',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Identify high-risk projects',
      'Develop risk mitigation plans',
      'Prevent project failures'
    ]
  },
  {
    id: 'market-saturation',
    name: 'Market Saturation',
    endpoint: '/api/intelligence/market-saturation',
    method: 'POST',
    description: 'Analyze market saturation levels, competition density, and identify opportunities for new market entry.',
    category: 'premium',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Assess market competition',
      'Identify market opportunities',
      'Plan market entry strategies'
    ]
  },
  {
    id: 'price-acceptance',
    name: 'Price Acceptance',
    endpoint: '/api/intelligence/price-acceptance',
    method: 'POST',
    description: 'Predict homeowner price acceptance probability and recommend optimal price ranges.',
    category: 'premium',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Optimize pricing for acceptance',
      'Predict homeowner price sensitivity',
      'Maximize quote acceptance rates'
    ]
  },
  {
    id: 'change-order',
    name: 'Change Order',
    endpoint: '/api/intelligence/change-order',
    method: 'POST',
    description: 'Analyze change orders, assess risks, recommend pricing, and provide approval guidance.',
    category: 'premium',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Evaluate change order requests',
      'Price change orders accurately',
      'Manage scope changes effectively'
    ]
  },
  {
    id: 'dispute-prediction',
    name: 'Dispute Prediction',
    endpoint: '/api/intelligence/dispute-prediction',
    method: 'POST',
    description: 'Predict contractor-homeowner dispute risks and recommend prevention strategies.',
    category: 'premium',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Identify dispute risks early',
      'Prevent disputes proactively',
      'Manage conflict resolution'
    ]
  },
  {
    id: 'lead-scoring',
    name: 'Lead Scoring',
    endpoint: '/api/intelligence/lead-scoring',
    method: 'POST',
    description: 'Score leads based on value, urgency, homeowner quality, and conversion probability.',
    category: 'premium',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Prioritize high-value leads',
      'Optimize lead response strategies',
      'Improve conversion rates'
    ]
  },
  {
    id: 'lumber-futures',
    name: 'Lumber Futures',
    endpoint: '/api/intelligence/lumber-futures',
    method: 'POST',
    description: 'Forecast lumber and construction material futures pricing with buy/wait recommendations.',
    category: 'premium',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Time material purchases optimally',
      'Forecast material costs',
      'Hedge against price volatility'
    ]
  },
  {
    id: 'crew-efficiency',
    name: 'Crew Efficiency',
    endpoint: '/api/intelligence/crew-efficiency',
    method: 'POST',
    description: 'Analyze crew efficiency, recommend optimal crew sizes, and suggest improvements.',
    category: 'premium',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Optimize crew performance',
      'Determine optimal crew sizes',
      'Improve project efficiency'
    ]
  },
  {
    id: 'warranty-claim',
    name: 'Warranty Claim',
    endpoint: '/api/intelligence/warranty-claim',
    method: 'POST',
    description: 'Evaluate warranty claim validity, determine likely causes, assess contractor responsibility, and recommend resolution.',
    category: 'premium',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Process warranty claims efficiently',
      'Determine claim validity',
      'Resolve warranty issues fairly'
    ]
  },
  {
    id: 'energy-savings',
    name: 'Energy Savings',
    endpoint: '/api/intelligence/energy-savings',
    method: 'POST',
    description: 'Calculate energy savings, payback period, and ROI for energy efficiency improvements.',
    category: 'premium',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Evaluate energy efficiency projects',
      'Calculate energy savings ROI',
      'Advise on energy upgrades'
    ]
  },
  {
    id: 'real-estate-flip',
    name: 'Real Estate Flip',
    endpoint: '/api/intelligence/real-estate-flip',
    method: 'POST',
    description: 'Analyze house flipping profitability including projected sale price, profit, ROI, and risk assessment.',
    category: 'premium',
    tier: 'professional',
    price: '$0.40/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Evaluate flip opportunities',
      'Calculate flip profitability',
      'Assess investment risks'
    ]
  },
  {
    id: 'insurance-risk',
    name: 'Insurance Risk',
    endpoint: '/api/intelligence/insurance-risk',
    method: 'POST',
    description: 'Assess property insurance risk levels, identify risk factors, and estimate premium impact.',
    category: 'premium',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Assess insurance risk',
      'Estimate insurance premiums',
      'Identify risk reduction opportunities'
    ]
  },
  {
    id: 'subcontractor-gap',
    name: 'Subcontractor Gap',
    endpoint: '/api/intelligence/subcontractor-gap',
    method: 'POST',
    description: 'Identify subcontractor skill gaps, assess urgency, and recommend solutions.',
    category: 'premium',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Identify subcontractor needs',
      'Plan subcontractor recruitment',
      'Fill skill gaps efficiently'
    ]
  },
  {
    id: 'seasonal-demand',
    name: 'Seasonal Demand',
    endpoint: '/api/intelligence/seasonal-demand',
    method: 'POST',
    description: 'Forecast seasonal demand patterns, identify peak and low periods, and provide strategic recommendations.',
    category: 'premium',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Plan for seasonal demand',
      'Optimize resource allocation',
      'Prepare for peak seasons'
    ]
  },
  {
    id: 'hidden-damage',
    name: 'Hidden Damage',
    endpoint: '/api/intelligence/hidden-damage',
    method: 'POST',
    description: 'Predict hidden damage risks, identify likely hidden issues, and recommend inspection priorities.',
    category: 'premium',
    tier: 'professional',
    price: '$0.35/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Identify hidden damage risks',
      'Prioritize inspections',
      'Prevent costly surprises'
    ]
  },
  {
    id: 'optimal-start-date',
    name: 'Optimal Start Date',
    endpoint: '/api/intelligence/optimal-start-date',
    method: 'POST',
    description: 'Determine optimal project start dates considering weather, permits, contractor availability, and seasonal factors.',
    category: 'premium',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Schedule projects optimally',
      'Avoid weather delays',
      'Coordinate permits and availability'
    ]
  },
  {
    id: 'customer-lifetime-value',
    name: 'Customer Lifetime Value',
    endpoint: '/api/intelligence/customer-lifetime-value',
    method: 'POST',
    description: 'Calculate customer lifetime value, project future value, segment customers, and provide retention recommendations.',
    category: 'premium',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Value customer relationships',
      'Prioritize customer retention',
      'Optimize customer acquisition'
    ]
  },
  {
    id: 'compliance-check',
    name: 'Compliance Check',
    endpoint: '/api/intelligence/compliance-check',
    method: 'POST',
    description: 'Verify compliance with local, state, and federal requirements for specific job types and locations.',
    category: 'premium',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Ensure regulatory compliance',
      'Verify license requirements',
      'Avoid compliance violations'
    ]
  },
  {
    id: 'profitability-forecast',
    name: 'Profitability Forecast',
    endpoint: '/api/intelligence/profitability-forecast',
    method: 'POST',
    description: 'Forecast contractor profitability including revenue, costs, profit margins, and trends.',
    category: 'premium',
    tier: 'professional',
    price: '$0.35/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Forecast business profitability',
      'Plan financial strategies',
      'Identify profitability trends'
    ]
  },
  {
    id: 'macro-trend',
    name: 'Macro Trend',
    endpoint: '/api/intelligence/macro-trend',
    method: 'POST',
    description: 'Analyze macro-economic trends in construction and home services, identify opportunities and risks.',
    category: 'premium',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Understand industry trends',
      'Identify market opportunities',
      'Plan strategic responses'
    ]
  },
  {
    id: 'benchmark',
    name: 'Benchmark',
    endpoint: '/api/intelligence/benchmark',
    method: 'POST',
    description: 'Compare contractor performance against market averages and top performers.',
    category: 'premium',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Compare performance to market',
      'Identify improvement areas',
      'Set performance targets'
    ]
  },
  {
    id: 'capital-intelligence',
    name: 'Capital Intelligence',
    endpoint: '/api/intelligence/capital-intelligence',
    method: 'POST',
    description: 'Analyze capital health, forecast cashflow, identify risks, and provide financial recommendations.',
    category: 'premium',
    tier: 'enterprise',
    price: '$0.40/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Manage business capital',
      'Forecast cashflow',
      'Plan financial strategies'
    ]
  },
  {
    id: 'batch-scope',
    name: 'Batch Scope',
    endpoint: '/api/intelligence/batch-scope',
    method: 'POST',
    description: 'Analyze multiple jobs in batch for efficient processing with detailed scopes, cost estimates, and categories.',
    category: 'premium',
    tier: 'enterprise',
    price: '$1.00/batch',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Process multiple jobs efficiently',
      'Batch analyze job portfolios',
      'Scale job analysis operations'
    ]
  },
  {
    id: 'voice-quote',
    name: 'Voice Quote',
    endpoint: '/api/intelligence/voice-quote',
    method: 'POST',
    description: 'Generate quotes from voice recordings and transcripts with AI-powered analysis.',
    category: 'premium',
    tier: 'professional',
    price: '$0.40/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Quote from phone calls',
      'Process voice job requests',
      'Automate quote generation'
    ]
  },
  {
    id: 'ar-overlay',
    name: 'AR Overlay',
    endpoint: '/api/intelligence/ar-overlay',
    method: 'POST',
    description: 'Generate AR overlay annotations, measurements, and markup data for construction images.',
    category: 'premium',
    tier: 'professional',
    price: '$0.35/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Create AR visualizations',
      'Annotate construction images',
      'Generate measurement overlays'
    ]
  },
  {
    id: 'master-intelligence',
    name: 'Master Intelligence',
    endpoint: '/api/intelligence/master-intelligence',
    method: 'POST',
    description: 'Coordinate multiple intelligence analyses to provide comprehensive insights and recommendations.',
    category: 'premium',
    tier: 'enterprise',
    price: '$0.50/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Comprehensive project analysis',
      'Multi-factor decision making',
      'Strategic planning and insights'
    ]
  },
  
  // Nuclear APIs
  {
    id: 'hailstrike',
    name: 'Hailstrike',
    endpoint: '/api/intelligence/hailstrike',
    method: 'POST',
    description: 'Real-time hail event detection and demand surge prediction to identify high-opportunity areas.',
    category: 'nuclear',
    tier: 'professional',
    price: '$0.50/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Detect hail events in real-time',
      'Predict demand surges',
      'Deploy crews to high-opportunity areas'
    ]
  },
  {
    id: 'catastrophe-alpha',
    name: 'Catastrophe Alpha',
    endpoint: '/api/intelligence/catastrophe-alpha',
    method: 'POST',
    description: 'Pre-event catastrophe intelligence and deployment recommendations for hurricanes, tornadoes, wildfires, floods, and earthquakes.',
    category: 'nuclear',
    tier: 'professional',
    price: '$0.60/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Prepare for major disasters',
      'Deploy resources pre-event',
      'Maximize post-disaster opportunities'
    ]
  },
  {
    id: 'ghostbid',
    name: 'Ghostbid',
    endpoint: '/api/intelligence/ghostbid',
    method: 'POST',
    description: 'Competitive bid analysis and strategic pricing recommendations to win more bids.',
    category: 'nuclear',
    tier: 'professional',
    price: '$0.40/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Analyze competitive bidding',
      'Optimize bid strategies',
      'Increase win rates'
    ]
  },
  {
    id: 'contractor-dna',
    name: 'Contractor DNA',
    endpoint: '/api/intelligence/contractor-dna',
    method: 'GET',
    description: 'Deep behavioral analysis and performance prediction of contractors based on historical data.',
    category: 'nuclear',
    tier: 'professional',
    price: '$0.45/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Understand contractor behavior',
      'Predict contractor performance',
      'Optimize contractor selection'
    ]
  },
  {
    id: 'creep-oracle',
    name: 'Creep Oracle',
    endpoint: '/api/intelligence/creep-oracle',
    method: 'POST',
    description: 'Material price forecasting with buy/wait recommendations to optimize purchasing decisions.',
    category: 'nuclear',
    tier: 'professional',
    price: '$0.35/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Forecast material prices',
      'Time material purchases',
      'Optimize material costs'
    ]
  },
  {
    id: 'arbitrage-heat',
    name: 'Arbitrage Heat',
    endpoint: '/api/intelligence/arbitrage-heat',
    method: 'GET',
    description: 'Cross-market pricing arbitrage opportunities to maximize profit margins.',
    category: 'nuclear',
    tier: 'enterprise',
    price: '$0.50/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Identify pricing arbitrage',
      'Maximize profit opportunities',
      'Optimize cross-market pricing'
    ]
  },
  {
    id: 'permit-velocity',
    name: 'Permit Velocity',
    endpoint: '/api/intelligence/permit-velocity',
    method: 'GET',
    description: 'Jurisdiction-specific permit processing times and strategies to accelerate approvals.',
    category: 'nuclear',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Accelerate permit processing',
      'Optimize permit strategies',
      'Reduce permit delays'
    ]
  },
  {
    id: 'silent-rollup',
    name: 'Silent Rollup',
    endpoint: '/api/intelligence/silent-rollup',
    method: 'GET',
    description: 'Acquisition target analysis for contractor consolidation plays and M&A opportunities.',
    category: 'nuclear',
    tier: 'enterprise',
    price: '$0.60/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Identify acquisition targets',
      'Evaluate M&A opportunities',
      'Plan consolidation strategies'
    ]
  },
  {
    id: 'weather-weapon',
    name: 'Weather Weapon',
    endpoint: '/api/intelligence/weather-weapon',
    method: 'GET',
    description: '7-day predictive demand and revenue intelligence based on weather patterns.',
    category: 'nuclear',
    tier: 'professional',
    price: '$0.45/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Predict weather-driven demand',
      'Plan resource deployment',
      'Maximize weather opportunities'
    ]
  },
  {
    id: 'doomsday',
    name: 'Doomsday',
    endpoint: '/api/intelligence/doomsday',
    method: 'GET',
    description: 'Market collapse scenarios and survival strategies for economic downturns.',
    category: 'nuclear',
    tier: 'enterprise',
    price: '$0.70/call',
    unlockDate: 'June 1, 2026',
    useCases: [
      'Prepare for market downturns',
      'Develop survival strategies',
      'Identify counter-cyclical opportunities'
    ]
  },
  
  // Batch 2 APIs (20 additional APIs)
  {
    id: 'weather-impact',
    name: 'Weather Impact',
    endpoint: '/api/intelligence/weather-impact',
    method: 'POST',
    description: 'Analyze weather impact on job schedules and recommend optimal timing.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.35/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Schedule jobs around weather', 'Minimize weather delays', 'Optimize project timing']
  },
  {
    id: 'insurance-claim',
    name: 'Insurance Claim',
    endpoint: '/api/intelligence/insurance-claim',
    method: 'POST',
    description: 'Assist with insurance claim processing and documentation.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.40/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Process insurance claims', 'Document damage', 'Maximize claim value']
  },
  {
    id: 'lead-source',
    name: 'Lead Source',
    endpoint: '/api/intelligence/lead-source',
    method: 'POST',
    description: 'Optimize lead source performance and ROI.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Optimize marketing spend', 'Identify best lead sources', 'Improve ROI']
  },
  {
    id: 'cashflow',
    name: 'Cashflow',
    endpoint: '/api/intelligence/cashflow',
    method: 'POST',
    description: 'Forecast cashflow and identify potential shortfalls.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Forecast cashflow', 'Plan finances', 'Avoid cash shortfalls']
  },
  {
    id: 'crew-size',
    name: 'Crew Size',
    endpoint: '/api/intelligence/crew-size',
    method: 'POST',
    description: 'Determine optimal crew size for specific jobs.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Optimize crew sizes', 'Balance efficiency and cost', 'Plan crew allocation']
  },
  {
    id: 'equipment',
    name: 'Equipment',
    endpoint: '/api/intelligence/equipment',
    method: 'POST',
    description: 'Recommend equipment needed for specific jobs.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Plan equipment needs', 'Optimize equipment usage', 'Reduce equipment costs']
  },
  {
    id: 'permit-requirement',
    name: 'Permit Requirement',
    endpoint: '/api/intelligence/permit-requirement',
    method: 'POST',
    description: 'Check permit requirements for specific jobs and locations.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.15/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Verify permit needs', 'Plan permit applications', 'Ensure compliance']
  },
  {
    id: 'quality-checklist',
    name: 'Quality Checklist',
    endpoint: '/api/intelligence/quality-checklist',
    method: 'POST',
    description: 'Generate quality checklists for specific job types.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Ensure quality standards', 'Create inspection checklists', 'Maintain consistency']
  },
  {
    id: 'customer-communication',
    name: 'Customer Communication',
    endpoint: '/api/intelligence/customer-communication',
    method: 'POST',
    description: 'Optimize customer communication tone and messaging.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Improve communication', 'Tailor messaging', 'Increase satisfaction']
  },
  {
    id: 'bid-timing',
    name: 'Bid Timing',
    endpoint: '/api/intelligence/bid-timing',
    method: 'POST',
    description: 'Determine optimal timing for bid submission.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Optimize bid timing', 'Increase win rates', 'Time submissions strategically']
  },
  {
    id: 'territory-expansion',
    name: 'Territory Expansion',
    endpoint: '/api/intelligence/territory-expansion',
    method: 'POST',
    description: 'Analyze territory expansion opportunities and strategies.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.35/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Plan expansion', 'Evaluate new markets', 'Optimize growth']
  },
  {
    id: 'subcontractor-need',
    name: 'Subcontractor Need',
    endpoint: '/api/intelligence/subcontractor-need',
    method: 'POST',
    description: 'Predict when subcontractors will be needed.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Plan subcontractor needs', 'Optimize resource allocation', 'Reduce delays']
  },
  {
    id: 'warranty-pricing',
    name: 'Warranty Pricing',
    endpoint: '/api/intelligence/warranty-pricing',
    method: 'POST',
    description: 'Calculate optimal warranty pricing strategies.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Price warranties', 'Optimize warranty offerings', 'Balance risk and revenue']
  },
  {
    id: 'marketing-message',
    name: 'Marketing Message',
    endpoint: '/api/intelligence/marketing-message',
    method: 'POST',
    description: 'Generate optimized marketing messages for specific audiences.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Create marketing content', 'Tailor messaging', 'Improve campaigns']
  },
  {
    id: 'job-bundle',
    name: 'Job Bundle',
    endpoint: '/api/intelligence/job-bundle',
    method: 'POST',
    description: 'Optimize job bundling strategies to increase value.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Bundle services', 'Increase job value', 'Optimize offerings']
  },
  {
    id: 'travel-time',
    name: 'Travel Time',
    endpoint: '/api/intelligence/travel-time',
    method: 'POST',
    description: 'Optimize travel time and routing for crews.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.15/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Optimize routing', 'Reduce travel time', 'Improve efficiency']
  },
  {
    id: 'skills-gap',
    name: 'Skills Gap',
    endpoint: '/api/intelligence/skills-gap',
    method: 'POST',
    description: 'Identify skills gaps in contractor teams.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.25/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Identify training needs', 'Plan skill development', 'Fill gaps']
  },
  {
    id: 'peak-season',
    name: 'Peak Season',
    endpoint: '/api/intelligence/peak-season',
    method: 'POST',
    description: 'Predict peak seasons and prepare accordingly.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.20/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Plan for peak seasons', 'Optimize resources', 'Maximize revenue']
  },
  {
    id: 'customer-retention',
    name: 'Customer Retention',
    endpoint: '/api/intelligence/customer-retention',
    method: 'POST',
    description: 'Calculate customer retention scores and strategies.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.30/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Improve retention', 'Identify at-risk customers', 'Develop strategies']
  },
  {
    id: 'emergency-pricing',
    name: 'Emergency Pricing',
    endpoint: '/api/intelligence/emergency-pricing',
    method: 'POST',
    description: 'Calculate appropriate pricing for emergency services.',
    category: 'batch-2',
    tier: 'professional',
    price: '$0.40/call',
    unlockDate: 'June 1, 2026',
    useCases: ['Price emergency services', 'Balance urgency and value', 'Optimize emergency response']
  }
];

export function APIDocumentationScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedAPI, setExpandedAPI] = useState<string | null>(null);

  const filteredAPIs = ALL_APIS.filter(api => {
    const matchesSearch = api.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          api.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || api.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [
    { id: 'all', label: 'All APIs', count: ALL_APIS.length },
    { id: 'core', label: 'Core APIs', count: ALL_APIS.filter(a => a.category === 'core').length },
    { id: 'premium', label: 'Premium APIs', count: ALL_APIS.filter(a => a.category === 'premium').length },
    { id: 'nuclear', label: 'Nuclear APIs', count: ALL_APIS.filter(a => a.category === 'nuclear').length },
    { id: 'batch-2', label: 'Batch 2 APIs', count: ALL_APIS.filter(a => a.category === 'batch-2').length },
  ];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold" style={{ color: 'var(--foreground)' }}>
          Intelligence API Documentation
        </h1>
        <p className="text-lg" style={{ color: 'var(--muted-foreground)' }}>
          {ALL_APIS.length} powerful AI endpoints to transform your home services business
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: 'var(--muted-foreground)' }} />
          <Input
            placeholder="Search APIs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? 'default' : 'outline'}
              onClick={() => setSelectedCategory(cat.id)}
              className="text-sm"
            >
              {cat.label} ({cat.count})
            </Button>
          ))}
        </div>
      </div>

      {/* API Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAPIs.map((api) => (
          <motion.div
            key={api.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="glass-card border-0 bg-transparent h-full flex flex-col hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">{api.name}</CardTitle>
                    <div className="flex flex-wrap gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">
                        {api.method}
                      </Badge>
                      <Badge 
                        variant={api.tier === 'enterprise' ? 'default' : api.tier === 'professional' ? 'secondary' : 'outline'}
                        className="text-xs"
                      >
                        {api.tier}
                      </Badge>
                      {api.unlockDate && (
                        <Badge variant="outline" className="text-xs">
                          <Lock className="w-3 h-3 mr-1" />
                          {api.unlockDate}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <CardDescription className="mb-4 flex-1">
                  {api.description}
                </CardDescription>
                
                <div className="space-y-3">
                  <div>
                    <div className="text-sm font-semibold mb-1">Price:</div>
                    <div className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
                      {api.price}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-semibold mb-1">Endpoint:</div>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-muted px-2 py-1 rounded flex-1 truncate">
                        {api.endpoint}
                      </code>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(api.endpoint)}
                        className="h-7 w-7 p-0"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setExpandedAPI(expandedAPI === api.id ? null : api.id)}
                  >
                    {expandedAPI === api.id ? (
                      <>
                        <CaretUp className="w-4 h-4 mr-2" />
                        Hide Details
                      </>
                    ) : (
                      <>
                        <CaretDown className="w-4 h-4 mr-2" />
                        Show Details
                      </>
                    )}
                  </Button>
                </div>

                {expandedAPI === api.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t space-y-3"
                  >
                    <div>
                      <div className="text-sm font-semibold mb-2">Use Cases:</div>
                      <ul className="list-disc list-inside space-y-1 text-sm" style={{ color: 'var(--muted-foreground)' }}>
                        {api.useCases.map((useCase, idx) => (
                          <li key={idx}>{useCase}</li>
                        ))}
                      </ul>
                    </div>
                    
                    {api.exampleRequest && (
                      <div>
                        <div className="text-sm font-semibold mb-2">Example Request:</div>
                        <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                          {JSON.stringify(api.exampleRequest, null, 2)}
                        </pre>
                      </div>
                    )}
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredAPIs.length === 0 && (
        <div className="text-center py-12">
          <p className="text-lg" style={{ color: 'var(--muted-foreground)' }}>
            No APIs found matching your search.
          </p>
        </div>
      )}

      {/* Summary Stats */}
      <Card className="glass-card border-0 bg-transparent mt-8">
        <CardHeader>
          <CardTitle>API Platform Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-2xl font-bold">{ALL_APIS.length}</div>
              <div className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Total APIs</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{ALL_APIS.filter(a => a.category === 'core').length}</div>
              <div className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Available Now</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{ALL_APIS.filter(a => a.unlockDate).length}</div>
              <div className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Unlock June 1, 2026</div>
            </div>
            <div>
              <div className="text-2xl font-bold">50+</div>
              <div className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Use Cases</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

