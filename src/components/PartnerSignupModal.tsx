import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, Shield, Buildings, Bank, Brain, Users, TrendUp, Wrench } from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { createClient } from '@supabase/supabase-js';

interface PartnerSignupModalProps {
  isOpen: boolean;
  onClose: () => void;
  partnerType: 'materials' | 'insurance' | 'real_estate' | 'financial' | 'technology' | 'training' | 'marketing' | 'equipment' | null;
}

const PARTNER_TYPE_LABELS: Record<string, string> = {
  materials: 'Materials Vendor',
  insurance: 'Insurance Partner',
  real_estate: 'Real Estate Partner',
  financial: 'Financial Partner',
  technology: 'Technology Partner',
  training: 'Training Partner',
  marketing: 'Marketing Partner',
  equipment: 'Equipment Partner',
};

const PARTNER_TYPE_ICONS: Record<string, any> = {
  materials: Package,
  insurance: Shield,
  real_estate: Buildings,
  financial: Bank,
  technology: Brain,
  training: Users,
  marketing: TrendUp,
  equipment: Wrench,
};

export function PartnerSignupModal({ isOpen, onClose, partnerType }: PartnerSignupModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    partnerType: partnerType || '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
      
      if (supabaseUrl && supabaseAnonKey) {
        const supabase = createClient(supabaseUrl, supabaseAnonKey);
        
        const { error } = await supabase.from('partner_signups').insert({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          partnership_type: partnerType,
          message: formData.message,
          status: 'pending',
          created_at: new Date().toISOString(),
        });

        if (error) throw error;
      }
      
      toast.success('Partnership application submitted! We\'ll contact you within 24 hours.');
      setFormData({ name: '', email: '', phone: '', company: '', partnerType: '', message: '' });
      onClose();
    } catch (error) {
      console.error('Error submitting partner signup:', error);
      toast.error('Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!partnerType) return null;

  const Icon = PARTNER_TYPE_ICONS[partnerType] || Package;
  const label = PARTNER_TYPE_LABELS[partnerType] || 'Partner';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Icon className="w-6 h-6 text-primary" weight="fill" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl">Become a {label}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      Fill out the form below and we'll get back to you within 24 hours
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="w-5 h-5" />
                </Button>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company">Company Name *</Label>
                      <Input
                        id="company"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Tell us about your business and partnership interests *</Label>
                    <Textarea
                      id="message"
                      rows={6}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                      placeholder={`What value can you provide as a ${label}? How do you envision partnering with FairTradeWorker?`}
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button type="submit" size="lg" disabled={submitting} className="flex-1">
                      {submitting ? 'Submitting...' : `Submit ${label} Application`}
                    </Button>
                    <Button type="button" variant="outline" size="lg" onClick={onClose}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

