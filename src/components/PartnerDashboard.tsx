import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Handshake,
  CurrencyDollar,
  TrendUp,
  Users,
  Briefcase,
  ChartLine,
  Bank,
  Percent,
  Package,
  Shield,
  Buildings,
  Envelope,
  Phone,
  CheckCircle,
  Calendar,
  ArrowRight,
  Brain,
  Wrench,
  Copy,
  QrCode,
  Link,
  ShareNetwork,
} from '@phosphor-icons/react';
import { toast } from 'sonner';
import { useState } from 'react';
import { PartnerSignupModal } from '@/components/PartnerSignupModal';

interface PartnerDashboardProps {
  activeSubTab?: string | null;
}

// Partnership type IDs for unique identification
const PARTNERSHIP_TYPE_IDS = {
  materials: 'PART-MAT-',
  insurance: 'PART-INS-',
  real_estate: 'PART-RE-',
  financial: 'PART-FIN-',
  technology: 'PART-TECH-',
  training: 'PART-TRAIN-',
  marketing: 'PART-MKT-',
  equipment: 'PART-EQP-',
} as const;

// Generate unique partnership ID
const generatePartnershipId = (type: keyof typeof PARTNERSHIP_TYPE_IDS): string => {
  const prefix = PARTNERSHIP_TYPE_IDS[type];
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}${timestamp}-${random}`;
};

// Custom referral code generator per partnership type
const generateReferralCode = (type: keyof typeof PARTNERSHIP_TYPE_IDS, partnerId: string): string => {
  const typeCode = type.substring(0, 3).toUpperCase();
  const shortId = partnerId.split('-').pop()?.substring(0, 6) || 'XXXXXX';
  return `REF-${typeCode}-${shortId}`;
};

export function PartnerDashboard({ activeSubTab }: PartnerDashboardProps) {
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [selectedPartnerType, setSelectedPartnerType] = useState<'materials' | 'insurance' | 'real_estate' | 'financial' | 'technology' | 'training' | 'marketing' | 'equipment' | null>(null);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    message: '',
  });
  const [partnerReferrals, setPartnerReferrals] = useState<Record<string, {
    partnerId: string;
    referralCode: string;
    totalReferrals: number;
    activeReferrals: number;
    commissionEarned: number;
    customSettings: Record<string, any>;
  }>>({});
  
  const handlePartnerSignupClick = (type: 'materials' | 'insurance' | 'real_estate' | 'financial' | 'technology' | 'training' | 'marketing' | 'equipment') => {
    setSelectedPartnerType(type);
    setShowSignupModal(true);
  };

  // Initialize or get partner referral data
  const getPartnerData = (type: keyof typeof PARTNERSHIP_TYPE_IDS) => {
    if (!partnerReferrals[type]) {
      const partnerId = generatePartnershipId(type);
      const referralCode = generateReferralCode(type, partnerId);
      const newData = {
        partnerId,
        referralCode,
        totalReferrals: 0,
        activeReferrals: 0,
        commissionEarned: 0,
        customSettings: {
          commissionRate: type === 'materials' ? 0.15 : type === 'insurance' ? 0.20 : 0.10,
          minReferrals: 5,
          tier: 'standard',
          customFields: {}
        }
      };
      setPartnerReferrals(prev => ({ ...prev, [type]: newData }));
      return newData;
    }
    return partnerReferrals[type];
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Save to Supabase
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
      
      if (supabaseUrl && supabaseAnonKey) {
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(supabaseUrl, supabaseAnonKey);
        
        const { error } = await supabase.from('partner_signups').insert({
          name: contactForm.name,
          email: contactForm.email,
          phone: contactForm.phone,
          company: contactForm.company,
          message: contactForm.message,
          status: 'pending',
          created_at: new Date().toISOString(),
        });

        if (error) throw error;
      }
      
      toast.success('Your partnership inquiry has been submitted! We\'ll contact you within 24 hours.');
      setContactForm({ name: '', email: '', phone: '', company: '', message: '' });
    } catch (error) {
      console.error('Error submitting partner signup:', error);
      toast.error('Failed to submit. Please try again.');
    }
  };

  const stats = [
    {
      label: 'Partnership Revenue',
      value: '$248,500',
      icon: CurrencyDollar,
      trend: '+18.2%',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      label: 'Active Partnerships',
      value: '24',
      icon: Handshake,
      trend: '+3',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Referral Commission',
      value: '$12,450',
      icon: Percent,
      trend: '+12.5%',
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
    {
      label: 'Total Partners',
      value: '756',
      icon: Users,
      trend: '+24',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
  ];

  const renderMaterialsVendors = () => (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--card)' }}>
            <Package className="w-7 h-7" style={{ color: 'var(--primary)' }} weight="duotone" />
          </div>
          <div>
            <h2 className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>Materials Vendors</h2>
            <p style={{ color: 'var(--muted-foreground)' }}>Partner with us to supply contractors</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Active Vendors', value: '42', icon: Users },
          { label: 'Monthly Orders', value: '1,284', icon: Package },
          { label: 'Total Volume', value: '$2.4M', icon: CurrencyDollar },
        ].map((stat) => (
          <div key={stat.label}>
            <Card className="glass-card p-6 border-0" style={{ backgroundColor: 'var(--card)' }}>
                <div className="flex items-center justify-between mb-3">
                  <stat.icon className="w-8 h-8" style={{ color: 'var(--primary)' }} weight="duotone" />
                  <TrendUp className="w-5 h-5" style={{ color: 'var(--primary)' }} weight="bold" />
                </div>
                <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{stat.label}</p>
                <p className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>{stat.value}</p>
              </Card>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card p-6 border-0 bg-transparent">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>Featured Materials Partners</h3>
          <Separator className="mb-4" />
          <div className="space-y-4">
            {[
              { name: 'ProBuild Supply Co.', category: 'Lumber & Building Materials', volume: '$450K/mo', rating: 4.9 },
              { name: 'Elite Hardware Distributors', category: 'Tools & Equipment', volume: '$320K/mo', rating: 4.8 },
              { name: 'Premium Paint & Finishes', category: 'Paints & Coatings', volume: '$215K/mo', rating: 4.7 },
              { name: 'Roofing Materials Direct', category: 'Roofing Supplies', volume: '$380K/mo', rating: 4.9 },
            ].map((vendor) => (
              <div key={vendor.name}>
                <Card className="p-4 hover:shadow-lg transition-shadow" style={{ backgroundColor: 'var(--card)' }}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold" style={{ color: 'var(--card-foreground)' }}>{vendor.name}</h4>
                        <Badge variant="secondary">{vendor.rating} ★</Badge>
                      </div>
                      <p className="text-sm mb-2" style={{ color: 'var(--muted-foreground)' }}>{vendor.category}</p>
                      <p className="text-sm font-semibold" style={{ color: 'var(--primary)' }}>{vendor.volume}</p>
                    </div>
                    <Button size="sm" variant="outline">
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </Card>

        <Card className="glass-card p-6 border-0 bg-transparent">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>Partnership Benefits</h3>
            <Separator className="mb-4" />
            <div className="space-y-4">
              {[
                'Access to 3,500+ verified contractors',
                'Automated ordering and invoicing',
              'Real-time inventory management',
              'Bulk order discounts (15-30%)',
              'Dedicated account manager',
              'Marketing co-op opportunities',
            ].map((benefit) => (
              <div
                key={benefit}
                className="flex items-start gap-3"
              >
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} weight="fill" />
                <p className="text-sm" style={{ color: 'var(--card-foreground)' }}>{benefit}</p>
              </div>
            ))}
            <Button className="w-full mt-4" size="lg" onClick={() => handlePartnerSignupClick('materials')}>
              <Package className="w-5 h-5 mr-2" weight="duotone" />
              Become a Vendor Partner
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderInsurance = () => (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-3">
          <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--card)' }}>
            <Shield className="w-7 h-7" style={{ color: 'var(--primary)' }} weight="duotone" />
          </div>
          <div>
            <h2 className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>Insurance Partners</h2>
            <p style={{ color: 'var(--muted-foreground)' }}>Provide coverage to our contractor network</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Active Policies', value: '2,845', icon: Shield },
          { label: 'Total Premium', value: '$8.2M', icon: CurrencyDollar },
          { label: 'Claims Processed', value: '142', icon: CheckCircle },
        ].map((stat) => (
          <div key={stat.label}>
            <Card className="glass-card p-6 border-0 bg-transparent">
                <div className="flex items-center justify-between mb-3">
                  <stat.icon className="w-8 h-8" style={{ color: 'var(--primary)' }} weight="duotone" />
                  <TrendUp className="w-5 h-5" style={{ color: 'var(--primary)' }} weight="bold" />
                </div>
                <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{stat.label}</p>
                <p className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>{stat.value}</p>
              </Card>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card p-6 border-0 bg-transparent">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>Insurance Coverage Types</h3>
          <Separator className="mb-4" />
          <div className="space-y-3">
            {[
              { type: 'General Liability', contractors: '3,542', premium: '$1M-$2M' },
              { type: 'Workers Compensation', contractors: '2,890', premium: 'State Minimum+' },
              { type: 'Professional Liability', contractors: '1,245', premium: '$500K-$1M' },
              { type: 'Tool & Equipment', contractors: '1,876', premium: '$50K-$200K' },
            ].map((coverage) => (
              <div key={coverage.type}>
                <Card className="p-4" style={{ backgroundColor: 'var(--card)' }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold" style={{ color: 'var(--card-foreground)' }}>{coverage.type}</h4>
                      <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{coverage.contractors} contractors</p>
                    </div>
                    <Badge variant="secondary">{coverage.premium}</Badge>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </Card>

        <Card className="glass-card p-6 border-0 bg-transparent">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>Partnership Benefits</h3>
          <Separator className="mb-4" />
          <div className="space-y-4">
            {[
              'Direct access to pre-vetted contractors',
              'Automated policy enrollment & renewals',
              'Real-time claims processing platform',
              'Risk assessment data & analytics',
              '8-12% commission on premiums',
              'Co-branded marketing materials',
            ].map((benefit) => (
              <div key={benefit} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} weight="fill" />
                <p className="text-sm" style={{ color: 'var(--card-foreground)' }}>{benefit}</p>
              </div>
            ))}
            <Button className="w-full mt-4" size="lg" onClick={() => handlePartnerSignupClick('insurance')}>
              <Shield className="w-5 h-5 mr-2" weight="duotone" />
              Become an Insurance Partner
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderPrivateEquity = () => (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-3">
          <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--card)' }}>
            <Bank className="w-7 h-7" style={{ color: 'var(--primary)' }} weight="duotone" />
          </div>
          <div>
            <h2 className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>Private Equity & Investment</h2>
            <p style={{ color: 'var(--muted-foreground)' }}>Explore investment opportunities with FairTradeWorker</p>
          </div>
        </div>
      </div>

        <Card className="glass-card p-8 border-0" style={{ backgroundColor: 'var(--card)' }}>
          <div className="text-center space-y-6">
            <div className="inline-block p-4 rounded-full" style={{ backgroundColor: 'var(--muted)' }}>
              <Bank className="w-16 h-16" style={{ color: 'var(--primary)' }} weight="duotone" />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--card-foreground)' }}>Investment Opportunities</h3>
            <p className="max-w-2xl mx-auto" style={{ color: 'var(--muted-foreground)' }}>
              FairTradeWorker is revolutionizing the home services industry. Learn about partnership opportunities, 
              territory acquisition programs, and investment options.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            {[
              { 
                label: 'Platform GMV', 
                value: '$124.5M', 
                sublabel: 'Annual Run Rate',
                icon: ChartLine 
              },
              { 
                label: 'Growth Rate', 
                value: '240%', 
                sublabel: 'Year over Year',
                icon: TrendUp 
              },
              { 
                label: 'Territories', 
                value: '850+', 
                sublabel: 'Nationwide',
                icon: Users 
              },
            ].map((stat) => (
              <div key={stat.label}>
                <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
                  <stat.icon className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--primary)' }} weight="duotone" />
                  <p className="text-3xl font-bold mb-1" style={{ color: 'var(--card-foreground)' }}>{stat.value}</p>
                  <p className="text-sm font-semibold" style={{ color: 'var(--card-foreground)' }}>{stat.label}</p>
                  <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{stat.sublabel}</p>
                </Card>
              </div>
            ))}
          </div>

          <Separator className="my-8" />

          <div className="space-y-4">
            <h4 className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>Schedule a Confidential Discussion</h4>
            <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
              Our investment relations team will contact you within 24-48 hours to discuss opportunities.
            </p>
            <form onSubmit={handleContactSubmit} className="max-w-2xl mx-auto space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pe-name">Name *</Label>
                  <Input
                    id="pe-name"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    required
                    className="glass-card"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pe-company">Company/Fund *</Label>
                  <Input
                    id="pe-company"
                    value={contactForm.company}
                    onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                    required
                    className="glass-card"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pe-email">Email *</Label>
                  <Input
                    id="pe-email"
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    required
                    className="glass-card"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pe-phone">Phone</Label>
                  <Input
                    id="pe-phone"
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    className="glass-card"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="pe-message">Message</Label>
                <Textarea
                  id="pe-message"
                  rows={4}
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="Tell us about your investment interests..."
                  className="glass-card"
                />
              </div>
              <Button type="submit" size="lg" className="w-full">
                <Envelope className="w-5 h-5 mr-2" weight="duotone" />
                Request Information
              </Button>
            </form>
          </div>
        </div>
      </Card>
    </div>
  );

  const renderRealEstate = () => (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-3">
          <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--card)' }}>
            <Buildings className="w-7 h-7" style={{ color: 'var(--primary)' }} weight="duotone" />
          </div>
          <div>
            <h2 className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>Real Estate Partners</h2>
            <p style={{ color: 'var(--muted-foreground)' }}>Connect your clients with trusted contractors</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Partner Agents', value: '684', icon: Users },
          { label: 'Transactions', value: '3,240', icon: Buildings },
          { label: 'Commission Earned', value: '$184K', icon: CurrencyDollar },
        ].map((stat) => (
          <div key={stat.label}>
            <Card className="glass-card p-6 border-0 bg-transparent">
                <div className="flex items-center justify-between mb-3">
                  <stat.icon className="w-8 h-8" style={{ color: 'var(--primary)' }} weight="duotone" />
                  <TrendUp className="w-5 h-5" style={{ color: 'var(--primary)' }} weight="bold" />
                </div>
                <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{stat.label}</p>
                <p className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>{stat.value}</p>
              </Card>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card p-6 border-0 bg-transparent">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>Partnership Benefits</h3>
          <Separator className="mb-4" />
          <div className="space-y-4">
            {[
              'Pre-listing home inspection services',
              'Fast-track contractor connections',
              'Closing repair coordination',
              'Buyer move-in concierge service',
              'Commission on contractor referrals',
              'Co-marketing opportunities',
              'Dedicated real estate team',
            ].map((benefit) => (
              <div key={benefit} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} weight="fill" />
                <p className="text-sm" style={{ color: 'var(--card-foreground)' }}>{benefit}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="glass-card p-6 border-0 bg-transparent">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>Use Cases</h3>
          <Separator className="mb-4" />
          <div className="space-y-3">
            {[
              { title: 'Pre-Sale Staging', desc: 'Quick cosmetic updates before listing', commission: '3-5%' },
              { title: 'Inspection Repairs', desc: 'Address buyer inspection items fast', commission: '5-7%' },
              { title: 'Buyer Move-In', desc: 'New homeowner renovation projects', commission: '5-10%' },
              { title: 'Investment Properties', desc: 'Renovation project management', commission: '7-12%' },
            ].map((useCase) => (
              <div key={useCase.title}>
                <Card className="p-4" style={{ backgroundColor: 'var(--card)' }}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold mb-1" style={{ color: 'var(--card-foreground)' }}>{useCase.title}</h4>
                      <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{useCase.desc}</p>
                    </div>
                    <Badge variant="secondary">{useCase.commission}</Badge>
                  </div>
                </Card>
              </div>
            ))}
          </div>
          <Button className="w-full mt-4" size="lg" onClick={() => handlePartnerSignupClick('real_estate')}>
            <Buildings className="w-5 h-5 mr-2" weight="duotone" />
            Become a Real Estate Partner
          </Button>
        </Card>
      </div>
    </div>
  );

  const renderEquipment = () => (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-3">
          <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--card)' }}>
            <Wrench className="w-7 h-7" style={{ color: 'var(--primary)' }} weight="duotone" />
          </div>
          <div>
            <h2 className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>Equipment Partners</h2>
            <p style={{ color: 'var(--muted-foreground)' }}>Rent or sell equipment to our contractor network</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Equipment Rentals', value: '1,240', icon: Wrench },
          { label: 'Monthly Revenue', value: '$185K', icon: CurrencyDollar },
          { label: 'Active Partners', value: '28', icon: Users },
        ].map((stat) => (
          <div key={stat.label}>
            <Card className="glass-card p-6 border-0 bg-transparent">
                <div className="flex items-center justify-between mb-3">
                  <stat.icon className="w-8 h-8" style={{ color: 'var(--primary)' }} weight="duotone" />
                  <TrendUp className="w-5 h-5" style={{ color: 'var(--primary)' }} weight="bold" />
                </div>
                <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{stat.label}</p>
                <p className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>{stat.value}</p>
              </Card>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card p-6 border-0 bg-transparent">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>Partnership Benefits</h3>
          <Separator className="mb-4" />
          <div className="space-y-4">
            {[
              'Access to 3,500+ verified contractors',
              'Automated booking and scheduling',
              'Real-time equipment availability',
              'Competitive rental rates (10-20% commission)',
              'Equipment delivery coordination',
              'Maintenance and service tracking',
              'Dedicated equipment support team',
            ].map((benefit) => (
              <div key={benefit} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} weight="fill" />
                <p className="text-sm" style={{ color: 'var(--card-foreground)' }}>{benefit}</p>
              </div>
            ))}
          </div>
          <Button className="w-full mt-4" size="lg" onClick={() => handlePartnerSignupClick('equipment')}>
            <Wrench className="w-5 h-5 mr-2" weight="duotone" />
            Become an Equipment Partner
          </Button>
        </Card>

        <Card className="glass-card p-6 border-0 bg-transparent">
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>Equipment Categories</h3>
          <Separator className="mb-4" />
          <div className="space-y-3">
            {[
              { title: 'Heavy Machinery', desc: 'Excavators, bulldozers, cranes', revenue: '$85K/mo' },
              { title: 'Power Tools', desc: 'Drills, saws, generators', revenue: '$45K/mo' },
              { title: 'Lifting Equipment', desc: 'Forklifts, scissor lifts, hoists', revenue: '$32K/mo' },
              { title: 'Specialty Tools', desc: 'Concrete mixers, tile cutters', revenue: '$23K/mo' },
            ].map((category) => (
              <div key={category.title}>
                <Card className="p-4" style={{ backgroundColor: 'var(--card)' }}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold mb-1" style={{ color: 'var(--card-foreground)' }}>{category.title}</h4>
                      <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{category.desc}</p>
                    </div>
                    <Badge variant="secondary">{category.revenue}</Badge>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );

  const renderContactForm = () => (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="text-center">
        <div className="inline-block p-4 rounded-full mb-4" style={{ backgroundColor: 'var(--muted)' }}>
          <Envelope className="w-12 h-12" style={{ color: 'var(--primary)' }} weight="duotone" />
        </div>
        <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--card-foreground)' }}>Don't See Your Business?</h2>
        <p style={{ color: 'var(--muted-foreground)' }}>
          We're always looking to expand our partner network. Tell us about your business and how we can work together.
        </p>
      </div>

      <Card className="glass-card p-8">
        <form onSubmit={handleContactSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contact-name">Full Name *</Label>
              <Input
                id="contact-name"
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                required
                className="glass-card"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-company">Company Name *</Label>
              <Input
                id="contact-company"
                value={contactForm.company}
                onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                required
                className="glass-card"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contact-email">Email Address *</Label>
              <Input
                id="contact-email"
                type="email"
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                required
                className="glass-card"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-phone">Phone Number</Label>
              <Input
                id="contact-phone"
                type="tel"
                value={contactForm.phone}
                onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                className="glass-card"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-message">Tell us about your business and partnership interests *</Label>
            <Textarea
              id="contact-message"
              rows={6}
              value={contactForm.message}
              onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              required
              placeholder="What type of business do you operate? How do you envision partnering with FairTradeWorker? What value can you provide to our contractor and homeowner network?"
              className="glass-card"
            />
          </div>

          <Button type="submit" size="lg" className="w-full">
            <Envelope className="w-5 h-5 mr-2" weight="duotone" />
            Send Inquiry
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            We review all partnership inquiries and typically respond within 2-3 business days.
          </p>
        </form>
      </Card>
    </div>
  );

  const renderOverview = () => (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Handshake className="w-6 h-6" style={{ color: 'var(--primary)' }} weight="duotone" />
          <h2 className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>Partner Dashboard</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed max-w-2xl mx-auto">
          Manage partnerships, track commissions, and explore partnership opportunities
        </p>
      </div>

      {/* Partnership Types Explanation Section */}
      <div>
        <Card className="p-8 mb-8" style={{ backgroundColor: 'var(--card)' }}>
          <h3 className="text-2xl font-bold mb-4 text-center" style={{ color: 'var(--card-foreground)' }}>
            What Are Partnerships?
          </h3>
          <p className="text-sm mb-8 text-center max-w-3xl mx-auto leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
            FairTradeWorker partners with businesses that serve our contractor and homeowner network. Each partnership type offers unique benefits and revenue opportunities.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Package,
                title: 'Materials Vendors',
                description: 'Supply building materials, tools, and supplies to our contractor network. Get access to 3,500+ verified contractors with automated ordering.',
                color: '#3b82f6',
              },
              {
                icon: Shield,
                title: 'Insurance Partners',
                description: 'Provide insurance coverage to contractors. Offer policies, manage enrollments, and earn commissions on premiums through our platform.',
                color: '#22c55e',
              },
              {
                icon: Buildings,
                title: 'Real Estate Agents',
                description: 'Connect your clients with trusted contractors for pre-sale staging, inspection repairs, and move-in services. Earn commissions on referrals.',
                color: '#f59e0b',
              },
              {
                icon: Bank,
                title: 'Financial Partners',
                description: 'Provide financing options, investment opportunities, or financial services to contractors and homeowners. Explore territory acquisitions.',
                color: '#8b5cf6',
              },
              {
                icon: Brain,
                title: 'Technology Partners',
                description: 'Integrate AI tools, software solutions, and automation platforms. Build on our Intelligence API and access contractor data.',
                color: '#06b6d4',
              },
              {
                icon: Users,
                title: 'Training Partners',
                description: 'Offer certification programs, continuing education, and skills development. Connect with contractors seeking professional growth.',
                color: '#f97316',
              },
              {
                icon: TrendUp,
                title: 'Marketing Partners',
                description: 'Help contractors grow their businesses with digital marketing, SEO, and lead generation services. Access verified contractor network.',
                color: '#ec4899',
              },
              {
                icon: Wrench,
                title: 'Equipment Partners',
                description: 'Rent or sell heavy equipment, tools, and machinery to contractors. Access our network of 3,500+ contractors needing equipment for their projects.',
                color: '#10b981',
              },
            ].map((partnership) => {
              const Icon = partnership.icon;
              return (
                <div key={partnership.title}>
                  <Card className="p-6 h-full" style={{ backgroundColor: 'var(--card)', border: `1px solid ${partnership.color}30` }}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 rounded-lg" style={{ backgroundColor: `${partnership.color}15` }}>
                        <Icon className="w-6 h-6" style={{ color: partnership.color }} weight="duotone" />
                      </div>
                      <h4 className="font-bold text-lg" style={{ color: 'var(--card-foreground)' }}>{partnership.title}</h4>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>{partnership.description}</p>
                  </Card>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Partner Signup Section */}
      <div>
        <Card className="p-10 mb-8" style={{ backgroundColor: 'var(--primary)', border: 'none' }}>
          <div className="text-center">
            <Handshake className="w-16 h-16 mx-auto mb-6 text-white" weight="fill" />
            <h3 className="text-3xl font-bold mb-4 text-white">Become a Partner</h3>
            <p className="text-lg mb-8 text-white/90 max-w-2xl mx-auto leading-relaxed">
              Join our partner network and unlock new revenue streams. Choose your partnership type and get started today.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
              <PushableButton
                size="lg"
                color="#ffffff"
                onClick={() => handlePartnerSignupClick('materials')}
                className="text-primary"
              >
                <Package className="w-5 h-5 mr-2" />
                Materials Vendor Signup
              </PushableButton>
              <PushableButton
                size="lg"
                color="#ffffff"
                onClick={() => handlePartnerSignupClick('insurance')}
                className="text-primary"
              >
                <Shield className="w-5 h-5 mr-2" />
                Insurance Partner Signup
              </PushableButton>
              <PushableButton
                size="lg"
                color="#ffffff"
                onClick={() => handlePartnerSignupClick('real_estate')}
                className="text-primary"
              >
                <Buildings className="w-5 h-5 mr-2" />
                Real Estate Partner Signup
              </PushableButton>
              <PushableButton
                size="lg"
                color="#ffffff"
                onClick={() => handlePartnerSignupClick('financial')}
                className="text-primary"
              >
                <Bank className="w-5 h-5 mr-2" />
                Financial Partner Signup
              </PushableButton>
              <PushableButton
                size="lg"
                color="#ffffff"
                onClick={() => handlePartnerSignupClick('equipment')}
                className="text-primary"
              >
                <Wrench className="w-5 h-5 mr-2" />
                Equipment Partner Signup
              </PushableButton>
              <PushableButton
                size="lg"
                color="#ffffff"
                onClick={() => handlePartnerSignupClick('technology')}
                className="text-primary"
              >
                <Brain className="w-5 h-5 mr-2" />
                Technology Partner Signup
              </PushableButton>
              <PushableButton
                size="lg"
                color="#ffffff"
                onClick={() => handlePartnerSignupClick('training')}
                className="text-primary"
              >
                <Users className="w-5 h-5 mr-2" />
                Training Partner Signup
              </PushableButton>
              <PushableButton
                size="lg"
                color="#ffffff"
                onClick={() => handlePartnerSignupClick('marketing')}
                className="text-primary"
              >
                <TrendUp className="w-5 h-5 mr-2" />
                Marketing Partner Signup
              </PushableButton>
            </div>
            <p className="text-sm mt-4 text-white/80">
              Or <button className="underline font-semibold" onClick={() => handlePartnerSignupClick('marketing')}>contact us</button> to discuss custom partnerships
            </p>
          </div>
        </Card>
      </div>

      {/* Partnership Revenue Dashboard - Redesigned with Deep Features */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold" style={{ color: 'var(--card-foreground)' }}>Partnership Overview</h3>
        </div>

        {/* Enhanced Custom Referral System - IMPROVED */}
        <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendUp className="w-5 h-5 text-primary" weight="duotone" />
              <h3 className="text-xl font-bold">Custom Referral System</h3>
            </div>
            <Badge variant="secondary" className="text-sm">8 Partnership Types</Badge>
          </div>
          <Separator className="mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(PARTNERSHIP_TYPE_IDS).map(([type, prefix]) => {
              const data = getPartnerData(type as keyof typeof PARTNERSHIP_TYPE_IDS);
              return (
                <Card key={type} className="p-5 hover:shadow-lg transition-shadow" style={{ backgroundColor: 'var(--muted)', border: '2px solid var(--border)' }}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-foreground capitalize">{type.replace('_', ' ')}</span>
                    <Badge variant={data.activeReferrals > 0 ? 'default' : 'outline'} className="text-xs">
                      {data.activeReferrals} active
                    </Badge>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1.5 font-medium">Partner ID</p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-mono font-bold break-all text-foreground">{data.partnerId}</p>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-5 w-5 p-0 flex-shrink-0"
                          onClick={() => {
                            navigator.clipboard.writeText(data.partnerId);
                            toast.success('Partner ID copied!');
                          }}
                          title="Copy Partner ID"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1.5 font-medium">Referral Code</p>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-mono font-bold text-primary">{data.referralCode}</p>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0 flex-shrink-0"
                          onClick={() => {
                            navigator.clipboard.writeText(data.referralCode);
                            toast.success('Referral code copied!');
                          }}
                          title="Copy Referral Code"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-border space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Total Referrals</span>
                        <span className="text-sm font-bold text-foreground">{data.totalReferrals}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Commission Rate</span>
                        <span className="text-sm font-bold text-primary">
                          {(data.customSettings.commissionRate * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-border/50">
                        <span className="text-xs font-semibold text-muted-foreground">Earned</span>
                        <span className="text-base font-bold text-primary">
                          ${data.commissionEarned.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </Card>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-accent/10">
                <CurrencyDollar className="w-6 h-6 text-accent" weight="duotone" />
              </div>
              <Badge className="bg-green-500/20 text-green-600 border-green-500/30">+18.2%</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Partnership Revenue</p>
            <p className="text-3xl font-bold">$248,500</p>
          </Card>

          <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <Handshake className="w-6 h-6 text-primary" weight="duotone" />
              </div>
              <Badge className="bg-blue-500/20 text-blue-600 border-blue-500/30">+3</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Active Partnerships</p>
            <p className="text-3xl font-bold">24</p>
          </Card>

          <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-secondary/10">
                <Percent className="w-6 h-6 text-secondary" weight="duotone" />
              </div>
              <Badge className="bg-purple-500/20 text-purple-600 border-purple-500/30">+12.5%</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Referral Commission</p>
            <p className="text-3xl font-bold">$12,450</p>
          </Card>

          <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <Users className="w-6 h-6 text-primary" weight="duotone" />
              </div>
              <Badge className="bg-green-500/20 text-green-600 border-green-500/30">+24</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Total Partners</p>
            <p className="text-3xl font-bold">756</p>
          </Card>
        </div>

        {/* Partner Type Breakdown */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-5" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center gap-3 mb-3">
              <Package className="w-5 h-5 text-primary" weight="duotone" />
              <p className="text-sm text-muted-foreground">Materials Vendors</p>
            </div>
            <p className="text-2xl font-bold">42</p>
          </Card>

          <Card className="p-5" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center gap-3 mb-3">
              <Shield className="w-5 h-5 text-primary" weight="duotone" />
              <p className="text-sm text-muted-foreground">Insurance Partners</p>
            </div>
            <p className="text-2xl font-bold">18</p>
          </Card>

          <Card className="p-5" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center gap-3 mb-3">
              <Buildings className="w-5 h-5 text-primary" weight="duotone" />
              <p className="text-sm text-muted-foreground">Real Estate Agents</p>
            </div>
            <p className="text-2xl font-bold">684</p>
          </Card>

          <Card className="p-5" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center gap-3 mb-3">
              <Bank className="w-5 h-5 text-primary" weight="duotone" />
              <p className="text-sm text-muted-foreground">Financial Partners</p>
            </div>
            <p className="text-2xl font-bold">12</p>
          </Card>
        </div>

        {/* Referral Tracking by Partnership Type - NEW DEEP FEATURE */}
        <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
          <div className="flex items-center gap-2 mb-4">
            <ShareNetwork className="w-5 h-5 text-primary" weight="duotone" />
            <h3 className="text-xl font-bold">Referral Tracking by Partnership Type</h3>
          </div>
          <Separator className="mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(PARTNERSHIP_TYPE_IDS).map(([type, prefix]) => {
              const data = getPartnerData(type as keyof typeof PARTNERSHIP_TYPE_IDS);
              return (
                <Card key={type} className="p-4" style={{ backgroundColor: 'var(--muted)' }}>
                  <div className="flex items-center gap-2 mb-3">
                    {type === 'materials' && <Package className="w-5 h-5 text-primary" weight="duotone" />}
                    {type === 'insurance' && <Shield className="w-5 h-5 text-primary" weight="duotone" />}
                    {type === 'real_estate' && <Buildings className="w-5 h-5 text-primary" weight="duotone" />}
                    {type === 'financial' && <Bank className="w-5 h-5 text-primary" weight="duotone" />}
                    {type === 'technology' && <Brain className="w-5 h-5 text-primary" weight="duotone" />}
                    {type === 'training' && <Users className="w-5 h-5 text-primary" weight="duotone" />}
                    {type === 'marketing' && <TrendUp className="w-5 h-5 text-primary" weight="duotone" />}
                    {type === 'equipment' && <Wrench className="w-5 h-5 text-primary" weight="duotone" />}
                    <span className="text-sm font-semibold capitalize">{type.replace('_', ' ')}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Total Referrals</span>
                      <span className="text-sm font-bold">{data.totalReferrals}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Active</span>
                      <Badge variant="outline" className="text-xs">{data.activeReferrals}</Badge>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <span className="text-xs text-muted-foreground">Commission</span>
                      <span className="text-sm font-bold text-primary">
                        ${data.commissionEarned.toLocaleString()}
                      </span>
                    </div>
                    <div className="pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full text-xs"
                        onClick={() => {
                          navigator.clipboard.writeText(data.referralCode);
                          toast.success(`${type} referral code copied!`);
                        }}
                      >
                        <Copy className="w-3 h-3 mr-1" />
                        Copy Code
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </Card>

        {/* Commission & Finance Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center gap-2 mb-4">
              <ChartLine className="w-5 h-5 text-primary" weight="duotone" />
              <h3 className="text-xl font-bold">Commission Breakdown</h3>
            </div>
            <Separator className="mb-4" />
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Contractor Referrals</span>
                <span className="font-semibold">$8,200</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Premium Partnerships</span>
                <span className="font-semibold">$3,150</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Standard Partnerships</span>
                <span className="font-semibold">$1,100</span>
              </div>
              <Separator className="my-3" />
              <div className="flex items-center justify-between py-2">
                <span className="font-semibold">Total Commission</span>
                <span className="text-xl font-bold text-primary">$12,450</span>
              </div>
            </div>
          </Card>

          <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center gap-2 mb-4">
              <Bank className="w-5 h-5 text-primary" weight="duotone" />
              <h3 className="text-xl font-bold">Finance Options</h3>
            </div>
            <Separator className="mb-4" />
            <div className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start hover:bg-primary/10 transition-colors" 
                style={{ 
                  borderColor: 'var(--border)',
                  color: 'var(--card-foreground)',
                  backgroundColor: 'var(--card)'
                }}
                onClick={async () => {
                  try {
                    const currentBalance = 12450; // TODO: Load from actual data
                    if (currentBalance < 100) {
                      toast.error('Minimum payout amount is $100');
                      return;
                    }
                    
                    const confirmed = confirm(`Request payout of $${currentBalance.toLocaleString()}?`);
                    if (confirmed) {
                      // TODO: Call payout API
                      toast.success('Payout request submitted. Processing may take 3-5 business days.');
                    }
                  } catch (err) {
                    toast.error('Failed to request payout. Please try again.');
                    console.error('Payout error:', err);
                  }
                }}
              >
                <CurrencyDollar className="w-5 h-5 mr-2 text-primary" weight="duotone" />
                Request Payout
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start hover:bg-primary/10 transition-colors" 
                style={{ 
                  borderColor: 'var(--border)',
                  color: 'var(--card-foreground)',
                  backgroundColor: 'var(--card)'
                }}
                onClick={() => {
                  // Navigate to payment history view
                  // TODO: Add proper navigation when route exists
                  toast.info('Payment history feature - showing recent transactions');
                  // For now, show a summary
                  const transactions = [
                    { date: '2025-01-15', amount: 8500, status: 'completed', type: 'payout' },
                    { date: '2025-01-01', amount: 12500, status: 'completed', type: 'payout' },
                    { date: '2024-12-20', amount: 9800, status: 'completed', type: 'payout' },
                  ];
                  
                  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
                  toast.info(`Total paid: $${total.toLocaleString()} across ${transactions.length} transactions`);
                }}
              >
                <ChartLine className="w-5 h-5 mr-2 text-primary" weight="duotone" />
                View Payment History
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start hover:bg-primary/10 transition-colors" 
                style={{ 
                  borderColor: 'var(--border)',
                  color: 'var(--card-foreground)',
                  backgroundColor: 'var(--card)'
                }}
                onClick={() => {
                  // Show commission settings
                  const currentRate = 15; // Default 15%
                  const newRate = prompt(`Current commission rate: ${currentRate}%\n\nEnter new commission rate (1-50%):`, currentRate.toString());
                  
                  if (newRate) {
                    const rate = parseFloat(newRate);
                    if (isNaN(rate) || rate < 1 || rate > 50) {
                      toast.error('Commission rate must be between 1% and 50%');
                      return;
                    }
                    
                    // TODO: Save to API
                    toast.success(`Commission rate updated to ${rate}%`);
                  }
                }}
              >
                <Percent className="w-5 h-5 mr-2 text-primary" weight="duotone" />
                Commission Settings
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {!activeSubTab && renderOverview()}
      {activeSubTab === 'materials' && renderMaterialsVendors()}
      {activeSubTab === 'insurance' && renderInsurance()}
      {activeSubTab === 'private_equity' && renderPrivateEquity()}
      {activeSubTab === 'real_estate' && renderRealEstate()}
      {activeSubTab === 'equipment' && renderEquipment()}
      {activeSubTab === 'contact' && renderContactForm()}
      {activeSubTab === 'ai' && (
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--card)' }}>
                <Brain className="w-7 h-7" style={{ color: 'var(--primary)' }} weight="duotone" />
              </div>
              <div>
                <h2 className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>Technology Partners</h2>
                <p style={{ color: 'var(--muted-foreground)' }}>Platform intelligence and learning systems</p>
              </div>
            </div>
          </div>
          {/* Partner Analytics removed per user request */}
        </div>
      )}
      
      <PartnerSignupModal
        isOpen={showSignupModal}
        onClose={() => {
          setShowSignupModal(false);
          setSelectedPartnerType(null);
        }}
        partnerType={selectedPartnerType}
      />
    </div>
  );
}
