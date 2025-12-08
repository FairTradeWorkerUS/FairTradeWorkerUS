/**
 * Enhanced Validation Component
 * Comprehensive validation system with real-time feedback, error messages, and field-level validation
 */

import { useState, useEffect } from 'react';
import { Warning, CheckCircle, Info, X } from '@phosphor-icons/react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

export interface ValidationRule {
  rule: (value: any, context?: any) => boolean | string;
  message: string;
  severity?: 'error' | 'warning' | 'info';
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string[]>;
  warnings: Record<string, string[]>;
  info: Record<string, string[]>;
}

export function useEnhancedValidation<T extends Record<string, any>>(
  rules: Record<keyof T, ValidationRule[]>,
  initialData?: T
): {
  data: T;
  validation: ValidationResult;
  setField: (field: keyof T, value: any) => void;
  setData: (data: T) => void;
  validate: (data?: T) => ValidationResult;
  validateField: (field: keyof T, value: any) => ValidationResult;
  clearErrors: () => void;
  hasErrors: boolean;
  hasWarnings: boolean;
} {
  const [data, setDataState] = useState<T>(initialData || {} as T);
  const [validation, setValidation] = useState<ValidationResult>({
    isValid: true,
    errors: {},
    warnings: {},
    info: {},
  });

  const validateField = (field: keyof T, value: any): ValidationResult => {
    const fieldRules = rules[field] || [];
    const errors: string[] = [];
    const warnings: string[] = [];
    const info: string[] = [];

    for (const rule of fieldRules) {
      const result = rule.rule(value, data);
      if (result === false) {
        if (rule.severity === 'warning') {
          warnings.push(rule.message);
        } else if (rule.severity === 'info') {
          info.push(rule.message);
        } else {
          errors.push(rule.message);
        }
      } else if (typeof result === 'string') {
        errors.push(result);
      }
    }

    return {
      isValid: errors.length === 0,
      errors: { [field as string]: errors },
      warnings: { [field as string]: warnings },
      info: { [field as string]: info },
    };
  };

  const validate = (dataToValidate?: T): ValidationResult => {
    const dataToCheck = dataToValidate || data;
    const errors: Record<string, string[]> = {};
    const warnings: Record<string, string[]> = {};
    const info: Record<string, string[]> = {};

    for (const field in rules) {
      const fieldRules = rules[field];
      const value = dataToCheck[field];

      for (const rule of fieldRules) {
        const result = rule.rule(value, dataToCheck);
        if (result === false) {
          if (rule.severity === 'warning') {
            if (!warnings[field]) warnings[field] = [];
            warnings[field].push(rule.message);
          } else if (rule.severity === 'info') {
            if (!info[field]) info[field] = [];
            info[field].push(rule.message);
          } else {
            if (!errors[field]) errors[field] = [];
            errors[field].push(rule.message);
          }
        } else if (typeof result === 'string') {
          if (!errors[field]) errors[field] = [];
          errors[field].push(result);
        }
      }
    }

    const result: ValidationResult = {
      isValid: Object.keys(errors).length === 0,
      errors,
      warnings,
      info,
    };

    setValidation(result);
    return result;
  };

  const setField = (field: keyof T, value: any) => {
    const newData = { ...data, [field]: value };
    setDataState(newData);
    
    // Real-time validation
    const fieldValidation = validateField(field, value);
    setValidation(prev => ({
      isValid: prev.isValid && fieldValidation.isValid,
      errors: { ...prev.errors, ...fieldValidation.errors },
      warnings: { ...prev.warnings, ...fieldValidation.warnings },
      info: { ...prev.info, ...fieldValidation.info },
    }));
  };

  const setData = (newData: T) => {
    setDataState(newData);
    validate(newData);
  };

  const clearErrors = () => {
    setValidation({
      isValid: true,
      errors: {},
      warnings: {},
      info: {},
    });
  };

  return {
    data,
    validation,
    setField,
    setData,
    validate,
    validateField,
    clearErrors,
    hasErrors: Object.keys(validation.errors).length > 0,
    hasWarnings: Object.keys(validation.warnings).length > 0,
  };
}

interface ValidationMessageProps {
  field: string;
  validation: ValidationResult;
  showSuccess?: boolean;
  inline?: boolean;
}

