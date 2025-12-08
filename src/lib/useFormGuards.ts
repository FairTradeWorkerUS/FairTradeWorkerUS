// Form Re-submission Guard Hook
// Prevents duplicate form submissions and ensures proper validation

import { useFormState, UseFormReturn } from 'react-hook-form';
import { useEffect, useRef } from 'react';

export interface UseFormGuardsOptions {
  disableUntilValid?: boolean;
  disableAfterSubmit?: boolean;
  reValidateMode?: 'onChange' | 'onBlur' | 'onSubmit' | 'all';
}

/**
 * Enhanced useForm with re-submission guards
 * Wraps react-hook-form's useForm with additional safeguards
 */
export function useFormGuards<T extends Record<string, any>>(
  useFormHook: UseFormReturn<T>,
  options: UseFormGuardsOptions = {}
) {
  const {
    disableUntilValid = true,
    disableAfterSubmit = true,
    reValidateMode = 'onBlur',
  } = options;

  const formState = useFormState({
    control: useFormHook.control,
  });

  const isSubmitSuccessfulRef = useRef(false);
  const submitAttemptsRef = useRef(0);

  // Reset submit success flag when form values change
  useEffect(() => {
    const subscription = useFormHook.watch(() => {
      if (isSubmitSuccessfulRef.current) {
        isSubmitSuccessfulRef.current = false;
      }
    });
    return () => subscription.unsubscribe();
  }, [useFormHook]);

  const isSubmitting = formState.isSubmitting;
  const isValid = formState.isValid;
  const isSubmitSuccessful = formState.isSubmitSuccessful;

  // Track submit attempts
  useEffect(() => {
    if (isSubmitting) {
      submitAttemptsRef.current += 1;
    }
    if (isSubmitSuccessful) {
      isSubmitSuccessfulRef.current = true;
    }
  }, [isSubmitting, isSubmitSuccessful]);

  // Check if submit button should be disabled
  const isSubmitDisabled =
    isSubmitting ||
    (disableUntilValid && !isValid) ||
    (disableAfterSubmit && isSubmitSuccessful);

  return {
    ...useFormHook,
    formState: {
      ...formState,
      isSubmitDisabled,
      submitAttempts: submitAttemptsRef.current,
    },
    isSubmitDisabled,
  };
}

/**
 * Helper to configure useForm with guards
 */
export function createFormWithGuards<T extends Record<string, any>>(
  options: Parameters<typeof import('react-hook-form').useForm<T>>[0] & UseFormGuardsOptions
) {
  return {
    ...options,
    shouldUseNativeValidation: false,
    reValidateMode: options.reValidateMode || 'onBlur',
  };
}
