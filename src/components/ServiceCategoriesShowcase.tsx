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
  MagnifyingGlass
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
      className="space-y-6 md:space-y-8"
    >
      {/* Hero Section with Glassmorphism */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="rounded-2xl border-0 px-4 py-6 md:px-8 md:py-8 shadow-sm"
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
            className="text-sm mb-2 font-medium"
            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
          >
            Trusted by 3,500+ contractors nationwide
          </motion.p>
          
          {/* Main headline */}
          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-2xl md:text-4xl lg:text-5xl font-extrabold mb-3 text-center leading-tight"
            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
          >
            Get Free Quotes from Local Pros — Zero Platform Fees
          </motion.h2>
          
          {/* Subheadline */}
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-base md:text-lg font-normal mb-6 text-center"
            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
          >
            Tap a category to start a job post.
          </motion.p>

          {/* Search Bar */}
          <motion.form 
            onSubmit={handleSearch} 
            className="flex justify-center mb-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="relative w-full max-w-2xl">
              <MagnifyingGlass 
                className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10"
                style={{ width: '20px', height: '20px', color: '#6b7280' }}
                weight="regular"
              />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Describe your project or search for a service..."
                className="pl-12 pr-4 transition-all duration-200 rounded-xl bg-white"
                style={{
                  height: '48px',
                  borderRadius: '12px',
                  border: '1px solid #d1d5db',
                  padding: '0 20px 0 48px',
                  fontSize: '14px',
                  backgroundColor: '#ffffff',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#2563eb';
                  e.target.style.boxShadow = '0 4px 12px rgba(37, 99, 235, 0.15)';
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

      {/* All 6 category cards in one row */}
      {/* Mobile: 2 columns (2x3), Tablet: 3 columns (3x2), Desktop: 6 columns (6x1) */}
      <div 
        ref={categoryCardsRef as React.RefObject<HTMLDivElement>}
        className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-5 animate-on-scroll ${categoryCardsVisible ? 'visible' : ''}`}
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
                className="border cursor-pointer text-center transition-all duration-300 p-4 md:p-5 hover:shadow-md"
                style={{
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                  backgroundColor: isDark ? '#000000' : '#FFFFFF',
                }}
                onClick={() => onCategoryClick?.(category.id)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
                }}
              >
                <div className="flex flex-col items-center gap-3 h-full">
                  <div className="flex items-center justify-center rounded-xl w-12 h-12 md:w-14 md:h-14 mb-1">
                    <Icon 
                      className="transition-transform duration-200 w-6 h-6 md:w-7 md:h-7" 
                      weight="fill"
                      style={{ color: iconColor }}
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between w-full">
                    <div>
                      <h3 
                        className="font-bold line-clamp-2 text-[13px] md:text-sm mb-1"
                        style={{ color: isDark ? '#FFFFFF' : '#000000' }}
                      >
                        {category.title}
                      </h3>
                      {/* Show subtitle on mobile and tablet */}
                      <p 
                        className="line-clamp-2 block sm:block lg:hidden text-xs mb-2"
                        style={{ color: isDark ? '#FFFFFF' : '#000000' }}
                      >
                        {category.description}
                      </p>
                      {/* Show subcategories preview */}
                      <div className="mt-2 space-y-1">
                        {category.subcategories.slice(0, 3).map((subcat, idx) => (
                          <div key={subcat.id} className="flex items-center gap-1.5">
                            <div className="w-1 h-1 rounded-full bg-current opacity-60" style={{ color: iconColor }} />
                            <span 
                              className="text-[10px] md:text-xs line-clamp-1"
                              style={{ color: isDark ? '#9CA3AF' : '#6B7280' }}
                            >
                              {subcat.title}
                            </span>
                          </div>
                        ))}
                        {category.subcategories.length > 3 && (
                          <span 
                            className="text-[10px] md:text-xs font-medium"
                            style={{ color: iconColor }}
                          >
                            +{category.subcategories.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                    {/* Footer line with pros count and subcategory count */}
                    <div className="mt-2 pt-2 border-t" style={{ borderColor: isDark ? '#1F2937' : '#E5E7EB' }}>
                      <p 
                        className="text-xs"
                        style={{ color: isDark ? '#9CA3AF' : '#6B7280' }}
                      >
                        {category.subcategories.length} subcategories • 152 pros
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

