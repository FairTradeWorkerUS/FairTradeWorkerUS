// Route Plan View - Route planning and optimization for contractors
import { useState, useEffect } from 'react';
import { RouteOptimizer } from './RouteOptimizer';
import type { User, Job } from '@/lib/types';
import { dataStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapTrifold, Calendar, Clock, MapPin } from '@phosphor-icons/react';
import { toast } from 'sonner';

interface RoutePlanViewProps {
  user: User;
}

export function RoutePlanView({ user }: RoutePlanViewProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [contractorLocation, setContractorLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const myJobs = allJobs.filter(job => {
        if (job.contractorId !== user.id) return false;
        return job.status === 'assigned' || job.status === 'in_progress';
      });
      
      setJobs(myJobs);

      // Get contractor location from profile
      if (user.contractorProfile?.location) {
        setContractorLocation({
          lat: user.contractorProfile.location.lat,
          lng: user.contractorProfile.location.lng,
          address: user.contractorProfile.location.address,
        });
      } else {
        // Default location (can be updated)
        setContractorLocation({
          lat: 37.7749,
          lng: -122.4194,
          address: 'San Francisco, CA',
        });
      }
    } catch (error) {
      console.error('Failed to load route data:', error);
      toast.error('Failed to load route data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading route planner...</p>
        </div>
      </div>
    );
  }

  if (!contractorLocation) {
    return (
      <Card className="p-8 text-center">
        <MapPin className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
        <h3 className="text-xl font-semibold mb-2">Location Required</h3>
        <p className="text-muted-foreground mb-6">
          Please update your profile with your location to use route planning.
        </p>
        <Button onClick={() => window.location.hash = 'profile'}>
          Update Profile
        </Button>
      </Card>
    );
  }

  const routeJobs = jobs
    .filter(job => job.address.lat && job.address.lng)
    .map(job => ({
      id: job.id,
      title: job.title,
      address: `${job.address.street}, ${job.address.city}, ${job.address.state} ${job.address.zip}`,
      location: {
        lat: job.address.lat!,
        lng: job.address.lng!,
      },
      urgency: job.urgency || 'normal',
      estimatedDuration: job.laborHours || 4,
    }));

  if (routeJobs.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Route Planner</h1>
          <p className="text-muted-foreground mt-1">
            Optimize your job routes to save time and fuel
          </p>
        </div>
        <Card className="p-12 text-center">
          <MapTrifold className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
          <h3 className="text-xl font-semibold mb-2">No Scheduled Jobs</h3>
          <p className="text-muted-foreground mb-6">
            You need scheduled or active jobs to plan routes. Browse available jobs to get started.
          </p>
          <Button onClick={() => window.location.hash = 'jobs'}>
            Browse Jobs
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Route Planner</h1>
          <p className="text-muted-foreground mt-1">
            Optimize your job routes to save time and fuel
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          {routeJobs.length} Jobs
        </Badge>
      </div>

      <RouteOptimizer
        jobs={routeJobs}
        contractorLocation={contractorLocation}
        onRouteOptimized={(route) => {
          toast.success(`Route optimized! Total time: ${Math.round(route.totalDuration / 60)} minutes`);
        }}
      />
    </div>
  );
}

