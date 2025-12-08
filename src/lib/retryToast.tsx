// Retry Toast Utility
// Wraps mutations with retry toast notifications

import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { RotateCw } from 'lucide-react';

export interface RetryToastOptions {
  loading?: string;
  success?: string;
  error?: string;
  onRetry?: () => Promise<any>;
}

/**
 * Wrap a mutation with retry toast
 */
export async function withRetryToast<T>(
  promiseFn: () => Promise<T>,
  options: RetryToastOptions = {}
): Promise<T> {
  const {
    loading = 'Processing...',
    success = 'Success!',
    error = 'Something went wrong',
    onRetry,
  } = options;

  return toast.promise(
    promiseFn(),
    {
      loading,
      success,
      error: (err) => {
        const errorMessage = err instanceof Error ? err.message : error;
        return (
          <div className="flex flex-col gap-2">
            <span>{errorMessage}</span>
            {onRetry && (
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  try {
                    await withRetryToast(onRetry, options);
                  } catch (retryError) {
                    // Retry failed, will show another toast
                  }
                }}
                className="mt-2"
              >
                <RotateCw className="w-4 h-4 mr-2" />
                Retry
              </Button>
            )}
          </div>
        );
      },
    }
  );
}

/**
 * Create a retryable mutation hook wrapper
 */
export function createRetryableMutation<TArgs, TResult>(
  mutationFn: (args: TArgs) => Promise<TResult>,
  options?: RetryToastOptions
) {
  return async (args: TArgs): Promise<TResult> => {
    return withRetryToast(
      () => mutationFn(args),
      options
    );
  };
}
