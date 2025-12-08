// Enterprise CRM Core - Saga Types
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '../types/primitives';

export interface SagaContext {
  sagaId: UUID;
  accountId: UUID;
  [key: string]: any;
}

export interface SagaStep {
  name: string;
  execute: (context: SagaContext) => Promise<any>;
  compensate?: (context: SagaContext, result: any) => Promise<void>;
}

export interface SagaResult {
  success: boolean;
  sagaId: UUID;
  result?: any;
  error?: string;
}
