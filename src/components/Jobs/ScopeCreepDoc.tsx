/**
 * Scope Creep Documenter Component
 * 
 * Protect contractors (and homeowners) when extra work is discovered mid-job.
 * 
 * Rules:
 * - Contractor finds issue not in original scope
 * - Opens ScopeCreepDoc, takes photo, describes issue
 * - Enters additional cost and time estimate
 * - Homeowner gets instant notification with photo + explanation
 * - Homeowner approves or declines BEFORE contractor does the work
 * - Creates paper trail both can reference later
 */

import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Camera, Upload, X, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface ScopeChange {
  id: string;
  photoUrl?: string;
  description: string;
  amountCents: number;
  status: 'pending' | 'approved' | 'declined';
  createdAt: Date;
  homeownerResponseAt?: Date;
}

interface ScopeCreepDocProps {
  jobId: string;
  contractorId: string;
  existingChanges?: ScopeChange[];
  onNewChange: (change: Omit<ScopeChange, 'id' | 'status' | 'createdAt'>) => Promise<void>;
}

export function ScopeCreepDoc({
  jobId,
  contractorId,
  existingChanges = [],
  onNewChange,
}: ScopeCreepDocProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const featureEnabled = isEnabled('scope_creep_documenter');

  if (!featureEnabled) {
    return null;
  }

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Photo must be less than 5MB');
        return;
      }
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      toast.error('Please describe the issue');
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setIsSubmitting(true);
    try {
      let photoUrl: string | undefined;

      // Upload photo if provided
      if (photoFile) {
        const formData = new FormData();
        formData.append('photo', photoFile);
        formData.append('jobId', jobId);

        const uploadResponse = await fetch('/api/upload/scope-photo', {
          method: 'POST',
          body: formData,
        });

        if (uploadResponse.ok) {
          const data = await uploadResponse.json();
          photoUrl = data.url;
        }
      }

      await onNewChange({
        photoUrl,
        description,
        amountCents: Math.round(amountNum * 100),
      });

      // Reset form
      setDescription('');
      setAmount('');
      setPhotoFile(null);
      setPhotoPreview(null);
      setIsOpen(false);
      toast.success('Scope change submitted. Waiting for homeowner approval.');
    } catch (error) {
      console.error('Error submitting scope change:', error);
      toast.error('Failed to submit scope change');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: ScopeChange['status']) => {
    switch (status) {
      case 'approved':
        return (
          <Badge className="bg-green-100 text-green-700">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case 'declined':
        return (
          <Badge className="bg-red-100 text-red-700">
            <X className="w-3 h-3 mr-1" />
            Declined
          </Badge>
        );
      default:
        return (
          <Badge className="bg-yellow-100 text-yellow-700">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Scope Changes</h3>
          <p className="text-sm text-gray-600">
            Document additional work discovered during the job
          </p>
        </div>
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <AlertCircle className="w-4 h-4 mr-2" />
          Found Something
        </Button>
      </div>

      {/* Existing Changes */}
      {existingChanges.length > 0 && (
        <div className="space-y-3">
          {existingChanges.map((change) => (
            <Card key={change.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {getStatusBadge(change.status)}
                      <span className="text-sm text-gray-500">
                        ${(change.amountCents / 100).toFixed(2)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{change.description}</p>
                    {change.photoUrl && (
                      <img
                        src={change.photoUrl}
                        alt="Scope change"
                        className="mt-2 rounded-lg max-w-xs"
                      />
                    )}
                  </div>
                </div>
                <div className="text-xs text-gray-500">
                  Submitted: {new Date(change.createdAt).toLocaleString()}
                  {change.homeownerResponseAt && (
                    <> • Responded: {new Date(change.homeownerResponseAt).toLocaleString()}</>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* New Change Form */}
      {isOpen && (
        <Card className="border-2 border-blue-200">
          <CardHeader>
            <CardTitle>Document Scope Change</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="description">Describe the Issue</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Found rotted wood under the tile that needs replacement..."
                rows={4}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="amount">Additional Cost</Label>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-gray-500">$</span>
                <Input
                  id="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="flex-1"
                />
              </div>
            </div>

            <div>
              <Label>Photo (Optional but Recommended)</Label>
              <div className="mt-2 space-y-2">
                {photoPreview ? (
                  <div className="relative">
                    <img
                      src={photoPreview}
                      alt="Preview"
                      className="rounded-lg max-w-xs"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setPhotoPreview(null);
                        setPhotoFile(null);
                      }}
                      className="absolute top-2 right-2"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Take or Upload Photo
                  </Button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                {isSubmitting ? 'Submitting...' : 'Submit for Approval'}
              </Button>
              <Button
                onClick={() => {
                  setIsOpen(false);
                  setDescription('');
                  setAmount('');
                  setPhotoFile(null);
                  setPhotoPreview(null);
                }}
                variant="outline"
              >
                Cancel
              </Button>
            </div>

            <p className="text-xs text-gray-500">
              Homeowner will be notified and must approve before work begins.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