export function ValidationMessage({ field, validation, showSuccess = false, inline = false }: ValidationMessageProps) {
  const errors = validation.errors[field] || [];
  const warnings = validation.warnings[field] || [];
  const info = validation.info[field] || [];
  const isValid = errors.length === 0 && warnings.length === 0;

  if (isValid && !showSuccess && info.length === 0) {
    return null;
  }

  if (inline) {
    return (
      <div className="space-y-1">
        {errors.map((error, i) => (
          <div key={i} className="flex items-center gap-2 text-sm text-destructive">
            <Warning className="w-4 h-4" />
            <span>{error}</span>
          </div>
        ))}
        {warnings.map((warning, i) => (
          <div key={i} className="flex items-center gap-2 text-sm text-yellow-600 dark:text-yellow-400">
            <Warning className="w-4 h-4" />
            <span>{warning}</span>
          </div>
        ))}
        {info.map((infoMsg, i) => (
          <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
            <Info className="w-4 h-4" />
            <span>{infoMsg}</span>
          </div>
        ))}
        {isValid && showSuccess && (
          <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
            <CheckCircle className="w-4 h-4" />
            <span>Looks good!</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {errors.length > 0 && (
        <Alert variant="destructive">
          <Warning className="h-4 w-4" />
          <AlertTitle>Validation Errors</AlertTitle>
          <AlertDescription>
            <ul className="list-disc list-inside space-y-1">
              {errors.map((error, i) => (
                <li key={i}>{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      {warnings.length > 0 && (
        <Alert>
          <Warning className="h-4 w-4" />
          <AlertTitle>Warnings</AlertTitle>
          <AlertDescription>
            <ul className="list-disc list-inside space-y-1">
              {warnings.map((warning, i) => (
                <li key={i}>{warning}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      {info.length > 0 && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Information</AlertTitle>
          <AlertDescription>
            <ul className="list-disc list-inside space-y-1">
              {info.map((infoMsg, i) => (
                <li key={i}>{infoMsg}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

// Common validation rules
export const ValidationRules = {
  required: (message = 'This field is required'): ValidationRule => ({
    rule: (value) => {
      if (value === null || value === undefined) return false;
      if (typeof value === 'string' && value.trim().length === 0) return false;
      if (Array.isArray(value) && value.length === 0) return false;
      return true;
    },
    message,
    severity: 'error',
  }),

  minLength: (min: number, message?: string): ValidationRule => ({
    rule: (value) => {
      if (typeof value === 'string') {
        return value.length >= min;
      }
      return true;
    },
    message: message || `Must be at least ${min} characters`,
    severity: 'error',
  }),

  maxLength: (max: number, message?: string): ValidationRule => ({
    rule: (value) => {
      if (typeof value === 'string') {
        return value.length <= max;
      }
      return true;
    },
    message: message || `Must be no more than ${max} characters`,
    severity: 'error',
  }),

  email: (message = 'Please enter a valid email address'): ValidationRule => ({
    rule: (value) => {
      if (!value) return true; // Let required handle empty
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(value);
    },
    message,
    severity: 'error',
  }),

  phone: (message = 'Please enter a valid phone number'): ValidationRule => ({
    rule: (value) => {
      if (!value) return true;
      const phoneRegex = /^[\d\s\-\+\(\)]+$/;
      return phoneRegex.test(value) && value.replace(/\D/g, '').length >= 10;
    },
    message,
    severity: 'error',
  }),

  zipCode: (message = 'Please enter a valid ZIP code'): ValidationRule => ({
    rule: (value) => {
      if (!value) return true;
      const zipRegex = /^\d{5}(-\d{4})?$/;
      return zipRegex.test(value);
    },
    message,
    severity: 'error',
  }),

  url: (message = 'Please enter a valid URL'): ValidationRule => ({
    rule: (value) => {
      if (!value) return true;
      try {
        new URL(value);
        return true;
      } catch {
        return false;
      }
    },
    message,
    severity: 'error',
  }),

  min: (min: number, message?: string): ValidationRule => ({
    rule: (value) => {
      if (value === null || value === undefined) return true;
      const num = Number(value);
      return !isNaN(num) && num >= min;
    },
    message: message || `Must be at least ${min}`,
    severity: 'error',
  }),

  max: (max: number, message?: string): ValidationRule => ({
    rule: (value) => {
      if (value === null || value === undefined) return true;
      const num = Number(value);
      return !isNaN(num) && num <= max;
    },
    message: message || `Must be no more than ${max}`,
    severity: 'error',
  }),

  pattern: (regex: RegExp, message: string): ValidationRule => ({
    rule: (value) => {
      if (!value) return true;
      return regex.test(value);
    },
    message,
    severity: 'error',
  }),

  custom: (validator: (value: any, context?: any) => boolean | string, message: string, severity: 'error' | 'warning' | 'info' = 'error'): ValidationRule => ({
    rule: validator,
    message,
    severity,
  }),
};
