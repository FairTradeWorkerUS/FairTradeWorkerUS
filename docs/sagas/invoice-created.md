# Invoice Created Saga Documentation

**Version**: v2.2.0-400K-CRUISE-CONTROL  
**Type**: Business Flow Saga  
**Status**: ✅ Implemented

## Overview

The Invoice Created Saga handles the complete process when a new invoice is created from a quote or manual entry.

## Steps

1. **validate_invoice_data** - Validates invoice data
2. **calculate_tax** - Calculates tax with current version
3. **create_invoice_record** - Creates invoice in database
4. **update_opportunity** - Updates opportunity stage if quote exists
5. **send_invoice_notification** - Sends invoice email (fire-and-forget)

## Compensation

Steps 2-4 have compensation logic for rollback.

## Usage

```typescript
import { executeInvoiceCreatedSaga } from '@/enterprise/crm/sagas/generated/invoice-created-saga';

const result = await executeInvoiceCreatedSaga(
  accountId,
  invoiceId,
  quoteId
);
```

## Idempotency

Uses deterministic UUID generation based on accountId, flowName, and nonce.
