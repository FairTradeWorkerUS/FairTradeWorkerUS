import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  CheckCircle,
  Clock,
  WarningCircle,
  Info,
  X,
  Gear,
  SlidersHorizontal,
  Archive,
  Trash,
  Check,
  Briefcase,
  CurrencyDollar,
  ChatCircle
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';

interface Notification {
  id: string;
  type: 'job' | 'payment' | 'message' | 'system' | 'reminder' | 'alert';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  actionUrl?: string;
  icon?: string;
  relatedTo?: string;
}

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'job',
      title: 'New Job Posted',
      message: 'A new kitchen remodel job has been posted in your area',
      timestamp: '5 minutes ago',
      read: false,
      priority: 'high',
      actionUrl: '/jobs/123',
      relatedTo: 'Kitchen Remodel - Austin, TX',
    },
    {
      id: '2',
      type: 'payment',
      title: 'Payment Received',
      message: 'You received $4,500 for Kitchen Remodel - Johnson project',
      timestamp: '2 hours ago',
      read: false,
      priority: 'medium',
      actionUrl: '/payments',
    },
    {
      id: '3',
      type: 'message',
      title: 'New Message',
      message: 'Sarah Johnson sent you a message about the kitchen project',
      timestamp: '3 hours ago',
      read: true,
      priority: 'medium',
      actionUrl: '/messages',
    },
    {
      id: '4',
      type: 'reminder',
      title: 'Appointment Reminder',
      message: 'Site visit scheduled for tomorrow at 2:00 PM',
      timestamp: '1 day ago',
      read: false,
      priority: 'high',
      actionUrl: '/schedule',
    },
    {
      id: '5',
      type: 'system',
      title: 'System Update',
      message: 'New features available: Enhanced project tracking and analytics',
      timestamp: '2 days ago',
      read: true,
      priority: 'low',
    },
    {
      id: '6',
      type: 'alert',
      title: 'Payment Pending',
      message: 'Payment of $12,000 is still pending approval',
      timestamp: '3 days ago',
      read: false,
      priority: 'urgent',
      actionUrl: '/payments',
    },
  ]);

  const [filterType, setFilterType] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'job':
        return Briefcase;
      case 'payment':
        return CurrencyDollar;
      case 'message':
        return ChatCircle;
      case 'system':
        return Info;
      case 'reminder':
        return Clock;
      case 'alert':
        return WarningCircle;
      default:
        return Bell;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'job':
        return 'bg-blue-500';
      case 'payment':
        return 'bg-green-500';
      case 'message':
        return 'bg-purple-500';
      case 'system':
        return 'bg-gray-500';
      case 'reminder':
        return 'bg-yellow-500';
      case 'alert':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'border-red-500 border-l-4';
      case 'high':
        return 'border-orange-500 border-l-4';
      case 'medium':
        return 'border-yellow-500 border-l-4';
      default:
        return 'border-gray-500 border-l-4';
    }
  };

  const filteredNotifications = notifications.filter(notif => {
    const matchesType = filterType === 'all' || notif.type === filterType;
    const matchesPriority = filterPriority === 'all' || notif.priority === filterPriority;
    return matchesType && matchesPriority;
  });

  const unreadCount = notifications.filter(n => !n.read).length;
  const urgentCount = notifications.filter(n => n.priority === 'urgent' && !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <FeatureExplanation
              title="Notification Center"
              description="Stay updated with all important notifications including new jobs, payments, messages, reminders, and system alerts."
              features={[
                "View all notifications in one place",
                "Filter by type (job, payment, message, system)",
                "Filter by priority (urgent, high, medium, low)",
                "Mark notifications as read or archive them",
                "Get alerts for urgent items"
              ]}
              linkTo="#help"
              linkText="Learn about notifications"
              variant="info"
              defaultOpen={false}
            />
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Bell className="w-10 h-10 text-primary" weight="duotone" />
                <div className="flex items-center gap-2">
                  <h1 className="text-4xl font-bold">Notification Center</h1>
                  <HelpIcon
                    content="View all your notifications including jobs, payments, messages, and system alerts. Filter by type and priority."
                    title="Notification Center"
                    linkTo="#help"
                    variant="tooltip"
                    size="md"
                  />
                </div>
                {unreadCount > 0 && (
                  <Badge className="bg-red-500">
                    {unreadCount} unread
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">
                Stay updated with all your important notifications
              </p>
            </div>
            <div className="flex gap-2">
              <PushableButton
                onClick={markAllAsRead}
                size="lg"
                color="#008bf8"
                disabled={unreadCount === 0}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Mark All Read
              </PushableButton>
              <Button variant="outline">
                <Gear className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total</span>
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold mt-2">{notifications.length}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Unread</span>
                <WarningCircle className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{unreadCount}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Urgent</span>
                <WarningCircle className="w-5 h-5 text-red-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{urgentCount}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Read</span>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">
                {notifications.filter(n => n.read).length}
              </p>
            </Card>
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="job">Jobs</SelectItem>
                  <SelectItem value="payment">Payments</SelectItem>
                  <SelectItem value="message">Messages</SelectItem>
                  <SelectItem value="reminder">Reminders</SelectItem>
                  <SelectItem value="alert">Alerts</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger>
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifications.map((notification) => {
            const Icon = getTypeIcon(notification.type);
            return (
              <Card
                key={notification.id}
                className={`p-4 ${!notification.read ? 'bg-muted/50' : ''} ${getPriorityColor(notification.priority)}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getTypeColor(notification.type)}`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{notification.title}</h3>
                          {!notification.read && (
                            <div className="w-2 h-2 rounded-full bg-primary" />
                          )}
                          <Badge className={getTypeColor(notification.type)}>
                            {notification.type}
                          </Badge>
                          <Badge
                            className={
                              notification.priority === 'urgent' ? 'bg-red-500' :
                              notification.priority === 'high' ? 'bg-orange-500' :
                              notification.priority === 'medium' ? 'bg-yellow-500' :
                              'bg-gray-500'
                            }
                          >
                            {notification.priority}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground mb-2">{notification.message}</p>
                        {notification.relatedTo && (
                          <p className="text-sm text-muted-foreground mb-2">
                            Related to: {notification.relatedTo}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{notification.timestamp}</span>
                          {notification.actionUrl && (
                            <Button variant="link" size="sm" className="h-auto p-0">
                              View Details →
                            </Button>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {!notification.read && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => markAsRead(notification.id)}
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteNotification(notification.id)}
                        >
                          <Trash className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {filteredNotifications.length === 0 && (
          <Card className="p-12 text-center">
            <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No notifications found</p>
          </Card>
        )}
      </div>
    </div>
  );
}
