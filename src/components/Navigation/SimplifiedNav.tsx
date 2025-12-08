import { useState, useEffect, useMemo } from 'react';
import { House, Briefcase, ChatCircle, User, Gear, Bell, MapPin, Shield, Book, ChartBar, Calculator, Images, FileText, Receipt, Money, GraduationCap, Trophy, Users, Network, Folder, Wrench, Clock, Quotes, CreditCard, Calendar, ChatCircleDots, MagnifyingGlass, Funnel, File, Package, CheckCircle, FlowArrow, BookOpen, Handshake, Gift, Lightning, MapTrifold, CaretDown, CaretRight, DotsThree, Brain, CurrencyDollar, Command, Star, X } from '@phosphor-icons/react';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { User as UserType } from '@/lib/types';
import { useKV } from '@/hooks/useKV';
import { toast } from 'sonner';

interface SimplifiedNavProps {
  currentUser: UserType | null;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onPostJob?: () => void;
  isMobile?: boolean;
  unreadCount?: number;
}

export function SimplifiedNav({ currentUser, activeTab, onTabChange, onPostJob, isMobile = false, unreadCount = 0 }: SimplifiedNavProps) {
  const role = currentUser?.role || 'homeowner';
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [favorites, setFavorites] = useKV<string[]>('nav-favorites', []);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);

  // Tool definitions for contractors and subcontractors
  const contractorTools: Array<{ id: string; label: string; icon: any; badge?: number }> = [
    { id: 'dashboard', label: 'Dashboard', icon: ChartBar },
    { id: 'jobs', label: 'My Jobs', icon: Briefcase },
    { id: 'bids', label: 'My Bids', icon: FileText },
    { id: 'earnings', label: 'Earnings', icon: CurrencyDollar },
    { id: 'projects', label: 'Projects', icon: Folder },
    { id: 'compliance', label: 'Compliance', icon: Shield },
    { id: 'analytics', label: 'Analytics', icon: ChartBar },
  ];

  const subcontractorTools: Array<{ id: string; label: string; icon: any; badge?: number }> = [
    { id: 'dashboard', label: 'Dashboard', icon: ChartBar },
    { id: 'jobs', label: 'Available Jobs', icon: Briefcase },
    { id: 'bids', label: 'My Bids', icon: FileText },
    { id: 'earnings', label: 'Earnings', icon: CurrencyDollar },
    { id: 'projects', label: 'Projects', icon: Folder },
  ];

  // Toggle favorite navigation item
  const toggleFavorite = (itemId: string) => {
    setFavorites(prev => {
      if (prev.includes(itemId)) {
        return prev.filter(id => id !== itemId);
      } else {
        return [...prev, itemId];
      }
    });
    toast.success(favorites.includes(itemId) ? 'Removed from favorites' : 'Added to favorites');
  };

  // Keyboard shortcuts - defined after navItems

  // Build navigation items in the requested order:
  // Home, Jobs, Territories, Contractors (with tools), Sub Contractors (with tools), 
  // Find Pros, Warranty, Payments, Contact, Help, Profile, More
  const navItems: Array<{ id: string; label: string; icon: any; badge?: number; isGroup?: boolean; children?: Array<{ id: string; label: string; icon: any; badge?: number }> }> = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
  ];

  // Add Territories for contractors, subcontractors, admins, operators, and logged out users
  if (role === 'contractor' || role === 'subcontractor' || role === 'admin' || role === 'operator' || !currentUser) {
    navItems.push({ id: 'territories', label: 'Territories', icon: MapPin });
  }

  // Add Admin Dashboard for admins
  if (role === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin Dashboard', icon: ChartBar });
  }

  // Add Operator Dashboard for territory operators
  if (role === 'operator') {
    navItems.push({ id: 'operator-dashboard', label: 'Operator Dashboard', icon: ChartBar });
  }

  // Add Contractors section with all tools (for contractors)
  if (role === 'contractor') {
    navItems.push({ 
      id: 'contractors', 
      label: 'Contractors', 
      icon: User, 
      isGroup: true,
      children: contractorTools.map(tool => ({ id: tool.id, label: tool.label, icon: tool.icon, badge: tool.badge ?? undefined }))
    });
  }

  // Add Sub Contractors section with all tools (for subcontractors)
  if (role === 'subcontractor') {
    navItems.push({ 
      id: 'subcontractors', 
      label: 'Sub Contractors', 
      icon: User, 
      isGroup: true,
      children: subcontractorTools.map(tool => ({ id: tool.id, label: tool.label, icon: tool.icon, badge: tool.badge ?? undefined }))
    });
  }

  // Add Find Pros for contractors and subcontractors (not homeowners)
  if (role === 'contractor' || role === 'subcontractor' || role === 'admin') {
    navItems.push({ id: 'browse-contractors', label: 'Find Pros', icon: User });
  }

  // Add Partners for unsigned users
  if (!currentUser) {
    navItems.push({ id: 'partners', label: 'Partners', icon: Handshake });
  }

  // Add Warranty, Payments, CRM (Contact and Help will be at bottom with Profile)
  navItems.push(
    { id: 'warranty', label: 'Warranty', icon: Shield },
    { id: 'payment', label: 'Payments', icon: CreditCard },
    { id: 'crm', label: 'CRM', icon: Users }
  );

  // Additional pages organized by category for "More" menu
  const morePages = [
    { category: 'Business Tools', items: [
      { id: 'analytics', label: 'Analytics', icon: ChartBar },
      { id: 'projects', label: 'Projects', icon: Folder },
      { id: 'quote', label: 'Quotes', icon: Quotes },
      { id: 'invoice', label: 'Invoices', icon: FileText },
      { id: 'expenses', label: 'Expenses', icon: Receipt },
      { id: 'tax', label: 'Tax Helper', icon: Calculator },
      { id: 'equipment', label: 'Equipment', icon: Wrench },
      { id: 'time', label: 'Time Tracker', icon: Clock },
      { id: 'documents', label: 'Documents', icon: File },
      { id: 'schedule', label: 'Schedule', icon: Calendar },
    ]},
    { category: 'Communication', items: [
      { id: 'communication', label: 'Communication Hub', icon: ChatCircleDots },
      { id: 'notifications', label: 'Notifications', icon: Bell },
    ]},
    { category: 'Sales & Marketing', items: [
      { id: 'leads', label: 'Leads', icon: Funnel },
      { id: 'reports', label: 'Reports', icon: ChartBar },
      { id: 'search', label: 'Advanced Search', icon: MagnifyingGlass },
    ]},
    { category: 'Quality & Operations', items: [
      { id: 'inventory', label: 'Inventory', icon: Package },
      { id: 'quality', label: 'Quality Assurance', icon: CheckCircle },
      { id: 'compliance', label: 'Compliance', icon: Shield },
      { id: 'workflows', label: 'Workflows', icon: FlowArrow },
    ]},
    { category: 'Resources', items: [
      { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen },
      { id: 'training', label: 'Training Academy', icon: GraduationCap },
      { id: 'resources', label: 'Resource Center', icon: Book },
      { id: 'blog', label: 'Blog', icon: Book },
    ]},
    { category: 'Community', items: [
      { id: 'network', label: 'Contractor Network', icon: Network },
      { id: 'forum', label: 'Forum', icon: Users },
      { id: 'reviews', label: 'Reviews', icon: Trophy },
      { id: 'success', label: 'Success Stories', icon: Trophy },
    ]},
    { category: 'Programs', items: [
      { id: 'referrals', label: 'Referrals', icon: Handshake },
      { id: 'loyalty', label: 'Loyalty Program', icon: Gift },
    ]},
    { category: 'Platform', items: [
      { id: 'partners', label: 'Partners', icon: Handshake },
      { id: 'api', label: 'API', icon: Lightning },
      { id: 'dispatch', label: 'Dispatch Map', icon: MapTrifold },
      { id: 'learning', label: 'AI Learning', icon: Gear },
      { id: 'first300', label: 'First 300', icon: Trophy },
    ]},
    { category: 'Tools', items: [
      { id: 'compare', label: 'Compare Contractors', icon: Users },
      { id: 'estimator', label: 'Price Estimator', icon: Calculator },
      { id: 'gallery', label: 'Project Gallery', icon: Images },
      { id: 'directory', label: 'Contractor Directory', icon: Users },
      { id: 'portal', label: 'Client Portal', icon: User },
    ]},
  ];

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs or textareas
      const isTyping = document.activeElement?.tagName === 'INPUT' || 
                       document.activeElement?.tagName === 'TEXTAREA' ||
                       (document.activeElement as HTMLElement)?.isContentEditable;
      
      // Cmd/Ctrl + K for search/quick actions
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toast.info('Quick search coming soon');
      }
      // Cmd/Ctrl + ? or / for shortcuts help
      if ((e.metaKey || e.ctrlKey) && (e.key === '/' || e.key === '?')) {
        e.preventDefault();
        setShowKeyboardShortcuts(true);
      }
      // Cmd/Ctrl + N for Post a Job
      if ((e.metaKey || e.ctrlKey) && e.key === 'n' && !isTyping) {
        e.preventDefault();
        if (onPostJob) {
          onPostJob();
          toast.success('Opening Post a Job...');
        }
      }
      // Cmd/Ctrl + H for Home
      if ((e.metaKey || e.ctrlKey) && e.key === 'h' && !isTyping) {
        e.preventDefault();
        onTabChange('home');
      }
      // Cmd/Ctrl + J for Jobs
      if ((e.metaKey || e.ctrlKey) && e.key === 'j' && !isTyping) {
        e.preventDefault();
        onTabChange('jobs');
      }
      // Cmd/Ctrl + P for Profile
      if ((e.metaKey || e.ctrlKey) && e.key === 'p' && !isTyping) {
        e.preventDefault();
        onTabChange('profile');
      }
      // Cmd/Ctrl + M for Messages/Communication
      if ((e.metaKey || e.ctrlKey) && e.key === 'm' && !isTyping) {
        e.preventDefault();
        onTabChange('communication');
      }
      // Cmd/Ctrl + D for Dashboard (if contractor)
      if ((e.metaKey || e.ctrlKey) && e.key === 'd' && !isTyping) {
        e.preventDefault();
        const dashboardItem = navItems.find(item => item.id === 'contractors' || item.id === 'dashboard');
        if (dashboardItem) {
          onTabChange(dashboardItem.id);
        }
      }
      // Escape to close shortcuts modal
      if (e.key === 'Escape' && showKeyboardShortcuts) {
        e.preventDefault();
        setShowKeyboardShortcuts(false);
      }
      // Number keys for quick navigation (1-9)
      if (e.key >= '1' && e.key <= '9' && !e.metaKey && !e.ctrlKey && !e.shiftKey && !isTyping) {
        const index = parseInt(e.key) - 1;
        if (navItems[index]) {
          onTabChange(navItems[index].id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, onTabChange, showKeyboardShortcuts, navItems, onPostJob]);



  if (isMobile) {
    // Limit mobile nav to 5 most important items + Profile
    const mobileNavItems = navItems.slice(0, 4);
    return (
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-t border-border shadow-lg">
        <div className="flex items-center justify-around h-20 px-1 safe-area-bottom">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  "flex flex-col items-center justify-center flex-1 h-full transition-all min-w-0 px-1",
                  isActive 
                    ? "text-primary scale-105" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <div className="relative mb-1">
                  <Icon size={22} weight={isActive ? "fill" : "regular"} />
                  {item.badge && (
                    <Badge className="absolute -top-1.5 -right-1.5 h-4 w-4 p-0 flex items-center justify-center text-[10px]">
                      {item.badge > 9 ? '9+' : item.badge}
                    </Badge>
                  )}
                </div>
                <span className="text-[10px] font-medium leading-tight text-center truncate w-full">{item.label}</span>
              </button>
            );
          })}
          {/* Profile at end for mobile */}
          <button
            onClick={() => onTabChange('profile')}
            className={cn(
              "flex flex-col items-center justify-center flex-1 h-full transition-all min-w-0 px-1",
              activeTab === 'profile' 
                ? "text-primary scale-105" 
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Avatar className="h-7 w-7 mb-1 border-2 border-border">
              <AvatarImage src={currentUser?.avatar || undefined} alt={currentUser?.name || 'Profile'} />
              <AvatarFallback className="text-xs">
                {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <span className="text-[10px] font-medium leading-tight">Profile</span>
          </button>
        </div>
      </nav>
    );
  }

  // Desktop sidebar
  return (
    <>
      {/* Keyboard Shortcuts Modal */}
      {showKeyboardShortcuts && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border-2 rounded-lg p-6 max-w-2xl w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Command className="w-6 h-6" />
                Keyboard Shortcuts
              </h2>
              <button
                onClick={() => setShowKeyboardShortcuts(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="font-semibold mb-3 text-base">Navigation</h3>
                <div className="text-sm space-y-2">
                  <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">Number keys (1-9)</span>
                    <Badge variant="outline" className="font-mono">Quick nav</Badge>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">Cmd/Ctrl + H</span>
                    <Badge variant="outline" className="font-mono">Home</Badge>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">Cmd/Ctrl + J</span>
                    <Badge variant="outline" className="font-mono">Jobs</Badge>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">Cmd/Ctrl + P</span>
                    <Badge variant="outline" className="font-mono">Profile</Badge>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">Cmd/Ctrl + M</span>
                    <Badge variant="outline" className="font-mono">Messages</Badge>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">Cmd/Ctrl + D</span>
                    <Badge variant="outline" className="font-mono">Dashboard</Badge>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">Cmd/Ctrl + K</span>
                    <Badge variant="outline" className="font-mono">Quick search</Badge>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="font-semibold mb-3 text-base">Actions</h3>
                <div className="text-sm space-y-2">
                  <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">Cmd/Ctrl + N</span>
                    <Badge variant="outline" className="font-mono">Post a Job</Badge>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">Cmd/Ctrl + / or ?</span>
                    <Badge variant="outline" className="font-mono">Show shortcuts</Badge>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">Escape</span>
                    <Badge variant="outline" className="font-mono">Close modals</Badge>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">Cmd/Ctrl + Enter</span>
                    <Badge variant="outline" className="font-mono">Submit forms</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <nav className="fixed left-0 top-0 w-60 border-r border-border bg-background h-screen flex flex-col z-40">
        <div 
          className="flex-1 overflow-y-auto p-2"
        >

          {/* Favorites Section */}
          {favorites && favorites.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 px-2 mb-2">
                <Star className="w-4 h-4 text-accent" weight="fill" />
                <span className="text-xs font-semibold text-muted-foreground uppercase">Favorites</span>
              </div>
              <div className="space-y-1">
                {favorites.slice(0, 5).map(favId => {
                  const favItem = navItems.find(i => i.id === favId) || navItems.flatMap(i => i.children || []).find(c => c.id === favId);
                  if (!favItem) return null;
                  const Icon = favItem.icon;
                  return (
                    <button
                      key={favId}
                      onClick={() => onTabChange(favId)}
                      className={cn(
                        "w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-muted transition-colors",
                        activeTab === favId && "bg-primary/10 text-primary font-semibold"
                      )}
                    >
                      <Icon size={14} weight={activeTab === favId ? "fill" : "regular"} />
                      <span className="truncate">{favItem.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isExpanded = item.isGroup && expandedGroups.has(item.id);
          
          // Handle grouped items (Contractors, Sub Contractors)
          if (item.isGroup && item.children) {
            return (
              <div key={item.id}>
                <button
                  onClick={() => {
                    const newExpanded = new Set(expandedGroups);
                    if (newExpanded.has(item.id)) {
                      newExpanded.delete(item.id);
                    } else {
                      newExpanded.add(item.id);
                    }
                    setExpandedGroups(newExpanded);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5",
                    "hover:bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  <div className="relative">
                    <Icon size={20} weight="regular" />
                  </div>
                  <span className="font-medium flex-1 text-left whitespace-nowrap truncate">{item.label}</span>
                  {isExpanded ? (
                    <CaretDown size={16} weight="bold" />
                  ) : (
                    <CaretRight size={16} weight="bold" />
                  )}
                </button>
                {isExpanded && (
                  <div className="ml-4 mt-2">
                    <div className="grid grid-cols-5 gap-2">
                      {item.children.map((child) => {
                        const ChildIcon = child.icon;
                        const isChildActive = activeTab === child.id;
                        return (
                          <button
                            key={child.id}
                            onClick={() => onTabChange(child.id)}
                            className={cn(
                              "relative flex flex-col items-center gap-1.5 px-2 py-2.5 rounded-lg transition-all",
                              "hover:scale-105 border border-transparent hover:border-border",
                              isChildActive 
                                ? "bg-primary text-primary-foreground shadow-md" 
                                : "hover:bg-muted text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <div className={cn(
                              "relative p-1.5 rounded-md",
                              isChildActive ? "bg-primary-foreground/20" : "bg-muted/50"
                            )}>
                              <ChildIcon size={18} weight={isChildActive ? "fill" : "regular"} />
                              {child.badge && (
                                <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px]">
                                  {child.badge > 9 ? '9+' : child.badge}
                                </Badge>
                              )}
                            </div>
                            <span className="text-xs font-medium text-center leading-tight whitespace-nowrap">{child.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          }
          
          // Regular navigation items
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5 group",
                isActive 
                  ? "bg-primary text-primary-foreground" 
                  : "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <div className="relative">
                <Icon size={20} weight={isActive ? "fill" : "regular"} />
                {item.badge && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                    {item.badge > 9 ? '9+' : item.badge}
                  </Badge>
                )}
              </div>
              <span className="font-medium text-sm whitespace-nowrap truncate flex-1">{item.label}</span>
              <div className="flex items-center gap-1">
                {(favorites || []).includes(item.id) && (
                  <Star className="w-3 h-3 text-accent" weight="fill" />
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(item.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-muted/50 rounded"
                  title={(favorites || []).includes(item.id) ? "Remove from favorites" : "Add to favorites"}
                >
                  <Star 
                    className={cn(
                      "w-3 h-3",
                      (favorites || []).includes(item.id) ? "fill text-accent" : "text-muted-foreground"
                    )} 
                  />
                </button>
              </div>
            </button>
          );
        })}
        
        {/* Organized Dropdown Menus */}
        {/* Community Dropdown - First */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Users size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Community</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-96">
            <DropdownMenuLabel className="text-sm font-bold mb-2 px-3 pt-3">Community</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-5 gap-2 p-3">
              {morePages.find(c => c.category === 'Community')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-2 p-3 cursor-pointer rounded-lg hover:bg-muted border border-transparent hover:border-border transition-all hover:scale-105 group"
                  >
                    <div className="p-2 rounded-lg bg-primary/5 group-hover:bg-primary/10 transition-colors">
                      <PageIcon size={22} weight="regular" className="text-primary" />
                    </div>
                    <span className="text-xs text-center font-medium leading-tight">{page.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Business Tools & Tools (Consolidated) - Second */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5 mt-2",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Folder size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Business Tools</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-96 max-h-[600px] overflow-y-auto">
            <DropdownMenuLabel className="text-sm font-bold mb-2 px-3 pt-3">Business Tools</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-5 gap-2 p-3">
              {[
                ...(morePages.find(c => c.category === 'Business Tools')?.items || []),
                ...(morePages.find(c => c.category === 'Tools')?.items || [])
              ]
                .filter(item => !(item.id === 'analytics' && role !== 'admin'))
                .map((page) => {
                  const PageIcon = page.icon;
                  return (
                    <DropdownMenuItem
                      key={page.id}
                      onClick={() => onTabChange(page.id)}
                      className="flex flex-col items-center gap-2 p-3 cursor-pointer rounded-lg hover:bg-muted border border-transparent hover:border-border transition-all hover:scale-105 group"
                    >
                      <div className="p-2 rounded-lg bg-primary/5 group-hover:bg-primary/10 transition-colors">
                        <PageIcon size={22} weight="regular" className="text-primary" />
                      </div>
                      <span className="text-xs text-center font-medium leading-tight">{page.label}</span>
                    </DropdownMenuItem>
                  );
                })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Communication Dropdown - Third */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <ChatCircleDots size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Communication</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-96">
            <DropdownMenuLabel className="text-sm font-bold mb-3 px-3 pt-3">Communication</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-2 gap-3 p-4">
              {morePages.find(c => c.category === 'Communication')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-2.5 p-3 cursor-pointer rounded-lg hover:bg-muted border border-transparent hover:border-border transition-all hover:scale-105 group"
                  >
                    <div className="p-2.5 rounded-lg bg-primary/5 group-hover:bg-primary/10 transition-colors">
                      <PageIcon size={24} weight="regular" className="text-primary" />
                    </div>
                    <span className="text-xs text-center font-medium leading-tight px-1">{page.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Platform Dropdown - Fourth */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Gear size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Platform</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-96">
            <DropdownMenuLabel className="text-sm font-bold mb-2 px-3 pt-3">Platform</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-5 gap-2 p-3">
              {morePages.find(c => c.category === 'Platform')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-2 p-3 cursor-pointer rounded-lg hover:bg-muted border border-transparent hover:border-border transition-all hover:scale-105 group"
                  >
                    <div className="p-2 rounded-lg bg-primary/5 group-hover:bg-primary/10 transition-colors">
                      <PageIcon size={22} weight="regular" className="text-primary" />
                    </div>
                    <span className="text-xs text-center font-medium leading-tight">{page.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Sales & Marketing Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Funnel size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Sales & Marketing</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-96">
            <DropdownMenuLabel className="text-sm font-bold mb-2 px-3 pt-3">Sales & Marketing</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-5 gap-2 p-3">
              {morePages.find(c => c.category === 'Sales & Marketing')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-2 p-3 cursor-pointer rounded-lg hover:bg-muted border border-transparent hover:border-border transition-all hover:scale-105 group"
                  >
                    <div className="p-2 rounded-lg bg-primary/5 group-hover:bg-primary/10 transition-colors">
                      <PageIcon size={22} weight="regular" className="text-primary" />
                    </div>
                    <span className="text-xs text-center font-medium leading-tight">{page.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Quality & Operations Dropdown - Sixth */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <CheckCircle size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Quality & Operations</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-96">
            <DropdownMenuLabel className="text-sm font-bold mb-2 px-3 pt-3">Quality & Operations</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-5 gap-2 p-3">
              {morePages.find(c => c.category === 'Quality & Operations')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-2 p-3 cursor-pointer rounded-lg hover:bg-muted border border-transparent hover:border-border transition-all hover:scale-105 group"
                  >
                    <div className="p-2 rounded-lg bg-primary/5 group-hover:bg-primary/10 transition-colors">
                      <PageIcon size={22} weight="regular" className="text-primary" />
                    </div>
                    <span className="text-xs text-center font-medium leading-tight">{page.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Resources Dropdown - Seventh */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <BookOpen size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Resources</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-96">
            <DropdownMenuLabel className="text-sm font-bold mb-2 px-3 pt-3">Resources</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-5 gap-2 p-3">
              {morePages.find(c => c.category === 'Resources')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-2 p-3 cursor-pointer rounded-lg hover:bg-muted border border-transparent hover:border-border transition-all hover:scale-105 group"
                  >
                    <div className="p-2 rounded-lg bg-primary/5 group-hover:bg-primary/10 transition-colors">
                      <PageIcon size={22} weight="regular" className="text-primary" />
                    </div>
                    <span className="text-xs text-center font-medium leading-tight">{page.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Programs Dropdown - Eighth */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Gift size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Programs</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-96">
            <DropdownMenuLabel className="text-sm font-bold mb-2 px-3 pt-3">Programs</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-5 gap-2 p-3">
              {morePages.find(c => c.category === 'Programs')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-2 p-3 cursor-pointer rounded-lg hover:bg-muted border border-transparent hover:border-border transition-all hover:scale-105 group"
                  >
                    <div className="p-2 rounded-lg bg-primary/5 group-hover:bg-primary/10 transition-colors">
                      <PageIcon size={22} weight="regular" className="text-primary" />
                    </div>
                    <span className="text-xs text-center font-medium leading-tight">{page.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      {/* Help, Contact, and Profile at bottom */}
      <div className="border-t border-border p-2 space-y-1">
        <button
          onClick={() => onTabChange('help')}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5",
            activeTab === 'help'
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted text-muted-foreground hover:text-foreground"
          )}
        >
          <Book size={20} weight={activeTab === 'help' ? "fill" : "regular"} />
          <span className="font-medium text-sm whitespace-nowrap truncate">Help</span>
        </button>
        <button
          onClick={() => onTabChange('contact')}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5",
            activeTab === 'contact'
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted text-muted-foreground hover:text-foreground"
          )}
        >
          <ChatCircle size={20} weight={activeTab === 'contact' ? "fill" : "regular"} />
          <span className="font-medium text-sm whitespace-nowrap truncate">Contact</span>
        </button>
        <button
          onClick={() => onTabChange('profile')}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-1.5",
            activeTab === 'profile'
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted text-muted-foreground hover:text-foreground"
          )}
        >
          <Avatar className="h-8 w-8">
            <AvatarImage src={currentUser?.avatar || undefined} alt={currentUser?.name || 'Profile'} />
            <AvatarFallback>
              {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          <span className="font-medium text-sm flex-1 text-left whitespace-nowrap truncate">
            {currentUser?.name || 'Profile'}
          </span>
        </button>
        
        {/* Quick Actions Footer */}
        <div className="border-t border-border p-2 mt-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span>Keyboard Shortcuts</span>
            <button
              onClick={() => setShowKeyboardShortcuts(true)}
              className="hover:text-foreground transition-colors flex items-center gap-1"
            >
              <Command className="w-3 h-3" />
              <span>?</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
    </>
  );
}

