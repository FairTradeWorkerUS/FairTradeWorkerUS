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
  Bug,
  Cube,
  Buildings,
  Toolbox
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
// Button import removed - no Button components used
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { SERVICE_CATEGORIES } from '@/types/service-categories';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';

// Icon mapping with colors
const iconMap: Record<string, { icon: React.ComponentType<any>; color: string }> = {
  House: { icon: House, color: '#3b82f6' },      // Blue
  Wrench: { icon: Wrench, color: '#22c55e' },    // Green
  Lightning: { icon: Lightning, color: '#f59e0b' }, // Amber
  Tree: { icon: Tree, color: '#10b981' },        // Emerald
  Cube: { icon: Cube, color: '#8b5cf6' },        // Purple (Concrete)
  Buildings: { icon: Buildings, color: '#a855f7' }, // Purple (Structural)
  Toolbox: { icon: Toolbox, color: '#6366f1' },   // Indigo (Handyman)
  Broom: { icon: Broom, color: '#06b6d4' },      // Cyan
  Thermometer: { icon: Thermometer, color: '#ef4444' }, // Red
  Bug: { icon: Bug, color: '#84cc16' },          // Lime
};

// Unique hover background colors for each category - no repeats, all distinct
const categoryHoverColors: Record<string, string> = {
  'concrete': '#e0e7ff',      // Soft indigo (removed yellow)
  'interior-finish': '#f3e8ff', // Soft purple
  'plumbing': '#d1fae5',      // Soft mint green
  'electrical': '#fce7f3',    // Soft pink
  'hvac': '#fee2e2',          // Soft red/coral
  'exterior-lifestyle': '#ecfdf5', // Soft emerald
  'structural': '#e0f2fe',    // Soft sky blue
  'cleaning': '#dcfce7',      // Soft lime
  'handyman': '#f3e8ff',      // Soft purple (removed yellow)
  'pests': '#d1fae5',         // Soft mint green
};

// Helper function to convert hex color to rgba with opacity
function hexToRgba(hex: string, opacity: number): string {
  // Remove # if present
  const cleanHex = hex.replace('#', '');
  
  // Parse RGB values
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  
  // Convert opacity percentage to decimal (e.g., 20 -> 0.2)
  const alpha = opacity / 100;
  
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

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
          {/* Main headline */}
          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl font-bold mb-3 text-center"
            style={{ color: isDark ? '#FFFFFF' : '#000000' }}
          >
            Get Free Quotes — Free to Post, $20 Fee When Paid
          </motion.h2>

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

      {/* All 10 category cards in clean grid */}
      {/* Mobile: 2 columns, Tablet: 3 columns, Desktop: 5 columns */}
      <div 
        ref={categoryCardsRef as React.RefObject<HTMLDivElement>}
        className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-5 gap-3 md:gap-4 animate-on-scroll ${categoryCardsVisible ? 'visible' : ''}`}
      >
        {SERVICE_CATEGORIES.map((category, index) => {
          const iconConfig = iconMap[category.icon] || { icon: House, color: '#3b82f6' };
          const Icon = iconConfig.icon;
          const iconColor = iconConfig.color;

          return (
            <TooltipProvider key={category.id}>
              <Tooltip delayDuration={300}>
                <TooltipTrigger asChild>
                  <motion.div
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
                      className="border cursor-pointer text-center transition-all duration-300 p-3 md:p-4 hover:shadow-lg"
                      style={{
                        border: `2px solid ${hexToRgba(iconColor, 20)}`,
                        borderRadius: '10px',
                        boxShadow: `0 2px 8px ${hexToRgba(iconColor, 15)}, 0 1px 3px rgba(0, 0, 0, 0.1)`,
                        backgroundColor: isDark ? '#0a0a0a' : '#FFFFFF',
                      }}
                      onClick={() => onCategoryClick?.(category.id)}
                      onMouseEnter={(e) => {
                        const hoverBgColor = categoryHoverColors[category.id] || '#f9fafb';
                        e.currentTarget.style.backgroundColor = hoverBgColor;
                        e.currentTarget.style.boxShadow = `0 4px 16px ${hexToRgba(iconColor, 25)}, 0 2px 8px rgba(0, 0, 0, 0.15)`;
                        e.currentTarget.style.transform = 'translateY(-0.25px)';
                        e.currentTarget.style.borderColor = hexToRgba(iconColor, 40);
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = isDark ? '#0a0a0a' : '#FFFFFF';
                        e.currentTarget.style.boxShadow = `0 2px 8px ${hexToRgba(iconColor, 15)}, 0 1px 3px rgba(0, 0, 0, 0.1)`;
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.borderColor = hexToRgba(iconColor, 20);
                      }}
                    >
                      <div className="flex flex-col items-center gap-2 h-full">
                        <div 
                          className="flex items-center justify-center rounded-xl w-10 h-10 md:w-12 md:h-12 transition-transform duration-200"
                          style={{ backgroundColor: hexToRgba(iconColor, 15) }}
                        >
                          <Icon 
                            className="transition-transform duration-200 w-5 h-5 md:w-6 md:h-6" 
                            weight="fill"
                            style={{ color: iconColor }}
                          />
                        </div>
                        <h3 
                          className="font-bold text-sm md:text-base leading-tight"
                          style={{ color: isDark ? '#FFFFFF' : '#000000' }}
                        >
                          {category.title}
                        </h3>
                      </div>
                    </Card>
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-sm p-4">
                  <div className="space-y-3">
                    <div>
                      <p className="font-semibold text-base mb-1">{category.title}</p>
                      <p className="text-sm text-muted-foreground">{category.description}</p>
                    </div>
                    <div className="border-t pt-2">
                      <p className="text-xs font-medium mb-2">Popular Services:</p>
                      <div className="flex flex-wrap gap-1">
                        {category.subcategories.slice(0, 4).map((sub) => (
                          <Badge key={sub.id} variant="secondary" className="text-xs">
                            {sub.title}
                          </Badge>
                        ))}
                        {category.subcategories.length > 4 && (
                          <Badge variant="outline" className="text-xs">
                            +{category.subcategories.length - 4} more
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="border-t pt-2">
                      <p className="text-xs text-muted-foreground">
                        Average job value: ${Math.round(
                          category.subcategories.reduce((sum, sub) => sum + sub.avgJobValue, 0) / category.subcategories.length
                        ).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        })}
      </div>
    </motion.div>
  );
}

