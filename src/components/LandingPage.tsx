import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  MagnifyingGlass,
  MapPin,
  Wrench,
  Lightning,
  PaintBrush,
  Thermometer,
  Hammer,
  Tree,
  House,
  Toolbox,
  ArrowRight,
  CheckCircle,
  Sparkle,
} from '@phosphor-icons/react';
import { PushableButton } from '@/components/PushableButton';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useTheme } from '@/lib/theme/theme-provider';

interface LandingPageProps {
  onPostJob?: () => void;
  onBrowseServices?: () => void;
  onSearch?: (query: string) => void;
}

const services = [
  {
    id: 'plumbing',
    name: 'Plumbing',
    description: 'Leaks, installations, repairs',
    price: 'From $89/hr',
    icon: Wrench,
  },
  {
    id: 'electrical',
    name: 'Electrical',
    description: 'Wiring, outlets, lighting',
    price: 'From $95/hr',
    icon: Lightning,
  },
  {
    id: 'painting',
    name: 'Painting',
    description: 'Interior & exterior',
    price: 'From $45/hr',
    icon: PaintBrush,
  },
  {
    id: 'hvac',
    name: 'HVAC',
    description: 'Heating & cooling systems',
    price: 'From $120/hr',
    icon: Thermometer,
  },
  {
    id: 'carpentry',
    name: 'Carpentry',
    description: 'Custom woodwork',
    price: 'From $65/hr',
    icon: Hammer,
  },
  {
    id: 'landscaping',
    name: 'Landscaping',
    description: 'Garden & lawn care',
    price: 'From $55/hr',
    icon: Tree,
  },
  {
    id: 'roofing',
    name: 'Roofing',
    description: 'Repairs & replacement',
    price: 'From $85/hr',
    icon: House,
  },
  {
    id: 'handyman',
    name: 'Handyman',
    description: 'General repairs',
    price: 'From $75/hr',
    icon: Toolbox,
  },
];

const stats = [
  { value: 25000, label: 'Verified Contractors', suffix: '' },
  { value: 150000, label: 'Jobs Completed', suffix: '' },
  { value: 100, label: 'Million Saved in Fees', suffix: '$' },
  { value: 98, label: '% Satisfaction Rate', suffix: '' },
];

const howItWorks = [
  {
    step: 1,
    title: 'Post Your Job',
    description: 'Describe your project with photos, video, or text. AI helps analyze your needs and match you with the right professionals.',
  },
  {
    step: 2,
    title: 'Get Matched',
    description: 'Our AI matches you with verified contractors who specialize in your type of work. Compare quotes and choose the best fit.',
  },
  {
    step: 3,
    title: 'Hire & Pay',
    description: 'Hire the best fit and pay securely through our platform. Contractors keep 100% of their earnings - no platform fees ever.',
  },
];

