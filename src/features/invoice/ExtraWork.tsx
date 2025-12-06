/**
 * Extra Work Found
 * 
 * Handle it when contractors find more problems during a job.
 * Homeowner approves or declines before work continues.
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Camera, CheckCircle, X, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

interface ExtraWorkProps {
  jobId: string;
  contractorId: string;
  contractorName: string;
  homeownerId: string;
  onApprove: (extraWork: ExtraWorkRequest) => Promise<void>;
  onDecline: () => void;
}

export interface ExtraWorkRequest {
  id: string;
  jobId: string;
  description: string;
  photoUrl?: string;
  additionalCost: number;
  status: 'pending' | 'approved' | 'declined';
  createdAt: Date;
  respondedAt?: Date;
}

export function ExtraWork({
  jobId,
  contractorId,
  contractorName,
  homeownerId,
  onApprove,
  onDecline,
}: ExtraWorkProps) {
  const [description, setDescription] = useState('');
  const [additionalCost, setAdditionalCost] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      toast.error('Please describe the extra work needed');
      return;
    }

    const cost = parseFloat(additionalCost);
    if (isNaN(cost) || cost <= 0) {
      toast.error('Please enter a valid cost amount');
      return;
    }

    setIsSubmitting(true);
    try {
      // Upload photo if provided
      let photoUrl: string | undefined;
      if (photo) {
        // In production, upload to storage service
        photoUrl = photoPreview || undefined;
      }

      const extraWork: ExtraWorkRequest = {
        id: `extra-${Date.now()}`,
        jobId,
        description: description.trim(),
        photoUrl,
        additionalCost: cost,
        status: 'pending',
        createdAt: new Date(),
      };

      await onApprove(extraWork);
      
      // Track analytics
      await trackExtraWorkRequest('requested', jobId, contractorId, cost);
      
      toast.success('Extra work request sent to homeowner');
    } catch (error) {
      toast.error('Failed to submit extra work request');
      console.error('Extra work error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-2 border-orange-200 bg-orange-50/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          <CardTitle className="text-lg">Extra Work Found</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-700">
          You've found additional work that needs to be done. The homeowner must approve before you continue.
        </p>

        <div className="space-y-2">
          <Label htmlFor="description">What did you find?</Label>
          <Textarea
            id="description"
            placeholder="Example: Found rotted pipe behind the wall that needs replacement..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="resize-none"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="photo">Photo (optional but recommended)</Label>
          <div className="flex items-center gap-3">
            <label htmlFor="photo-upload" className="cursor-pointer">
              <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
                <Camera className="w-4 h-4" />
                <span className="text-sm">Take/Upload Photo</span>
              </div>
              <input
                id="photo-upload"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>
            {photoPreview && (
              <img
                src={photoPreview}
                alt="Preview"
                className="w-20 h-20 object-cover rounded-md border border-gray-300"
              />
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="cost">Additional Cost</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
            <Input
              id="cost"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={additionalCost}
              onChange={(e) => setAdditionalCost(e.target.value)}
              className="pl-7"
            />
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Additional cost:</span>
            <span className="text-lg font-bold text-orange-600">
              ${additionalCost ? parseFloat(additionalCost).toFixed(2) : '0.00'}
            </span>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !description.trim() || !additionalCost}
            className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
            size="lg"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Request Approval
          </Button>
          <Button
            onClick={onDecline}
            disabled={isSubmitting}
            variant="outline"
            className="flex-1"
            size="lg"
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
        </div>

        <p className="text-xs text-gray-500 text-center">
          The homeowner will receive a notification and must approve before work continues.
        </p>
      </CardContent>
    </Card>
  );
}

// Homeowner view for approving/declining extra work
interface ExtraWorkApprovalProps {
  extraWork: ExtraWorkRequest;
  contractorName: string;
  currentTotal: number;
  onApprove: () => Promise<void>;
  onDecline: () => void;
}

export function ExtraWorkApproval({
  extraWork,
  contractorName,
  currentTotal,
  onApprove,
  onDecline,
}: ExtraWorkApprovalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const newTotal = currentTotal + extraWork.additionalCost;

  const handleApprove = async () => {
    setIsProcessing(true);
    try {
      await onApprove();
      await trackExtraWorkRequest('approved', extraWork.jobId, '', extraWork.additionalCost);
      toast.success('Extra work approved. Contractor will proceed.');
    } catch (error) {
      toast.error('Failed to approve extra work');
      console.error('Extra work approval error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDecline = async () => {
    await trackExtraWorkRequest('declined', extraWork.jobId, '', extraWork.additionalCost);
    onDecline();
  };

  return (
    <Card className="border-2 border-orange-200 bg-orange-50/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          <CardTitle className="text-lg">Extra Work Request</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-700">
          <strong>{contractorName}</strong> found additional work that needs to be done:
        </p>

        <div className="bg-white rounded-lg p-4 border border-gray-200 space-y-3">
          <div>
            <p className="text-sm font-medium mb-2">Description:</p>
            <p className="text-sm text-gray-700">{extraWork.description}</p>
          </div>

          {extraWork.photoUrl && (
            <div>
              <img
                src={extraWork.photoUrl}
                alt="Extra work photo"
                className="w-full rounded-md border border-gray-300"
              />
            </div>
          )}

          <div className="border-t border-gray-200 pt-3">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Current total:</span>
              <span className="text-sm font-medium">${currentTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Additional cost:</span>
              <span className="text-sm font-medium text-orange-600">
                +${extraWork.additionalCost.toFixed(2)}
              </span>
            </div>
            <div className="border-t border-gray-200 pt-2 mt-2">
              <div className="flex justify-between items-center">
                <span className="text-base font-semibold">New total:</span>
                <span className="text-lg font-bold text-orange-600">${newTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleApprove}
            disabled={isProcessing}
            className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
            size="lg"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Approve ${extraWork.additionalCost.toFixed(2)}
          </Button>
          <Button
            onClick={handleDecline}
            disabled={isProcessing}
            variant="outline"
            className="flex-1"
            size="lg"
          >
            <X className="w-4 h-4 mr-2" />
            Decline
          </Button>
        </div>

        <p className="text-xs text-gray-500 text-center">
          If you approve, you'll be charged the new total. If you decline, the contractor will only complete the original work.
        </p>
      </CardContent>
    </Card>
  );
}

// Analytics tracking
async function trackExtraWorkRequest(
  action: 'requested' | 'approved' | 'declined',
  jobId: string,
  contractorId: string,
  amount: number
): Promise<void> {
  try {
    const data = {
      action,
      jobId,
      contractorId,
      amount,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `extra-work-${jobId}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'extra-work-stats';
    const stats: any = await window.spark.kv.get(aggregateKey) || {
      requested: 0,
      approved: 0,
      declined: 0,
      totalAmount: 0,
      disputes: 0,
    };

    stats[action === 'requested' ? 'requested' : action === 'approved' ? 'approved' : 'declined']++;
    if (action === 'approved') {
      stats.totalAmount += amount;
    }

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track extra work analytics:', error);
  }
}

