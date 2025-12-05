import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  CheckCircle,
  X,
  ArrowLeft,
  ArrowRight,
  User,
  MapPin,
  Phone,
  Envelope,
  Briefcase,
  WarningCircle
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import { toast } from 'sonner';

interface Appointment {
  id: string;
  title: string;
  client: string;
  project: string;
  start: Date;
  end: Date;
  type: 'consultation' | 'site-visit' | 'meeting' | 'work' | 'other';
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  location: string;
  notes: string;
  reminder: boolean;
}

export function SchedulingCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showEventForm, setShowEventForm] = useState(false);
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');

  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: '1',
      title: 'Kitchen Remodel Consultation',
      client: 'Sarah Johnson',
      project: 'Kitchen Remodel - Johnson',
      start: new Date(2025, 0, 20, 10, 0),
      end: new Date(2025, 0, 20, 11, 30),
      type: 'consultation',
      status: 'confirmed',
      location: '123 Main St, Austin, TX',
      notes: 'Initial consultation for kitchen remodel project',
      reminder: true,
    },
    {
      id: '2',
      title: 'Site Visit - Roof Inspection',
      client: 'David Wilson',
      project: 'Roof Replacement - Wilson',
      start: new Date(2025, 0, 22, 14, 0),
      end: new Date(2025, 0, 22, 16, 0),
      type: 'site-visit',
      status: 'scheduled',
      location: '456 Oak Ave, Dallas, TX',
      notes: 'Inspect roof condition and take measurements',
      reminder: true,
    },
    {
      id: '3',
      title: 'Team Meeting',
      client: 'Internal',
      project: 'Team Sync',
      start: new Date(2025, 0, 21, 9, 0),
      end: new Date(2025, 0, 21, 10, 0),
      type: 'meeting',
      status: 'confirmed',
      location: 'Office',
      notes: 'Weekly team sync meeting',
      reminder: false,
    },
  ]);

  const getDaysInMonth = (date: Date): (Date | null)[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    // Add all days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getAppointmentsForDate = (date: Date) => {
    return appointments.filter(apt => {
      const aptDate = new Date(apt.start);
      return aptDate.toDateString() === date.toDateString();
    });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'consultation':
        return 'bg-blue-500';
      case 'site-visit':
        return 'bg-green-500';
      case 'meeting':
        return 'bg-purple-500';
      case 'work':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + (direction === 'next' ? 1 : -1), 1));
  };

  const days = getDaysInMonth(currentDate);
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const today = new Date();
  const todayAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.start);
    return aptDate.toDateString() === today.toDateString();
  });

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <FeatureExplanation
              title="Scheduling Calendar"
              description="Manage all your appointments, site visits, consultations, and meetings in one calendar. View by month, week, or day."
              features={[
                "Schedule consultations, site visits, and meetings",
                "View calendar by month, week, or day",
                "Set reminders for upcoming appointments",
                "Track appointment status and details",
                "Manage your schedule efficiently"
              ]}
              linkTo="#help"
              linkText="Learn about scheduling"
              variant="tip"
              defaultOpen={false}
            />
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <CalendarIcon className="w-10 h-10 text-primary" weight="duotone" />
                <div className="flex items-center gap-2">
                  <h1 className="text-4xl font-bold">Scheduling Calendar</h1>
                  <HelpIcon
                    content="Manage appointments, site visits, and meetings. View by month, week, or day. Set reminders and track your schedule."
                    title="Scheduling Calendar"
                    linkTo="#help"
                    variant="tooltip"
                    size="md"
                  />
                </div>
              </div>
              <p className="text-muted-foreground">
                Manage appointments, site visits, and meetings
              </p>
            </div>
            <PushableButton
              onClick={() => setShowEventForm(true)}
              size="lg"
              color="#008bf8"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Appointment
            </PushableButton>
          </div>

          {/* Today's Summary */}
          <Card className="p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold mb-1">Today's Schedule</h3>
                <p className="text-sm text-muted-foreground">
                  {todayAppointments.length} {todayAppointments.length === 1 ? 'appointment' : 'appointments'}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={viewMode === 'month' ? 'default' : 'outline'}
                  onClick={() => setViewMode('month')}
                >
                  Month
                </Button>
                <Button
                  variant={viewMode === 'week' ? 'default' : 'outline'}
                  onClick={() => setViewMode('week')}
                >
                  Week
                </Button>
                <Button
                  variant={viewMode === 'day' ? 'default' : 'outline'}
                  onClick={() => setViewMode('day')}
                >
                  Day
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {viewMode === 'month' && (
          <Card className="p-6">
            {/* Calendar Header */}
            <div className="flex items-center justify-between mb-6">
              <Button variant="outline" onClick={() => navigateMonth('prev')}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-2xl font-bold">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              <Button variant="outline" onClick={() => navigateMonth('next')}>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {/* Day Headers */}
              {dayNames.map(day => (
                <div key={day} className="text-center font-semibold text-sm text-muted-foreground p-2">
                  {day}
                </div>
              ))}

              {/* Calendar Days */}
              {days.map((date, index) => {
                if (!date) {
                  return <div key={`empty-${index}`} className="aspect-square" />;
                }

                const dayAppointments = getAppointmentsForDate(date);
                const isToday = date.toDateString() === today.toDateString();
                const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();

                return (
                  <div
                    key={date.getTime()}
                    className={`aspect-square border rounded-lg p-2 cursor-pointer transition-colors ${
                      isToday ? 'bg-primary/10 border-primary' :
                      isSelected ? 'bg-muted' :
                      'hover:bg-muted'
                    }`}
                    onClick={() => setSelectedDate(date)}
                  >
                    <div className={`text-sm font-semibold mb-1 ${
                      isToday ? 'text-primary' : ''
                    }`}>
                      {date.getDate()}
                    </div>
                    <div className="space-y-1">
                      {dayAppointments.slice(0, 3).map(apt => (
                        <div
                          key={apt.id}
                          className={`text-xs p-1 rounded truncate ${getTypeColor(apt.type)} text-white`}
                          title={apt.title}
                        >
                          {apt.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} {apt.title}
                        </div>
                      ))}
                      {dayAppointments.length > 3 && (
                        <div className="text-xs text-muted-foreground">
                          +{dayAppointments.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* Selected Date Appointments */}
        {selectedDate && (
          <Card className="p-6 mt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">
                {selectedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </h2>
              <Button variant="ghost" onClick={() => setSelectedDate(null)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-4">
              {getAppointmentsForDate(selectedDate).map(apt => (
                <Card key={apt.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-bold">{apt.title}</h3>
                        <Badge className={getTypeColor(apt.type)}>
                          {apt.type}
                        </Badge>
                        <Badge
                          className={
                            apt.status === 'confirmed' ? 'bg-green-500' :
                            apt.status === 'scheduled' ? 'bg-yellow-500' :
                            apt.status === 'completed' ? 'bg-blue-500' :
                            'bg-gray-500'
                          }
                        >
                          {apt.status}
                        </Badge>
                      </div>
                      <div className="space-y-2 text-sm text-muted-foreground mb-3">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {apt.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {apt.end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          {apt.client}
                        </div>
                        <div className="flex items-center gap-2">
                          <Briefcase className="w-4 h-4" />
                          {apt.project}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {apt.location}
                        </div>
                      </div>
                      {apt.notes && (
                        <p className="text-sm text-muted-foreground mb-3">{apt.notes}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Phone className="w-4 h-4 mr-2" />
                        Call
                      </Button>
                      <Button variant="outline" size="sm">
                        <Envelope className="w-4 h-4 mr-2" />
                        Email
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        )}

        {/* Upcoming Appointments List */}
        <Card className="p-6 mt-6">
          <h2 className="text-2xl font-bold mb-4">Upcoming Appointments</h2>
          <div className="space-y-3">
            {appointments
              .filter(apt => new Date(apt.start) >= new Date())
              .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
              .slice(0, 5)
              .map(apt => (
                <div key={apt.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className={`w-2 h-16 rounded ${getTypeColor(apt.type)}`} />
                    <div>
                      <h3 className="font-semibold">{apt.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {apt.start.toLocaleDateString()} at {apt.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <Badge
                    className={
                      apt.status === 'confirmed' ? 'bg-green-500' :
                      apt.status === 'scheduled' ? 'bg-yellow-500' :
                      'bg-gray-500'
                    }
                  >
                    {apt.status}
                  </Badge>
                </div>
              ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
