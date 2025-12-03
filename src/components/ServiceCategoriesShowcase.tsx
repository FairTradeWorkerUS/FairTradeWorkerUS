import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { 
  House, 
  Wrench, 
  Lightning, 
  Tree, 
  Hammer, 
  Broom,
  ArrowRight,
  MagnifyingGlass,
  Thermometer,
  Bug
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
// Button import removed - no Button components used
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { SERVICE_CATEGORIES } from '@/types/service-categories';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';

// Icon mapping with colors
const iconMap: Record<string, { icon: React.ComponentType<any>; color: string }> = {
  House: { icon: House, color: '#3b82f6' },      // Blue
  Wrench: { icon: Wrench, color: '#22c55e' },    // Green
  Lightning: { icon: Lightning, color: '#f59e0b' }, // Amber
  Tree: { icon: Tree, color: '#10b981' },        // Emerald
  Hammer: { icon: Hammer, color: '#8b5cf6' },    // Purple
  Broom: { icon: Broom, color: '#06b6d4' },      // Cyan
  Thermometer: { icon: Thermometer, color: '#ef4444' }, // Red
  Bug: { icon: Bug, color: '#84cc16' },          // Lime
};

interface ServiceCategoriesShowcaseProps {
  onCategoryClick?: (categoryId: string) => void;
  onServiceSelect?: () => void;
  onSearch?: (query: string) => void;
}

export function ServiceCategoriesShowcase({ 
  onCategoryClick, 
  onServiceSelect,
  onSearch
}: ServiceCategoriesShowcaseProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDark, setIsDark] = useState(false);
  const { elementRef: categoryCardsRef, isVisible: categoryCardsVisible } = useIntersectionObserver({
    rootMargin: '50px',
    triggerOnce: true,
  });

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() && onSearch) {
      onSearch(searchQuery.trim());
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-4 md:space-y-5"
    >
      {/* Hero Section with Glassmorphism */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="rounded-xl border-0 px-4 py-4 md:px-6 md:py-5 shadow-sm"
        style={{ 
          backgroundColor: isDark ? '#000000' : '#FFFFFF',
        }}
      >
        <div className="text-center">
          {/* Trust line */}
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xs mb-1.5 font-medium"
            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
          >
            Trusted by 3,500+ contractors nationwide
          </motion.p>
          
          {/* Main headline */}
          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xl md:text-2xl lg:text-3xl font-extrabold mb-2 text-center leading-tight"
            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
          >
            Get Free Quotes from Local Pros — Zero Platform Fees
          </motion.h2>
          
          {/* Subheadline */}
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-sm md:text-base font-normal mb-4 text-center"
            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
          >
            Tap a category to start a job post.
          </motion.p>

          {/* Search Bar */}
          <motion.form 
            onSubmit={handleSearch} 
            className="flex justify-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="relative w-full max-w-xl">
              <MagnifyingGlass 
                className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10"
                style={{ width: '16px', height: '16px', color: '#6b7280' }}
                weight="regular"
              />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Describe your project or search for a service..."
                className="pl-10 pr-4 transition-all duration-200 rounded-lg bg-white"
                style={{
                  height: '40px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  padding: '0 16px 0 36px',
                  fontSize: '13px',
                  backgroundColor: '#ffffff',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#2563eb';
                  e.target.style.boxShadow = '0 2px 8px rgba(37, 99, 235, 0.12)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#d1d5db';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
          </motion.form>
        </div>
      </motion.div>

      {/* All 10 category cards in compact grid */}
      {/* Mobile: 2 columns, Tablet: 3 columns, Desktop: 5 columns */}
      <div 
        ref={categoryCardsRef as React.RefObject<HTMLDivElement>}
        className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-5 gap-2 md:gap-3 animate-on-scroll ${categoryCardsVisible ? 'visible' : ''}`}
      >
        {SERVICE_CATEGORIES.map((category, index) => {
          const iconConfig = iconMap[category.icon] || { icon: House, color: '#3b82f6' };
          const Icon = iconConfig.icon;
          const iconColor = iconConfig.color;

          return (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ 
                duration: 0.35, 
                delay: index * 0.05,
                ease: [0.4, 0, 0.2, 1]
              }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card 
                className="border cursor-pointer text-center transition-all duration-300 p-2 md:p-3 hover:shadow-md"
                style={{
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
                  backgroundColor: isDark ? '#000000' : '#FFFFFF',
                }}
                onClick={() => onCategoryClick?.(category.id)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.1)';
                }}
              >
                <div className="flex flex-col items-center gap-1.5 h-full">
                  <div className="flex items-center justify-center rounded-lg w-8 h-8 md:w-10 md:h-10">
                    <Icon 
                      className="transition-transform duration-200 w-4 h-4 md:w-5 md:h-5" 
                      weight="fill"
                      style={{ color: iconColor }}
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between w-full min-h-0">
                    <div className="flex-1 min-h-0">
                      <h3 
                        className="font-bold line-clamp-2 text-[11px] md:text-xs mb-0.5"
                        style={{ color: isDark ? '#FFFFFF' : '#000000' }}
                      >
                        {category.title}
                      </h3>
                      {/* Show only first 3 subcategories in compact view */}
                      <div className="mt-1 space-y-0.5 max-h-[60px] overflow-y-auto">
                        {category.subcategories.slice(0, 3).map((subcat, idx) => (
                          <div key={subcat.id} className="flex items-center gap-1">
                            <div className="w-0.5 h-0.5 rounded-full bg-current opacity-60 flex-shrink-0" style={{ color: iconColor }} />
                            <span 
                              className="text-[9px] md:text-[10px] line-clamp-1"
                              style={{ color: isDark ? '#9CA3AF' : '#6B7280' }}
                            >
                              {subcat.title}
                            </span>
                          </div>
                        ))}
                        {category.subcategories.length > 3 && (
                          <span 
                            className="text-[9px] md:text-[10px] font-medium"
                            style={{ color: isDark ? '#9CA3AF' : '#6B7280' }}
                          >
                            +{category.subcategories.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                    {/* Footer line with subcategory count */}
                    <div className="mt-1 pt-1 border-t" style={{ borderColor: isDark ? '#1F2937' : '#E5E7EB' }}>
                      <p 
                        className="text-[9px] md:text-[10px]"
                        style={{ color: isDark ? '#9CA3AF' : '#6B7280' }}
                      >
                        {category.subcategories.length} subcategories
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

