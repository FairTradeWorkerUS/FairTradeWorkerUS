import { useState } from 'react';
import { House, Briefcase, ChatCircle, User, Gear, Bell, MapPin, Shield, Book, ChartBar, Calculator, Images, FileText, Receipt, Money, GraduationCap, Trophy, Users, Network, Folder, Wrench, Clock, Quotes, CreditCard, Calendar, ChatCircleDots, MagnifyingGlass, Funnel, File, Package, CheckCircle, FlowArrow, BookOpen, Handshake, Gift, Lightning, MapTrifold, CaretDown, CaretRight, DotsThree } from '@phosphor-icons/react';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { User as UserType } from '@/lib/types';
import logoImage from '@/assets/logo.png';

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
  
  // Contractor tools - all tools for contractors (Analytics removed - admin only)
  const contractorTools: Array<{ id: string; label: string; icon: any; badge?: number }> = [
    { id: 'quote', label: 'Quotes', icon: Quotes },
    { id: 'invoice', label: 'Invoices', icon: FileText },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'projects', label: 'Projects', icon: Folder },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'tax', label: 'Tax Helper', icon: Calculator },
    { id: 'equipment', label: 'Equipment', icon: Wrench },
    { id: 'time', label: 'Time Tracker', icon: Clock },
    { id: 'documents', label: 'Documents', icon: File },
    { id: 'communication', label: 'Communication', icon: ChatCircleDots },
    { id: 'leads', label: 'Leads', icon: Funnel },
    { id: 'crm', label: 'CRM', icon: Users },
    { id: 'reports', label: 'Reports', icon: ChartBar },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'quality', label: 'Quality', icon: CheckCircle },
  ];

  // Subcontractor tools - all tools for subcontractors
  const subcontractorTools: Array<{ id: string; label: string; icon: any; badge?: number }> = [
    { id: 'quote', label: 'Quotes', icon: Quotes },
    { id: 'invoice', label: 'Invoices', icon: FileText },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: ChartBar },
    { id: 'projects', label: 'Projects', icon: Folder },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'tax', label: 'Tax Helper', icon: Calculator },
    { id: 'equipment', label: 'Equipment', icon: Wrench },
    { id: 'time', label: 'Time Tracker', icon: Clock },
    { id: 'documents', label: 'Documents', icon: File },
    { id: 'communication', label: 'Communication', icon: ChatCircleDots },
  ];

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
      { id: 'crm', label: 'CRM', icon: Users },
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

  // Build navigation items in the requested order:
  // Home, Jobs, Territories, Contractors (with tools), Sub Contractors (with tools), 
  // Find Pros, Warranty, Payments, Contact, Help, Profile, More
  const navItems: Array<{ id: string; label: string; icon: any; badge?: number; isGroup?: boolean; children?: Array<{ id: string; label: string; icon: any }> }> = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
  ];

  // Add Territories for contractors, subcontractors, admins, and logged out users
  if (role === 'contractor' || role === 'subcontractor' || role === 'admin' || !currentUser) {
    navItems.push({ id: 'territories', label: 'Territories', icon: MapPin });
  }

  // Add Contractors section with all tools (for contractors)
  if (role === 'contractor') {
    navItems.push({ 
      id: 'contractors', 
      label: 'Contractors', 
      icon: User, 
      isGroup: true,
      children: contractorTools.map(tool => ({ id: tool.id, label: tool.label, icon: tool.icon }))
    });
  }

  // Add Sub Contractors section with all tools (for subcontractors)
  if (role === 'subcontractor') {
    navItems.push({ 
      id: 'subcontractors', 
      label: 'Sub Contractors', 
      icon: User, 
      isGroup: true,
      children: subcontractorTools.map(tool => ({ id: tool.id, label: tool.label, icon: tool.icon }))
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

  // Add Warranty, Payments (Contact and Help will be at bottom with Profile)
  navItems.push(
    { id: 'warranty', label: 'Warranty', icon: Shield },
    { id: 'payment', label: 'Payments', icon: CreditCard }
  );

  if (isMobile) {
    return (
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border">
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  "flex flex-col items-center justify-center flex-1 h-full transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                <div className="relative">
                  <Icon size={24} weight={isActive ? "fill" : "regular"} />
                  {item.badge && (
                    <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                      {item.badge > 9 ? '9+' : item.badge}
                    </Badge>
                  )}
                </div>
                <span className="text-xs mt-1">{item.label}</span>
              </button>
            );
          })}
          {/* Profile at end for mobile */}
          <button
            onClick={() => onTabChange('profile')}
            className={cn(
              "flex flex-col items-center justify-center flex-1 h-full transition-colors",
              activeTab === 'profile' ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Avatar className="h-6 w-6">
              <AvatarImage src={currentUser?.avatar || undefined} alt={currentUser?.name || 'Profile'} />
              <AvatarFallback>
                {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs mt-1">Profile</span>
          </button>
        </div>
      </nav>
    );
  }

  // Desktop sidebar
  return (
    <nav className="fixed left-0 top-0 w-52 border-r border-border bg-background h-screen flex flex-col z-40">
      {/* Logo at top */}
      <div className="p-4 border-b border-border">
        <div 
          onClick={() => onTabChange('home')}
          className="cursor-pointer flex items-center justify-center mb-4"
        >
          <img 
            src={logoImage} 
            alt="FairTradeWorker Logo" 
            className="h-24 w-auto object-contain"
          />
        </div>
      </div>
      <div 
        className="flex-1 overflow-hidden p-2"
      >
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
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1",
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
                  <div className="ml-4">
                    <div className="grid grid-cols-3 gap-1">
                      {item.children.map((child) => {
                        const ChildIcon = child.icon;
                        const isChildActive = activeTab === child.id;
                        return (
                          <button
                            key={child.id}
                            onClick={() => onTabChange(child.id)}
                            className={cn(
                              "flex flex-col items-center gap-1 px-2 py-2 rounded-lg transition-colors",
                              isChildActive 
                                ? "bg-primary text-primary-foreground" 
                                : "hover:bg-muted text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <ChildIcon size={16} weight={isChildActive ? "fill" : "regular"} />
                            <span className="text-xs font-medium text-center leading-tight">{child.label}</span>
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
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1",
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
              <span className="font-medium text-sm whitespace-nowrap truncate">{item.label}</span>
            </button>
          );
        })}
        
        {/* Organized Dropdown Menus */}
        {/* Business Tools & Tools (Consolidated) */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1 mt-2",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Folder size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Business Tools</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-80">
            <DropdownMenuLabel className="text-xs font-semibold">Business Tools</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-3 gap-1 p-2">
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
                      className="flex flex-col items-center gap-1 p-2 cursor-pointer rounded hover:bg-muted"
                    >
                      <PageIcon size={18} />
                      <span className="text-xs text-center">{page.label}</span>
                    </DropdownMenuItem>
                  );
                })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Resources Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <BookOpen size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Resources</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-80">
            <DropdownMenuLabel className="text-xs font-semibold">Resources</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-3 gap-1 p-2">
              {morePages.find(c => c.category === 'Resources')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-1 p-2 cursor-pointer rounded hover:bg-muted"
                  >
                    <PageIcon size={18} />
                    <span className="text-xs text-center">{page.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Community Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Users size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Community</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-80">
            <DropdownMenuLabel className="text-xs font-semibold">Community</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-3 gap-1 p-2">
              {morePages.find(c => c.category === 'Community')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-1 p-2 cursor-pointer rounded hover:bg-muted"
                  >
                    <PageIcon size={18} />
                    <span className="text-xs text-center">{page.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Platform Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Gear size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Platform</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-80">
            <DropdownMenuLabel className="text-xs font-semibold">Platform</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-3 gap-1 p-2">
              {morePages.find(c => c.category === 'Platform')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-1 p-2 cursor-pointer rounded hover:bg-muted"
                  >
                    <PageIcon size={18} />
                    <span className="text-xs text-center">{page.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>


        {/* Communication Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <ChatCircleDots size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Communication</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[800px] max-h-[600px] overflow-y-auto">
            <DropdownMenuLabel className="text-lg font-bold mb-4 px-4 pt-4">Communication Hub</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-5 gap-4 p-6">
              {morePages.find(c => c.category === 'Communication')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-3 p-6 cursor-pointer rounded-lg hover:bg-muted border-2 border-border transition-all hover:scale-105"
                  >
                    <div className="p-4 rounded-full bg-primary/10">
                      <PageIcon size={40} weight="duotone" className="text-primary" />
                    </div>
                    <span className="text-base font-semibold text-center">{page.label}</span>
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
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Funnel size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Sales & Marketing</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-80">
            <DropdownMenuLabel className="text-xs font-semibold">Sales & Marketing</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-3 gap-1 p-2">
              {morePages.find(c => c.category === 'Sales & Marketing')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-1 p-2 cursor-pointer rounded hover:bg-muted"
                  >
                    <PageIcon size={18} />
                    <span className="text-xs text-center">{page.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Quality & Operations Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <CheckCircle size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Quality & Operations</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-80">
            <DropdownMenuLabel className="text-xs font-semibold">Quality & Operations</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-3 gap-1 p-2">
              {morePages.find(c => c.category === 'Quality & Operations')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-1 p-2 cursor-pointer rounded hover:bg-muted"
                  >
                    <PageIcon size={18} />
                    <span className="text-xs text-center">{page.label}</span>
                  </DropdownMenuItem>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Programs Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1",
                "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <Gift size={20} weight="regular" />
              <span className="font-medium text-sm whitespace-nowrap truncate">Programs</span>
              <CaretDown size={14} weight="bold" className="ml-auto" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-80">
            <DropdownMenuLabel className="text-xs font-semibold">Programs</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="grid grid-cols-3 gap-1 p-2">
              {morePages.find(c => c.category === 'Programs')?.items.map((page) => {
                const PageIcon = page.icon;
                return (
                  <DropdownMenuItem
                    key={page.id}
                    onClick={() => onTabChange(page.id)}
                    className="flex flex-col items-center gap-1 p-2 cursor-pointer rounded hover:bg-muted"
                  >
                    <PageIcon size={18} />
                    <span className="text-xs text-center">{page.label}</span>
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
            "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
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
            "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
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
            "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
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
      </div>
    </nav>
  );
}

