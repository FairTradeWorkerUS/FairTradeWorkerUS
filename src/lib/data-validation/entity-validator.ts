// Enterprise CRM - Entity Validator
// v2.2.0-400K-CRUISE-CONTROL
// Centralized validation for all entities

/**
 * Entity Validator
 * Provides validation for all CRM entities
 */
export class EntityValidator {
  /**
   * Validate account
   */
  validateAccount(account: any): ValidationResult {
    const errors: string[] = [];

    if (!account.type || !['HOMEOWNER', 'COMMERCIAL', 'GOVERNMENT'].includes(account.type)) {
      errors.push('Invalid account type');
    }

    if (account.annualRevenue !== undefined && account.annualRevenue < 0) {
      errors.push('Annual revenue must be non-negative');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate invoice
   */
  validateInvoice(invoice: any): ValidationResult {
    const errors: string[] = [];

    if (!invoice.accountId) {
      errors.push('Account ID is required');
    }

    if (invoice.lineItems && Array.isArray(invoice.lineItems)) {
      invoice.lineItems.forEach((item: any, index: number) => {
        if (item.unitPriceCents && item.quantity && item.totalCents) {
          const calculated = item.unitPriceCents * item.quantity;
          if (calculated !== item.totalCents) {
            errors.push(`Line item ${index}: total mismatch (${calculated} vs ${item.totalCents})`);
          }
        }
      });
    }

    if (invoice.subtotalCents && invoice.taxCents && invoice.totalCents) {
      const calculated = invoice.subtotalCents + invoice.taxCents;
      if (calculated !== invoice.totalCents) {
        errors.push(`Invoice total mismatch (${calculated} vs ${invoice.totalCents})`);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate quote
   */
  validateQuote(quote: any): ValidationResult {
    const errors: string[] = [];

    if (!quote.accountId) {
      errors.push('Account ID is required');
    }

    if (quote.lineItems && Array.isArray(quote.lineItems)) {
      quote.lineItems.forEach((item: any, index: number) => {
        if (item.unitPriceCents && item.quantity && item.totalCents) {
          const calculated = item.unitPriceCents * item.quantity;
          if (calculated !== item.totalCents) {
            errors.push(`Line item ${index}: total mismatch`);
          }
        }
      });
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate payment
   */
  validatePayment(payment: any): ValidationResult {
    const errors: string[] = [];

    if (!payment.accountId) {
      errors.push('Account ID is required');
    }

    if (!payment.amountCents || payment.amountCents <= 0) {
      errors.push('Payment amount must be positive');
    }

    if (!payment.method || !['CREDIT_CARD', 'ACH', 'WIRE', 'CHECK', 'CRYPTO'].includes(payment.method)) {
      errors.push('Invalid payment method');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}
