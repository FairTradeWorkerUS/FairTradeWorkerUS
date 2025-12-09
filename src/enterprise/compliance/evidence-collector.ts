// Compliance & Audit - Evidence Collection System
// v2.2.0-400K-CRUISE-CONTROL
// Automated collection of SOC-2 control evidence

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL || '',
  process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || ''
);

/**
 * Evidence Collector
 * Automatically collects and stores evidence for SOC-2 controls
 */
export class EvidenceCollector {
  /**
   * Collect evidence for control
   */
  async collectEvidence(
    controlId: string,
    evidenceType: 'LOG' | 'SCREENSHOT' | 'CONFIG' | 'TEST_RESULT',
    evidenceData: any,
    collectedBy: string
  ): Promise<string> {
    const evidenceId = crypto.randomUUID();

    await supabase.from('control_evidence').insert({
      id: evidenceId,
      control_id: controlId,
      evidence_type: evidenceType,
      evidence_data: evidenceData,
      collected_by: collectedBy,
      collected_at: new Date().toISOString(),
    });

    return evidenceId;
  }

  /**
   * Collect log evidence
   */
  async collectLogEvidence(
    controlId: string,
    logData: Record<string, any>,
    collectedBy: string
  ): Promise<string> {
    return await this.collectEvidence(controlId, 'LOG', logData, collectedBy);
  }

  /**
   * Collect configuration evidence
   */
  async collectConfigEvidence(
    controlId: string,
    configData: Record<string, any>,
    collectedBy: string
  ): Promise<string> {
    return await this.collectEvidence(controlId, 'CONFIG', configData, collectedBy);
  }

  /**
   * Collect test result evidence
   */
  async collectTestEvidence(
    controlId: string,
    testResult: {
      testName: string;
      passed: boolean;
      details: any;
    },
    collectedBy: string
  ): Promise<string> {
    return await this.collectEvidence(controlId, 'TEST_RESULT', testResult, collectedBy);
  }

  /**
   * Get all evidence for control
   */
  async getEvidence(controlId: string): Promise<any[]> {
    const { data } = await supabase
      .from('control_evidence')
      .select('*')
      .eq('control_id', controlId)
      .order('collected_at', { ascending: false });

    return data || [];
  }

  /**
   * Collect evidence (simplified method for controls)
   */
  async collect(controlId: string, evidenceData: any): Promise<string> {
    return await this.collectEvidence(
      controlId,
      'LOG',
      evidenceData,
      'system'
    );
  }
}
