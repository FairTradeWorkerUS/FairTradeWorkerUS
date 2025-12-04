import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, CheckCircle, WarningCircle } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

interface DeliveryAddressFormProps {
  userId: string;
  currentAddress?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    postal_code?: string;
    apt?: string;
    unit?: string;
  };
  onSave?: () => void;
}

export function DeliveryAddressForm({ userId, currentAddress, onSave }: DeliveryAddressFormProps) {
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    street: currentAddress?.street || '',
    apt: currentAddress?.apt || currentAddress?.unit || '',
    city: currentAddress?.city || '',
    state: currentAddress?.state || '',
    postal_code: currentAddress?.zip || currentAddress?.postal_code || '',
    consent: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateAddress = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.street.trim()) {
      newErrors.street = 'Street address is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    } else if (formData.state.length !== 2) {
      newErrors.state = 'State must be 2-letter abbreviation (e.g., CA, NY)';
    }

    if (!formData.postal_code.trim()) {
      newErrors.postal_code = 'ZIP code is required';
    } else if (!/^\d{5}(-\d{4})?$/.test(formData.postal_code)) {
      newErrors.postal_code = 'Invalid ZIP code format (e.g., 12345 or 12345-6789)';
    }

    if (!formData.consent) {
      newErrors.consent = 'You must consent to receive pizza deliveries';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateAddress()) {
      toast.error('Please fix the errors below');
      return;
    }

    if (!supabase) {
      toast.error('Supabase is not configured. Please check your environment variables.');
      return;
    }

    setSaving(true);
    try {
      // Format address for storage
      const deliveryAddress = {
        street: formData.street.trim(),
        city: formData.city.trim(),
        state: formData.state.trim().toUpperCase(),
        zip: formData.postal_code.trim(),
        postal_code: formData.postal_code.trim(),
        ...(formData.apt && { apt: formData.apt.trim(), unit: formData.apt.trim() }),
      };

      // Update user record
      const { error } = await supabase
        .from('users')
        .update({
          delivery_address: deliveryAddress,
          delivery_address_verified: true,
          pizza_delivery_consent: formData.consent,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (error) throw error;

      toast.success('Delivery address saved! Pizza rewards will be sent to this address.');
      onSave?.();
    } catch (error: any) {
      console.error('Failed to save address:', error);
      toast.error(error.message || 'Failed to save address. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="glass-card p-6">
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-6 h-6 text-primary" weight="duotone" />
            <h3 className="text-xl font-bold">Pizza Delivery Address</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            When your referrals complete their first job, we'll send you a hot pizza to this address!
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="street">
              Street Address <span className="text-destructive">*</span>
            </Label>
            <Input
              id="street"
              value={formData.street}
              onChange={(e) => {
                setFormData({ ...formData, street: e.target.value });
                if (errors.street) setErrors({ ...errors, street: '' });
              }}
              placeholder="123 Main Street"
              className={errors.street ? 'border-destructive' : ''}
            />
            {errors.street && (
              <p className="text-sm text-destructive flex items-center gap-1">
                <WarningCircle className="w-4 h-4" />
                {errors.street}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="apt">Apt/Unit (Optional)</Label>
            <Input
              id="apt"
              value={formData.apt}
              onChange={(e) => setFormData({ ...formData, apt: e.target.value })}
              placeholder="Apt 4B"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">
                City <span className="text-destructive">*</span>
              </Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => {
                  setFormData({ ...formData, city: e.target.value });
                  if (errors.city) setErrors({ ...errors, city: '' });
                }}
                placeholder="New York"
                className={errors.city ? 'border-destructive' : ''}
              />
              {errors.city && (
                <p className="text-sm text-destructive flex items-center gap-1">
                  <WarningCircle className="w-4 h-4" />
                  {errors.city}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="state">
                State <span className="text-destructive">*</span>
              </Label>
              <Input
                id="state"
                value={formData.state}
                onChange={(e) => {
                  setFormData({ ...formData, state: e.target.value.toUpperCase() });
                  if (errors.state) setErrors({ ...errors, state: '' });
                }}
                placeholder="NY"
                maxLength={2}
                className={errors.state ? 'border-destructive' : ''}
              />
              {errors.state && (
                <p className="text-sm text-destructive flex items-center gap-1">
                  <WarningCircle className="w-4 h-4" />
                  {errors.state}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="postal_code">
              ZIP Code <span className="text-destructive">*</span>
            </Label>
            <Input
              id="postal_code"
              value={formData.postal_code}
              onChange={(e) => {
                setFormData({ ...formData, postal_code: e.target.value });
                if (errors.postal_code) setErrors({ ...errors, postal_code: '' });
              }}
              placeholder="10001"
              className={errors.postal_code ? 'border-destructive' : ''}
            />
            {errors.postal_code && (
              <p className="text-sm text-destructive flex items-center gap-1">
                <WarningCircle className="w-4 h-4" />
                {errors.postal_code}
              </p>
            )}
          </div>
        </div>

        <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="consent"
              checked={formData.consent}
              onChange={(e) => {
                setFormData({ ...formData, consent: e.target.checked });
                if (errors.consent) setErrors({ ...errors, consent: '' });
              }}
              className="mt-1"
            />
            <label htmlFor="consent" className="text-sm flex-1">
              <strong>Pizza Delivery Consent:</strong> I consent to receive pizza rewards at the address above. 
              (Unofficial API via Pizzaboy wrapper; delivery subject to Domino's availability and not guaranteed 100%.)
              <span className="text-destructive"> *</span>
            </label>
          </div>
          {errors.consent && (
            <p className="text-sm text-destructive flex items-center gap-1 mt-2">
              <WarningCircle className="w-4 h-4" />
              {errors.consent}
            </p>
          )}
        </div>

        <Button 
          onClick={handleSave} 
          disabled={saving}
          className="w-full"
          size="lg"
        >
          {saving ? 'Saving...' : 'Save Delivery Address'}
        </Button>

        {currentAddress && (
          <div className="text-xs text-muted-foreground text-center">
            This address will be used for all pizza reward deliveries
          </div>
        )}
      </div>
    </Card>
  );
}

