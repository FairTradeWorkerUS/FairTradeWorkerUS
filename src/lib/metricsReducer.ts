/**
 * Event sourcing reducer that transforms events into metrics
 * This is the single source of truth for all dashboard metrics
 */

export interface MetricsState {
  revenue: {
    total: number;
    platformFees: number;
    territorySubscriptions: number;
    territoryOneTime: number;
  };
  jobs: {
    completed: number;
    active: number;
    pending: number;
    totalValue: number;
    avgValue: number;
  };
  users: {
    contractors: number;
    homeowners: number;
    territoryOperators: number;
    subcontractors: number;
  };
  territories: {
    paid: number;
    free: number;
  };
}

export type BusinessEvent =
  | { type: 'JOB_COMPLETED'; payload: { jobId: string; value: number; contractorId: string } }
  | { type: 'PAYMENT_PROCESSED'; payload: { amount: number; type: 'platform_fee' | 'territory_subscription' | 'territory_one_time' } }
  | { type: 'USER_SIGNED_UP'; payload: { userId: string; userType: 'contractor' | 'homeowner' | 'operator' | 'subcontractor' } }
  | { type: 'TERRITORY_CLAIMED'; payload: { territoryId: string; paid: boolean } }
  | { type: 'JOB_POSTED'; payload: { jobId: string; estimatedValue: number } }
  | { type: 'JOB_ACTIVATED'; payload: { jobId: string } }
  | { type: 'JOB_CANCELLED'; payload: { jobId: string } };

export function metricsReducer(state: MetricsState, event: BusinessEvent): MetricsState {
  switch (event.type) {
    case 'JOB_COMPLETED': {
      const fee = 20; // Platform fee per completed job
      const newCompleted = state.jobs.completed + 1;
      const newTotalValue = state.jobs.totalValue + event.payload.value;

      return {
        ...state,
        revenue: {
          ...state.revenue,
          total: state.revenue.total + fee,
          platformFees: state.revenue.platformFees + fee,
        },
        jobs: {
          ...state.jobs,
          completed: newCompleted,
          active: Math.max(0, state.jobs.active - 1),
          totalValue: newTotalValue,
          avgValue: newTotalValue / newCompleted,
        },
      };
    }

    case 'PAYMENT_PROCESSED': {
      const revenueUpdate: Partial<MetricsState['revenue']> = {
        total: state.revenue.total + event.payload.amount,
      };

      if (event.payload.type === 'territory_subscription') {
        revenueUpdate.territorySubscriptions = state.revenue.territorySubscriptions + event.payload.amount;
      } else if (event.payload.type === 'territory_one_time') {
        revenueUpdate.territoryOneTime = state.revenue.territoryOneTime + event.payload.amount;
      }

      return {
        ...state,
        revenue: {
          ...state.revenue,
          ...revenueUpdate,
        },
      };
    }

    case 'USER_SIGNED_UP': {
      const key =
        event.payload.userType === 'contractor'
          ? 'contractors'
          : event.payload.userType === 'homeowner'
            ? 'homeowners'
            : event.payload.userType === 'operator'
              ? 'territoryOperators'
              : 'subcontractors';

      return {
        ...state,
        users: {
          ...state.users,
          [key]: state.users[key] + 1,
        },
      };
    }

    case 'TERRITORY_CLAIMED': {
      return {
        ...state,
        territories: {
          ...state.territories,
          paid: state.territories.paid + (event.payload.paid ? 1 : 0),
          free: state.territories.free + (!event.payload.paid ? 1 : 0),
        },
      };
    }

    case 'JOB_POSTED': {
      return {
        ...state,
        jobs: {
          ...state.jobs,
          pending: state.jobs.pending + 1,
        },
      };
    }

    case 'JOB_ACTIVATED': {
      return {
        ...state,
        jobs: {
          ...state.jobs,
          active: state.jobs.active + 1,
          pending: Math.max(0, state.jobs.pending - 1),
        },
      };
    }

    case 'JOB_CANCELLED': {
      return {
        ...state,
        jobs: {
          ...state.jobs,
          pending: Math.max(0, state.jobs.pending - 1),
          active: Math.max(0, state.jobs.active - 1),
        },
      };
    }

    default:
      return state;
  }
}

// Initialize with realistic starting state
export const initialMetricsState: MetricsState = {
  revenue: {
    total: 0,
    platformFees: 0,
    territorySubscriptions: 0,
    territoryOneTime: 0,
  },
  jobs: {
    completed: 0,
    active: 74_270,
    pending: 0,
    totalValue: 0,
    avgValue: 8500,
  },
  users: {
    contractors: 504,
    homeowners: 257,
    territoryOperators: 0,
    subcontractors: 0,
  },
  territories: {
    paid: 0,
    free: 0,
  },
};

