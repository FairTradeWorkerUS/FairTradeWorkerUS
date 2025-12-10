import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  House,
  Wrench,
  Lightning,
  Tree,
  Hammer,
  Broom,
  CaretRight,
  X,
  ArrowLeft,
  Thermometer,
  Bug,
  Cube,
  Buildings,
  Toolbox,
  MagnifyingGlass
} from '@phosphor-icons/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { SERVICE_CATEGORIES, type ServiceCategory, type ServiceSubcategory, type ServiceSelection } from '@/types/service-categories';

interface ServiceCategoryMegaMenuProps {
  open: boolean;
  onClose: () => void;
  onSelect: (selection: ServiceSelection) => void;
  title?: string;
  initialCategoryId?: string | null;
  allowMultiple?: boolean; // If true, menu stays open after selection
}

// Icon mapping for dynamic icon rendering
const iconMap: Record<string, React.ComponentType<any>> = {
  House,
  Wrench,
  Lightning,
  Tree,
  Hammer,
  Cube,
  Buildings,
  Toolbox,
  Broom,
  Thermometer,
  Bug,
};

type ViewState = 'categories' | 'subcategories' | 'services';

export function ServiceCategoryMegaMenu({ open, onClose, onSelect, title = 'Select a Service', initialCategoryId, allowMultiple = false }: ServiceCategoryMegaMenuProps) {
  const [view, setView] = useState<ViewState>('categories');
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<ServiceSubcategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // When opened with an initial category, jump straight into its subcategories view
  useEffect(() => {
    if (!open) {
      setSearchQuery('');
      return;
    }
    if (initialCategoryId) {
      const category = SERVICE_CATEGORIES.find(cat => cat.id === initialCategoryId);
      if (category) {
        setSelectedCategory(category);
        setSelectedSubcategory(null);
        setView('subcategories');
        setSearchQuery('');
        return;
      }
    }
    // Default to top-level categories
    setView('categories');
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSearchQuery('');
  }, [open, initialCategoryId]);

  const handleCategorySelect = (category: ServiceCategory) => {
    setSelectedCategory(category);
    setView('subcategories');
  };

  const handleSubcategorySelect = (subcategory: ServiceSubcategory) => {
    setSelectedSubcategory(subcategory);
    setView('services');
  };

  const handleServiceSelect = (service: string) => {
    if (!selectedCategory || !selectedSubcategory) return;

    const selection: ServiceSelection = {
      service,
      category: selectedCategory.title,
      subcategory: selectedSubcategory.title,
      categoryId: selectedCategory.id,
      subcategoryId: selectedSubcategory.id,
    };

    onSelect(selection);
    
    // If allowMultiple is true, go back to subcategories view instead of closing
    // This allows user to add more services from the same subcategory
    if (allowMultiple) {
      setView('subcategories');
      setSelectedSubcategory(null);
    } else {
      handleClose();
    }
  };

  const handleBack = () => {
    if (view === 'services') {
      setView('subcategories');
      setSelectedSubcategory(null);
    } else if (view === 'subcategories') {
      setView('categories');
      setSelectedCategory(null);
    }
  };

  const handleClose = () => {
    onClose();
  };

  const IconComponent = selectedCategory ? iconMap[selectedCategory.icon] || House : null;

  // Filter categories/subcategories/services based on search
  const filteredCategories = searchQuery
    ? SERVICE_CATEGORIES.filter(cat =>
        cat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cat.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : SERVICE_CATEGORIES;

  const filteredSubcategories = selectedCategory && searchQuery
    ? selectedCategory.subcategories.filter(sub =>
        sub.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.services.some(service => service.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : selectedCategory?.subcategories || [];

  const filteredServices = selectedSubcategory && searchQuery
    ? selectedSubcategory.services.filter(service =>
        service.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : selectedSubcategory?.services || [];

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="!max-w-[98vw] !w-[98vw] sm:!max-w-[98vw] md:!max-w-[98vw] lg:!max-w-[98vw] xl:!max-w-[98vw] !max-h-[95vh] !h-[95vh] p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-5 border-b" style={{ backgroundColor: 'var(--card)' }}>
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {view !== 'categories' && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleBack}
                    className="h-9 w-9 hover:bg-primary/10 transition-colors"
                    aria-label="Go back"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                )}
                <DialogTitle className="text-2xl md:text-3xl font-bold">{title}</DialogTitle>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClose}
                className="h-9 w-9 hover:bg-destructive/10 transition-colors"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            {/* Search Bar - More User Intuitive */}
            <div className="relative">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder={view === 'categories' ? 'Search categories...' : view === 'subcategories' ? 'Search subcategories...' : 'Search services...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 text-base"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            {/* Breadcrumb Navigation - More User Intuitive */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className={view === 'categories' ? 'font-semibold text-foreground' : 'cursor-pointer hover:text-primary'} onClick={() => { setView('categories'); setSelectedCategory(null); setSearchQuery(''); }}>
                Categories
              </span>
              {selectedCategory && (
                <>
                  <span>/</span>
                  <span className={view === 'subcategories' ? 'font-semibold text-foreground' : 'cursor-pointer hover:text-primary'} onClick={() => { setView('subcategories'); setSelectedSubcategory(null); setSearchQuery(''); }}>
                    {selectedCategory.title}
                  </span>
                </>
              )}
              {selectedSubcategory && (
                <>
                  <span>/</span>
                  <span className="font-semibold text-foreground">{selectedSubcategory.title}</span>
                </>
              )}
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="h-[calc(95vh-140px)]">
          <div className="p-6 md:p-8">
            <AnimatePresence mode="wait">
              {view === 'categories' && (
                <motion.div
                  key="categories"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                  className="w-full"
                >
                  {/* Enhanced grid layout - Better fit and spacing */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                    {filteredCategories.length === 0 ? (
                      <div className="col-span-full text-center py-12">
                        <p className="text-muted-foreground">No categories found matching "{searchQuery}"</p>
                      </div>
                    ) : (
                      filteredCategories.map((category, index) => {
                      const Icon = iconMap[category.icon] || House;
                      return (
                        <motion.div
                          key={category.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                        >
                          <Card
                            className="h-full min-h-[280px] p-6 md:p-8 cursor-pointer border-2 border-primary/20 hover:border-primary/60 transition-all duration-300 shadow-lg hover:shadow-xl group"
                            style={{ backgroundColor: 'var(--card)' }}
                            onClick={() => handleCategorySelect(category)}
                          >
                            <div className="flex flex-col gap-5 h-full">
                              <div className="flex items-start gap-5">
                                <div className="p-6 rounded-2xl bg-primary/15 group-hover:bg-primary/25 transition-all duration-300 flex-shrink-0">
                                  <Icon 
                                    size={56} 
                                    className="text-primary" 
                                    weight="duotone"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-bold text-2xl md:text-3xl mb-3 text-foreground group-hover:text-primary transition-colors">
                                    {category.title}
                                  </h3>
                                  <p className="text-base md:text-lg text-muted-foreground leading-relaxed line-clamp-3">
                                    {category.description}
                                  </p>
                                </div>
                              </div>
                              <div className="mt-auto pt-4 border-t-2 border-border/50">
                                <div className="flex items-center justify-between">
                                  <div className="flex flex-col">
                                    <span className="text-base font-bold text-primary">
                                      {category.subcategories.length} Subcategories
                                    </span>
                                    <span className="text-xs text-muted-foreground mt-1">
                                      {category.subcategories.reduce((sum, sub) => sum + sub.services.length, 0)} total services
                                    </span>
                                  </div>
                                  <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                                    <CaretRight className="w-6 h-6 text-primary group-hover:translate-x-1 transition-transform" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </Card>
                        </motion.div>
                      );
                    }))}
                  </div>
                </motion.div>
              )}

              {view === 'subcategories' && selectedCategory && (
                <motion.div
                  key="subcategories"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                  className="space-y-4"
                >
                  <div className="flex items-center gap-4 mb-8 p-5 rounded-xl border" style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}>
                    {IconComponent && (
                      <div className="p-5 rounded-xl" style={{ backgroundColor: 'var(--muted)' }}>
                        <IconComponent className="w-12 h-12" style={{ color: 'var(--primary)' }} weight="duotone" />
                      </div>
                    )}
                    <div className="flex-1">
                      <h2 className="text-2xl md:text-3xl font-bold mb-2">{selectedCategory.title}</h2>
                      <p className="text-base text-muted-foreground">{selectedCategory.description}</p>
                    </div>
                  </div>

                  {filteredSubcategories.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">No subcategories found matching "{searchQuery}"</p>
                    </div>
                  ) : (
                    filteredSubcategories.map((subcategory, index) => (
                    <motion.div
                      key={subcategory.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ x: 6, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Card
                        className="p-6 md:p-8 cursor-pointer border-2 hover:border-primary/60 transition-all duration-300 shadow-md hover:shadow-xl group"
                        style={{ backgroundColor: 'var(--card)' }}
                        onClick={() => handleSubcategorySelect(subcategory)}
                      >
                        <div className="flex items-start justify-between gap-5">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-4 flex-wrap">
                              <h3 className="font-bold text-xl md:text-2xl group-hover:text-primary transition-colors">{subcategory.title}</h3>
                              <Badge variant="secondary" className="text-sm font-bold px-3 py-1.5" style={{ backgroundColor: 'var(--muted)', color: 'var(--primary)', borderColor: 'var(--border)' }}>
                                {subcategory.services.length} services
                              </Badge>
                            </div>
                            <div className="flex flex-wrap gap-2 mb-4">
                              {subcategory.services.slice(0, 4).map((service) => (
                                <Badge key={service} variant="outline" className="text-sm px-3 py-1.5 bg-background hover:bg-primary/10 transition-colors border-primary/30">
                                  {service}
                                </Badge>
                              ))}
                              {subcategory.services.length > 4 && (
                                <Badge variant="outline" className="text-sm px-3 py-1.5 font-bold" style={{ backgroundColor: 'var(--muted)', color: 'var(--primary)', borderColor: 'var(--border)' }}>
                                  +{subcategory.services.length - 4} more
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-base text-muted-foreground flex-wrap mb-2">
                              <span className="font-bold text-foreground">Avg Value: <span className="text-primary text-lg">${subcategory.avgJobValue.toLocaleString()}</span></span>
                              <span className="text-muted-foreground/50">•</span>
                              <span className="flex items-center gap-2">
                                <Hammer className="w-5 h-5" />
                                <span className="font-medium">{subcategory.requiredLicenses.join(', ')}</span>
                              </span>
                            </div>
                          </div>
                          <div className="flex-shrink-0">
                            <div className="p-4 rounded-xl transition-all group-hover:scale-110" style={{ backgroundColor: 'var(--muted)' }}>
                              <CaretRight className="w-7 h-7 text-primary group-hover:translate-x-2 transition-transform" weight="bold" />
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                    ))
                  )}
                </motion.div>
              )}

              {view === 'services' && selectedCategory && selectedSubcategory && (
                <motion.div
                  key="services"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                  className="space-y-5"
                >
                  <div className="mb-8 p-5 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
                    <div className="flex items-center gap-4 mb-4">
                      {IconComponent && (
                        <div className="p-4 rounded-xl bg-primary/20">
                          <IconComponent className="w-10 h-10 text-primary" weight="duotone" />
                        </div>
                      )}
                      <div className="flex-1">
                        <h2 className="text-2xl md:text-3xl font-bold mb-1">{selectedSubcategory.title}</h2>
                        <p className="text-base text-muted-foreground">
                          {selectedCategory.title} • {selectedSubcategory.services.length} services available
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-sm font-semibold px-3 py-1.5" style={{ backgroundColor: 'var(--muted)', color: 'var(--primary)', borderColor: 'var(--border)' }}>
                        Avg: ${selectedSubcategory.avgJobValue.toLocaleString()}
                      </Badge>
                      {selectedSubcategory.requiredLicenses.map((license) => (
                        <Badge key={license} variant="outline" className="text-sm px-3 py-1.5 bg-background">
                          <Hammer className="w-3.5 h-3.5 mr-1.5" />
                          {license}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredServices.length === 0 ? (
                      <div className="col-span-full text-center py-12">
                        <p className="text-muted-foreground">No services found matching "{searchQuery}"</p>
                      </div>
                    ) : (
                      filteredServices.map((service, index) => (
                      <motion.div
                        key={service}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        whileHover={{ scale: 1.02, x: 4 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Card
                          className="p-6 md:p-7 cursor-pointer border-2 hover:border-primary/60 transition-all duration-300 shadow-md hover:shadow-xl group"
                          style={{ backgroundColor: 'var(--card)' }}
                          onClick={() => handleServiceSelect(service)}
                        >
                          <div className="flex items-center justify-between gap-4">
                            <span className="font-bold text-lg md:text-xl group-hover:text-primary transition-colors flex-1">
                              {service}
                            </span>
                            <div className="flex-shrink-0 p-3 rounded-xl bg-primary/10 group-hover:bg-primary/25 transition-all">
                              <CaretRight className="w-6 h-6 text-primary group-hover:translate-x-2 transition-transform" weight="bold" />
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

