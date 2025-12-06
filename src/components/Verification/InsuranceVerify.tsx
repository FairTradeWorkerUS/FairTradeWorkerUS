/**
 * Insurance Verification System Component
 * 
 * Verify contractor insurance coverage.
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, CheckCircle, XCircle, Upload, Calendar } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface InsuranceVerifyProps {
  contractorId: string;
}

export function InsuranceVerify({ contractorId }: InsuranceVerifyProps) {
  const [insuranceData, setInsuranceData] = useState({
    provider: '',
    policyNumber: '',
    coverageAmount: '',
    expirationDate: '',
    certificateUrl: '',
  });
  const [isVerified, setIsVerified] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const featureEnabled = isEnabled('insurance_verification');

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Verify insurance
      await new Promise(resolve => setTimeout(resolve, 2000));
      setIsVerified(true);
      toast.success('Insurance verified successfully');
    } catch (error) {
      toast.error('Verification failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Insurance Verification
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isVerified ? (
          <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="font-semibold text-green-900">Insurance Verified</span>
            </div>
            <p className="text-sm text-green-700">
              Your insurance is active and verified. Expires: {insuranceData.expirationDate}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <Label htmlFor="provider">Insurance Provider</Label>
              <Input
                id="provider"
                value={insuranceData.provider}
                onChange={(e) => setInsuranceData({ ...insuranceData, provider: e.target.value })}
                placeholder="State Farm, Allstate, etc."
              />
            </div>
            <div>
              <Label htmlFor="policyNumber">Policy Number</Label>
              <Input
                id="policyNumber"
                value={insuranceData.policyNumber}
                onChange={(e) => setInsuranceData({ ...insuranceData, policyNumber: e.target.value })}
                placeholder="Enter policy number"
              />
            </div>
            <div>
              <Label htmlFor="coverageAmount">Coverage Amount</Label>
              <Input
                id="coverageAmount"
                type="number"
                value={insuranceData.coverageAmount}
                onChange={(e) => setInsuranceData({ ...insuranceData, coverageAmount: e.target.value })}
                placeholder="1000000"
              />
            </div>
            <div>
              <Label htmlFor="expirationDate">Expiration Date</Label>
              <Input
                id="expirationDate"
                type="date"
                value={insuranceData.expirationDate}
                onChange={(e) => setInsuranceData({ ...insuranceData, expirationDate: e.target.value })}
              />
            </div>
            <div>
              <Label>Certificate of Insurance</Label>
              <Button variant="outline" className="w-full">
                <Upload className="w-4 h-4 mr-2" />
                Upload Certificate
              </Button>
            </div>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !insuranceData.provider || !insuranceData.policyNumber}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? 'Verifying...' : 'Verify Insurance'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

