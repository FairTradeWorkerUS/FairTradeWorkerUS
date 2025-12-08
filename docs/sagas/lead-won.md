# Lead Won Saga Documentation

**Version**: v2.2.0-400K-CRUISE-CONTROL  
**Type**: Business Flow Saga  
**Status**: ✅ Implemented

## Overview

The Lead Won Saga is an atomic business flow that handles the complete process when a lead is marked as "Won". This saga ensures data consistency and provides rollback capabilities.

## Steps

1. **update_lead_status** - Updates lead status to 'won'
2. **create_invoice** - Creates invoice record
3. **create_ledger_entry** - Creates ledger entry
4. **credit_loyalty_points** - Credits loyalty points
5. **send_notification** - Sends notification (fire-and-forget)

## Compensation

Each step (except send_notification) has compensation logic:
- **update_lead_status**: Reverts to previous status
- **create_invoice**: Deletes invoice
- **create_ledger_entry**: Reverses ledger entry
- **credit_loyalty_points**: Debits loyalty points

## Usage

```typescript
import { executeLeadWonSaga } from '@/enterprise/crm/sagas/generated/lead-won-saga';

const result = await executeLeadWonSaga(
  accountId,
  leadId,
  amount,
  taxVersion
);

if (result.success) {
  console.log('Saga completed:', result.sagaId);
} else {
  console.error('Saga failed:', result.error);
}
```

## Idempotency

The saga is idempotent using deterministic UUID generation based on:
- `accountId`
- `flowName` ('lead_won')
- Client-provided nonce

Duplicate executions with the same parameters return the cached result.

## Testing

See: `__tests__/enterprise/crm/sagas/lead-won-saga.test.ts`
