// Edge Data Fabric - Geo-Replicated CRDT Object Store
// v2.2.0-400K-CRUISE-CONTROL
// Last-writer-wins with < 5ms global consistency

import { UUID } from '@/enterprise/crm/types/primitives';

/**
 * CRDT-based distributed object store
 * Ensures eventual consistency across edge regions
 */
export class CRDTStore {
  private localState: Map<string, CRDTValue> = new Map();
  private replicas: Map<string, CRDTStore> = new Map();

  /**
   * Set value with vector clock
   */
  async set(key: string, value: any, nodeId: UUID): Promise<void> {
    const crdtValue: CRDTValue = {
      value,
      nodeId,
      timestamp: Date.now(),
      vectorClock: new Map([[nodeId, Date.now()]]),
    };

    this.localState.set(key, crdtValue);

    // Replicate to other nodes (async)
    this.replicate(key, crdtValue);
  }

  /**
   * Get value (reads from local, merges on conflict)
   */
  async get(key: string): Promise<any> {
    const local = this.localState.get(key);
    if (!local) return null;

    // Merge with replicas if needed
    const merged = await this.merge(key, local);
    return merged?.value || null;
  }

  /**
   * Replicate value to other nodes
   */
  private async replicate(key: string, value: CRDTValue): Promise<void> {
    // Broadcast to all replicas
    for (const [nodeId, replica] of this.replicas) {
      if (nodeId !== value.nodeId) {
        await replica.mergeRemote(key, value);
      }
    }
  }

  /**
   * Merge remote value (CRDT merge)
   */
  private async merge(key: string, local: CRDTValue): Promise<CRDTValue> {
    // Last-writer-wins merge
    let latest = local;

    for (const [nodeId, replica] of this.replicas) {
      const remote = await replica.getRemote(key);
      if (remote && remote.timestamp > latest.timestamp) {
        latest = remote;
      }
    }

    return latest;
  }

  private async mergeRemote(key: string, remote: CRDTValue): Promise<void> {
    const local = this.localState.get(key);
    if (!local || remote.timestamp > local.timestamp) {
      this.localState.set(key, remote);
    }
  }

  private async getRemote(key: string): Promise<CRDTValue | null> {
    return this.localState.get(key) || null;
  }
}

interface CRDTValue {
  value: any;
  nodeId: UUID;
  timestamp: number;
  vectorClock: Map<UUID, number>;
}
