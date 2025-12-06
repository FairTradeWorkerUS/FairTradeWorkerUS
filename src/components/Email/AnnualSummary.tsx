/**
 * Annual Summary Component (Preview)
 * 
 * Send contractors and homeowners a yearly wrap-up (like Spotify Wrapped, but for home services).
 * 
 * This component shows a preview of what the annual summary email will look like.
 * The actual email generation happens server-side via cron job.
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, DollarSign, Briefcase, Star, Calendar, Home } from 'lucide-react';

export interface AnnualSummaryData {
  year: number;
  totalEarned?: number;
  totalSpent?: number;
  jobsCompleted: number;
  fiveStarReviews: number;
  mostCommonService: string;
  busiestMonth: string;
  homeownersServed?: number;
  contractorsHired?: number;
  roomsImproved?: number;
  milesDriven?: number;
  moneySaved?: number;
}

interface AnnualSummaryProps {
  data: AnnualSummaryData;
  userType: 'contractor' | 'homeowner';
}

export function AnnualSummary({ data, userType }: AnnualSummaryProps) {
  return (
    <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50">
      <CardContent className="p-8">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold mb-2">
            Your {data.year} in Review
          </h2>
          <p className="text-gray-600">
            Here's what you accomplished this year
          </p>
        </div>

        {/* Hero Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {userType === 'contractor' ? (
            <>
              <div className="text-center p-4 bg-white rounded-lg">
                <DollarSign className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">${(data.totalEarned || 0).toLocaleString()}</div>
                <div className="text-xs text-gray-600">Total Earned</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <Briefcase className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-bold">{data.jobsCompleted}</div>
                <div className="text-xs text-gray-600">Jobs Completed</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <Star className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                <div className="text-2xl font-bold">{data.fiveStarReviews}</div>
                <div className="text-xs text-gray-600">5-Star Reviews</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <Home className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <div className="text-2xl font-bold">{data.homeownersServed || 0}</div>
                <div className="text-xs text-gray-600">Homeowners Served</div>
              </div>
            </>
          ) : (
            <>
              <div className="text-center p-4 bg-white rounded-lg">
                <DollarSign className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-bold">${(data.totalSpent || 0).toLocaleString()}</div>
                <div className="text-xs text-gray-600">Total Spent</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <Briefcase className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">{data.jobsCompleted}</div>
                <div className="text-xs text-gray-600">Jobs Completed</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <Home className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <div className="text-2xl font-bold">{data.contractorsHired || 0}</div>
                <div className="text-xs text-gray-600">Contractors Hired</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <TrendingUp className="w-8 h-8 mx-auto mb-2 text-orange-600" />
                <div className="text-2xl font-bold">{data.roomsImproved || 0}</div>
                <div className="text-xs text-gray-600">Rooms Improved</div>
              </div>
            </>
          )}
        </div>

        {/* Highlights */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
            <Calendar className="w-5 h-5 text-blue-600" />
            <div className="flex-1">
              <div className="font-semibold">Busiest Month</div>
              <div className="text-sm text-gray-600">{data.busiestMonth}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
            <Briefcase className="w-5 h-5 text-green-600" />
            <div className="flex-1">
              <div className="font-semibold">Most Common Service</div>
              <div className="text-sm text-gray-600">{data.mostCommonService}</div>
            </div>
          </div>
          {userType === 'contractor' && data.milesDriven && (
            <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <div className="flex-1">
                <div className="font-semibold">Fun Stat</div>
                <div className="text-sm text-gray-600">
                  You drove {data.milesDriven.toLocaleString()} miles to help people this year
                </div>
              </div>
            </div>
          )}
          {userType === 'homeowner' && data.moneySaved && (
            <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <div className="flex-1">
                <div className="font-semibold">Money Saved</div>
                <div className="text-sm text-gray-600">
                  You saved ${data.moneySaved.toLocaleString()} vs average pricing
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="text-center pt-4 border-t">
          <p className="text-sm text-gray-600 mb-2">
            Start {data.year + 1} strong - schedule your first project
          </p>
          <Badge variant="outline" className="text-xs">
            Share your year on social media
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