export function LandingPage({ onPostJob, onBrowseServices, onSearch }: LandingPageProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const vantaRef = useRef<HTMLDivElement>(null);
  const [vantaEffect, setVantaEffect] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');

  // Initialize Vanta.js background
  useEffect(() => {
    if (vantaRef.current && !vantaEffect) {
      // Load Three.js and Vanta.js via script tags
      const loadScript = (src: string): Promise<void> => {
        return new Promise((resolve, reject) => {
          if (document.querySelector(`script[src="${src}"]`)) {
            resolve();
            return;
          }
          const script = document.createElement('script');
          script.src = src;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
          document.head.appendChild(script);
        });
      };

      Promise.all([
        loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'),
        loadScript('https://cdnjs.cloudflare.com/ajax/libs/vanta/0.5.24/vanta.waves.min.js'),
      ]).then(() => {
        if (vantaRef.current && (window as any).VANTA) {
          const effect = (window as any).VANTA.WAVES({
            el: vantaRef.current,
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.00,
            minWidth: 200.00,
            scale: 1.00,
            scaleMobile: 1.00,
            color: 0x1e40af,
            shininess: 30.00,
            waveHeight: 15.00,
            waveSpeed: 0.75,
            zoom: 0.65,
          });
          setVantaEffect(effect);
        }
      }).catch((error) => {
        console.warn('Failed to load Vanta.js background:', error);
      });
    }

    return () => {
      if (vantaEffect) {
        vantaEffect.destroy?.();
      }
    };
  }, [vantaEffect]);

  // Animate counters
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !entry.target.hasAttribute('data-animated')) {
            entry.target.setAttribute('data-animated', 'true');
            const counters = entry.target.querySelectorAll('[data-count]');
            counters.forEach((counter) => {
              const target = parseInt(counter.getAttribute('data-count') || '0');
              const increment = target / 120;
              let current = 0;
              const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                  counter.textContent = target.toString();
                  clearInterval(timer);
                } else {
                  counter.textContent = Math.floor(current).toString();
                }
              }, 16.67);
            });
          }
        });
      },
      { threshold: 0.1 }
    );

    const statsSection = document.querySelector('[data-stats-section]');
    if (statsSection) {
      observer.observe(statsSection);
    }

    return () => observer.disconnect();
  }, []);

  const handleSearch = () => {
    if (onSearch && searchQuery) {
      onSearch(searchQuery);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div ref={vantaRef} className="absolute inset-0" />
        <div className="relative z-10 flex items-center justify-center h-full w-full">
          <div className="text-center text-white max-w-5xl mx-auto px-6">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-6xl md:text-8xl font-bold mb-8 leading-tight"
            >
              Zero Fees.<br />
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Fair Trade.
              </span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-2xl md:text-3xl mb-12 opacity-90 max-w-3xl mx-auto leading-relaxed"
            >
              The complete trade infrastructure platform where contractors keep 100% of their earnings and homeowners get quality work.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="flex flex-col sm:flex-row gap-6 justify-center"
            >
              <PushableButton
                onClick={() => onPostJob?.()}
                size="lg"
                color={isDark ? '#000000' : '#ffffff'}
                textColor={isDark ? '#ffffff' : '#000000'}
                className="px-10 py-5 text-xl font-semibold"
              >
                Post a Job Free
              </PushableButton>
              <PushableButton
                onClick={() => onBrowseServices?.()}
                size="lg"
                color="transparent"
                textColor="#ffffff"
                className="px-10 py-5 text-xl font-semibold border-2 border-white hover:bg-white hover:text-blue-600"
              >
                Find Contractors
              </PushableButton>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="py-16 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-900 relative -mt-20 z-10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <Card className="backdrop-blur-md bg-white/90 dark:bg-gray-900/90 border border-white/30 dark:border-gray-700/30 rounded-2xl p-8 mb-16 text-center shadow-xl">
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Find the Perfect Match</h3>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">Search for contractors or post your job in seconds</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-4xl mx-auto">
              <div className="flex-1 relative">
                <Input
                  type="text"
                  placeholder="What service do you need?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-6 py-4 text-lg pr-12"
                />
                <MagnifyingGlass className="w-6 h-6 text-gray-400 absolute right-4 top-4" />
              </div>
              <div className="flex-1 relative">
                <Input
                  type="text"
                  placeholder="Where do you need it?"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  className="w-full px-6 py-4 text-lg pr-12"
                />
                <MapPin className="w-6 h-6 text-gray-400 absolute right-4 top-4" />
              </div>
              <PushableButton
                onClick={handleSearch}
                size="lg"
                color={isDark ? '#000000' : '#ffffff'}
                textColor={isDark ? '#ffffff' : '#000000'}
                className="px-10 py-4 font-semibold"
              >
                Search
              </PushableButton>
            </div>
          </Card>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-900 relative z-10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="text-center mb-16">
            <h3 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">Popular Services</h3>
            <p className="text-2xl text-gray-600 dark:text-gray-300">Connect with verified contractors for any home project</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="cursor-pointer"
                  onClick={() => onBrowseServices?.()}
                >
                  <Card className="backdrop-blur-md bg-white/90 dark:bg-gray-900/90 border border-white/30 dark:border-gray-700/30 rounded-2xl p-8 text-center h-full transition-all duration-300 hover:shadow-2xl group">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-5">
                      <Icon className="w-8 h-8 text-white" weight="bold" />
                    </div>
                    <h4 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">{service.name}</h4>
                    <p className="text-gray-600 dark:text-gray-300 text-lg mb-4">{service.description}</p>
                    <div className="text-lg text-blue-600 dark:text-blue-400 font-semibold">{service.price}</div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-white dark:bg-gray-900 relative z-10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="text-center mb-20">
            <h3 className="text-5xl font-bold text-gray-900 dark:text-white mb-8">How FairTradeWorker Works</h3>
            <p className="text-2xl text-gray-600 dark:text-gray-300">Simple, transparent, and fair for everyone</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            {howItWorks.map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                className="text-center"
              >
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-4xl font-bold mx-auto mb-8">
                  {item.step}
                </div>
                <h4 className="text-3xl font-semibold text-gray-900 dark:text-white mb-6">{item.title}</h4>
                <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-gradient-to-r from-blue-600 to-indigo-700 relative z-10" data-stats-section>
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center text-white">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="stat-item"
              >
                <div className="text-6xl md:text-7xl font-bold mb-4" data-count={stat.value}>
                  0
                </div>
                <div className="text-2xl opacity-90">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-gray-900 to-black relative z-10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 text-center">
          <Card className="backdrop-blur-md bg-black/70 dark:bg-gray-900/70 border border-white/10 dark:border-gray-700/30 rounded-3xl p-16">
            <h2 className="text-5xl font-bold text-white mb-8">Ready to Get Started?</h2>
            <p className="text-2xl text-gray-300 mb-12 max-w-3xl mx-auto">
              Join thousands of homeowners and contractors who trust FairTradeWorker for quality work and fair pay.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <PushableButton
                onClick={() => onPostJob?.()}
                size="lg"
                color="#2563eb"
                textColor="#ffffff"
                className="px-12 py-6 text-xl font-semibold"
              >
                Post Your First Job
              </PushableButton>
              <PushableButton
                onClick={() => onBrowseServices?.()}
                size="lg"
                color="transparent"
                textColor="#ffffff"
                className="px-12 py-6 text-xl font-semibold border-2 border-white hover:bg-white hover:text-gray-900"
              >
                Browse Contractors
              </PushableButton>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}

