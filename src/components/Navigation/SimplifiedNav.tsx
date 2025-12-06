import { House, Briefcase, ChatCircle, User, Gear, Bell, MapPin } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { User as UserType } from '@/lib/types';

interface SimplifiedNavProps {
  currentUser: UserType | null;
  activeTab: string;
  onTabChange: (tab: string) => void;
  isMobile?: boolean;
  unreadCount?: number;
}

export function SimplifiedNav({ currentUser, activeTab, onTabChange, isMobile = false, unreadCount = 0 }: SimplifiedNavProps) {
  const role = currentUser?.role || 'homeowner';
  
  // Core navigation items - same for everyone
  const coreNavItems: Array<{ id: string; label: string; icon: any; badge?: number }> = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
    { id: 'messages', label: 'Messages', icon: ChatCircle, badge: unreadCount > 0 ? unreadCount : undefined },
  ];

  // Role-specific items
  const roleNavItems: Record<string, Array<{ id: string; label: string; icon: any; badge?: number }>> = {
    homeowner: [
      { id: 'browse-contractors', label: 'Find Pros', icon: User },
    ],
    contractor: [
      { id: 'territories', label: 'Territories', icon: MapPin },
    ],
    subcontractor: [
      { id: 'territories', label: 'Territories', icon: MapPin },
    ],
    admin: [
      { id: 'admin', label: 'Admin', icon: Gear },
    ],
  };

  const navItems = [
    ...coreNavItems,
    ...(roleNavItems[role] || []),
    { id: 'profile', label: 'Profile', icon: User },
  ];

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
        </div>
      </nav>
    );
  }

  // Desktop sidebar
  return (
    <nav className="w-64 border-r border-border bg-background h-screen sticky top-0 flex flex-col">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-lg">Navigation</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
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
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

