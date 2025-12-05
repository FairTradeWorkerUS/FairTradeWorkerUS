import { motion } from 'framer-motion';
import { 
  Sparkle, 
  TrendUp, 
  ShieldCheck, 
  Lightning,
  ArrowRight
} from '@phosphor-icons/react';
import { PushableButton } from '@/components/PushableButton';
import { Card } from '@/components/ui/card';

interface MarketplaceHeroProps {
  onBrowseServices?: () => void;
  onPostJob?: () => void;
}

export function MarketplaceHero({ onBrowseServices, onPostJob }: MarketplaceHeroProps) {
  const stats = [
    { label: 'Active Services', value: '2,500+', icon: Sparkle },
    { label: 'Pre-registered Contractors', value: '1,200+', icon: TrendUp },
    { label: 'Verified Pros', value: '850+', icon: ShieldCheck },
  ];

  const features = [
    {
      icon: Lightning,
      title: 'Instant Matching',
      description: 'Smart matching finds the perfect service provider for your needs',
    },
    {
      icon: ShieldCheck,
      title: 'Verified Professionals',
      description: 'All service providers are background checked and verified',
    },
    {
      icon: TrendUp,
      title: 'Transparent Pricing',
      description: 'See upfront pricing with no hidden fees or surprises',
    },
  ];

  return (
    <div className="space-y-4 mb-4">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className="text-center px-4 py-8 md:py-12 relative overflow-hidden rounded-2xl"
        style={{
          minHeight: '500px',
        }}
      >
        {/* Background Image */}
        <img
          src="/hero-background.png"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ zIndex: 0 }}
        />
        {/* Overlay for better text readability - minimal overlay to show background image */}
        <div className="absolute inset-0 bg-white/10 dark:bg-gray-900/10" style={{ zIndex: 1 }} />
        
        {/* Content with relative positioning */}
        <div className="relative z-10">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 25 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 backdrop-blur-md bg-white/80 dark:bg-gray-900/80 border border-gray-200/50 dark:border-gray-700/50"
        >
          <Sparkle className="w-4 h-4" style={{ color: '#1a56db' }} weight="regular" />
          <span className="text-sm font-medium">Welcome to FairTradeWorker</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 25 }}
          className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4 text-foreground"
        >
          Find Perfect Services
          <br />
          In Minutes
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 300, damping: 25 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-6"
        >
          Connect with verified service professionals, get instant quotes, and book with confidence
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 300, damping: 25 }}
          className="flex flex-col sm:flex-row gap-4 justify-center px-4"
        >
          <PushableButton 
            size="lg" 
            onClick={() => onBrowseServices?.()} 
            color="#008bf8"
            className="w-full sm:w-auto"
          >
            <span className="text-gray-900">Browse Services</span>
            <ArrowRight className="ml-2 w-5 h-5 text-gray-900" weight="regular" />
          </PushableButton>
          <PushableButton 
            size="lg" 
            onClick={() => onPostJob?.()} 
            color="#ffffff"
            className="w-full sm:w-auto border-2 border-primary"
          >
            <span className="text-gray-700">Post a Job</span>
          </PushableButton>
        </motion.div>
        </div>
      </motion.div>

      {/* Stats Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, type: "spring", stiffness: 300, damping: 25 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 px-4"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 + index * 0.1, type: "spring", stiffness: 300, damping: 25 }}
            whileHover={{ y: -2, transition: { type: "spring", stiffness: 400, damping: 25 } }}
          >
            <Card className="backdrop-blur-md bg-white/80 dark:bg-gray-900/80 border border-gray-200/50 dark:border-gray-700/50 rounded-2xl p-6 text-center">
              <stat.icon 
                className="w-8 h-8 mx-auto mb-3" 
                style={{ color: '#1a56db' }}
                weight="regular" 
              />
              <p className="text-3xl font-bold mb-1 text-foreground">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Features Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, type: "spring", stiffness: 300, damping: 25 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 px-4"
      >
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 + index * 0.1, type: "spring", stiffness: 300, damping: 25 }}
            whileHover={{ y: -4, transition: { type: "spring", stiffness: 400, damping: 25 } }}
          >
            <Card className="backdrop-blur-md bg-white/80 dark:bg-gray-900/80 border border-gray-200/50 dark:border-gray-700/50 rounded-2xl p-6 md:p-8 h-full">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mb-4">
                <feature.icon 
                  className="w-6 h-6" 
                  style={{ color: '#1a56db' }}
                  weight="regular" 
                />
              </div>
              <h3 className="text-xl font-bold mb-2 text-foreground">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
