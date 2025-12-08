// Offline Banner Component
// Shows when user is offline and requests are being queued

import { useState, useEffect } from 'react';
import { WifiOff, CheckCircle } from 'lucide-react';
import { offlineQueue } from '@/lib/offline-queue';

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [queueSize, setQueueSize] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      setIsSyncing(true);
      // Replay queue
      offlineQueue.replay().then(() => {
        setIsSyncing(false);
        updateQueueSize();
      });
    };

    const handleOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Update queue size periodically
    const interval = setInterval(updateQueueSize, 2000);
    updateQueueSize();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  const updateQueueSize = async () => {
    try {
      const size = await offlineQueue.size();
      setQueueSize(size);
    } catch (error) {
      // Ignore errors
    }
  };

  if (!isOffline && queueSize === 0 && !isSyncing) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 dark:bg-yellow-600 text-yellow-900 dark:text-yellow-100 px-4 py-2 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isOffline ? (
            <>
              <WifiOff className="w-5 h-5" />
              <span className="text-sm font-medium">
                You're offline. Changes will sync automatically when connection is restored.
                {queueSize > 0 && ` (${queueSize} request${queueSize !== 1 ? 's' : ''} queued)`}
              </span>
            </>
          ) : isSyncing ? (
            <>
              <div className="w-5 h-5 border-2 border-yellow-900 dark:border-yellow-100 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-medium">Syncing queued requests...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5" />
              <span className="text-sm font-medium">All changes synced successfully</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
