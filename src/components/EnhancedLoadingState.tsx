/**
 * Enhanced Loading State Component
 * Comprehensive loading states with skeletons, progress indicators, and smooth transitions
 */

import { motion, AnimatePresence } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { AnimatedLoader } from './AnimatedLoader';

interface LoadingStateProps {
  type?: 'spinner' | 'skeleton' | 'progress' | 'inline';
  message?: string;
  fullScreen?: boolean;
  size?: 'small' | 'medium' | 'large';
  showMessage?: boolean;
  className?: string;
}

export function LoadingState({
  type = 'spinner',
  message = 'Loading...',
  fullScreen = false,
  size = 'medium',
  showMessage = true,
  className = '',
}: LoadingStateProps) {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12',
  };

  const content = (
    <div className={`flex flex-col items-center justify-center ${fullScreen ? 'min-h-screen' : 'py-12'} ${className}`}>
      {type === 'spinner' && (
        <>
          <AnimatedLoader size={size} />
          {showMessage && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 text-sm font-medium text-muted-foreground"
            >
              {message}
            </motion.p>
          )}
        </>
      )}
      {type === 'progress' && (
        <div className="w-full max-w-md space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{message}</span>
            <span className="text-muted-foreground">0%</span>
          </div>
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </div>
      )}
      {type === 'inline' && (
        <div className="flex items-center gap-2">
          <AnimatedLoader size="small" />
          <span className="text-sm text-muted-foreground">{message}</span>
        </div>
      )}
    </div>
  );

  return content;
}

interface SkeletonCardProps {
  count?: number;
  variant?: 'list' | 'grid' | 'card';
  className?: string;
}

export function SkeletonLoader({ count = 3, variant = 'card', className = '' }: SkeletonCardProps) {
  if (variant === 'list') {
    return (
      <div className={`space-y-4 ${className}`}>
        {Array.from({ length: count }).map((_, i) => (
          <Card key={i} className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <Skeleton className="h-16 w-16 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-20" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (variant === 'grid') {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}>
        {Array.from({ length: count }).map((_, i) => (
          <Card key={i} className="p-6">
            <div className="space-y-4">
              <Skeleton className="h-48 w-full rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-16" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  // Card variant (default)
  return (
    <div className={`space-y-6 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} className="p-6">
          <div className="space-y-4">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex gap-2">
              <Skeleton className="h-9 w-24" />
              <Skeleton className="h-9 w-24" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

interface LoadingOverlayProps {
  loading: boolean;
  message?: string;
  children: React.ReactNode;
}

export function LoadingOverlay({ loading, message, children }: LoadingOverlayProps) {
  return (
    <div className="relative">
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-lg"
          >
            <div className="flex flex-col items-center gap-3">
              <AnimatedLoader size="medium" />
              {message && (
                <p className="text-sm font-medium text-muted-foreground">{message}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </div>
  );
}
