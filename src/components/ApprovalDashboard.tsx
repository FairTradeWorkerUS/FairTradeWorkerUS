/**
 * Approval Dashboard - Review and approve changes with one tap
 * For the Autonomous Development System
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  XCircle,
  CaretDown,
  CaretUp,
  FileCode,
  Clock,
  Warning,
  Check,
  X,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { createClient } from '@supabase/supabase-js';
import { toast } from 'sonner';

// Initialize Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

interface Change {
  id: string;
  type: string;
  priority: number;
  title: string;
  description: string;
  source: string;
  affected_files: string[];
  original_code: Record<string, string>;
  proposed_code: Record<string, string>;
  test_results?: {
    passed: boolean;
    total: number;
    passed_count: number;
    test_details: Array<{ name: string; passed: boolean; message: string }>;
  };
  ai_confidence: number;
  staged_at?: string;
}

interface BatchSummary {
  batch_id: string;
  total_changes: number;
  by_priority: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  changes: Change[];
  summary?: string;
}

interface ApprovalDashboardProps {
  batchId?: string;
  onBack?: () => void;
}

export function ApprovalDashboard({ batchId, onBack }: ApprovalDashboardProps) {
  const [batch, setBatch] = useState<BatchSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [deploying, setDeploying] = useState(false);
  const [selectedChanges, setSelectedChanges] = useState<Set<string>>(new Set());
  const [expandedChange, setExpandedChange] = useState<string | null>(null);
  const [currentBatchId, setCurrentBatchId] = useState<string | null>(batchId || null);

  useEffect(() => {
    if (currentBatchId) {
      loadBatch(currentBatchId);
    } else {
      loadLatestBatch();
    }
  }, [currentBatchId]);

  async function loadLatestBatch() {
    if (!supabase) {
      setLoading(false);
      return;
    }

    try {
      // Get the latest batch
      const { data, error } = await supabase
        .from('approval_queue')
        .select('batch_id, change_data, created_at')
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      if (data && data.length > 0) {
        // Group by batch_id
        const batches: Record<string, any[]> = {};
        for (const item of data) {
          if (!batches[item.batch_id]) {
            batches[item.batch_id] = [];
          }
          batches[item.batch_id].push(item);
        }

        // Get the most recent batch
        const latestBatchId = Object.keys(batches).sort().reverse()[0];
        setCurrentBatchId(latestBatchId);
        await loadBatch(latestBatchId);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error('Error loading latest batch:', error);
      setLoading(false);
    }
  }

  async function loadBatch(batchId: string) {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('approval_queue')
        .select('change_data')
        .eq('batch_id', batchId)
        .eq('status', 'pending');

      if (error) throw error;

      if (data && data.length > 0) {
        const changes = data.map(d => d.change_data as Change);
        setBatch({
          batch_id: batchId,
          total_changes: changes.length,
          by_priority: {
            critical: changes.filter(c => c.priority === 1).length,
            high: changes.filter(c => c.priority === 2).length,
            medium: changes.filter(c => c.priority === 3).length,
            low: changes.filter(c => c.priority === 4).length,
          },
          changes,
        });
        // Select all by default
        setSelectedChanges(new Set(changes.map(c => c.id)));
      } else {
        setBatch(null);
      }
    } catch (error) {
      console.error('Error loading batch:', error);
      toast.error('Failed to load batch');
    } finally {
      setLoading(false);
    }
  }

  async function approveSelected() {
    if (!supabase || selectedChanges.size === 0) return;

    setDeploying(true);
    try {
      // Update status to approved
      for (const changeId of selectedChanges) {
        const { error } = await supabase
          .from('approval_queue')
          .update({
            status: 'approved',
            approved_at: new Date().toISOString(),
          })
          .eq('change_id', changeId);

        if (error) throw error;
      }

      toast.success(`Approved ${selectedChanges.size} change(s)`);

      // Refresh
      if (currentBatchId) {
        await loadBatch(currentBatchId);
      }
    } catch (error: any) {
      console.error('Approval failed:', error);
      toast.error('Failed to approve changes: ' + (error.message || 'Unknown error'));
    } finally {
      setDeploying(false);
    }
  }

  async function rejectChange(changeId: string, reason: string) {
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from('approval_queue')
        .update({
          status: 'rejected',
          rejected_at: new Date().toISOString(),
          rejection_reason: reason,
        })
        .eq('change_id', changeId);

      if (error) throw error;

      toast.success('Change rejected');
      if (currentBatchId) {
        await loadBatch(currentBatchId);
      }
    } catch (error: any) {
      console.error('Rejection failed:', error);
      toast.error('Failed to reject change: ' + (error.message || 'Unknown error'));
    }
  }

  function toggleChange(changeId: string) {
    const newSelected = new Set(selectedChanges);
    if (newSelected.has(changeId)) {
      newSelected.delete(changeId);
    } else {
      newSelected.add(changeId);
    }
    setSelectedChanges(newSelected);
  }

  function toggleAll() {
    if (batch && selectedChanges.size === batch.changes.length) {
      setSelectedChanges(new Set());
    } else if (batch) {
      setSelectedChanges(new Set(batch.changes.map(c => c.id)));
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--background)' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <div className="text-muted-foreground">Loading changes...</div>
        </div>
      </div>
    );
  }

  if (!batch || batch.total_changes === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--background)' }}>
        <Card className="glass-card max-w-md">
          <CardContent className="text-center py-12">
            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" weight="fill" />
            <h1 className="text-2xl font-bold mb-2">All caught up!</h1>
            <p className="text-muted-foreground">No changes pending approval.</p>
            {onBack && (
              <Button onClick={onBack} className="mt-6" variant="outline">
                Back to Dashboard
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
      {/* Header */}
      <header className="sticky top-0 z-10 border-b" style={{ backgroundColor: 'var(--card)' }}>
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Review Changes</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Batch: {batch.batch_id}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {onBack && (
                <Button onClick={onBack} variant="outline" size="sm">
                  Back
                </Button>
              )}
              <Button
                onClick={approveSelected}
                disabled={deploying || selectedChanges.size === 0}
                size="lg"
                className="bg-green-600 hover:bg-green-700"
              >
                {deploying ? (
                  <span className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Deploying...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" weight="fill" />
                    Approve {selectedChanges.size} Change{selectedChanges.size !== 1 ? 's' : ''}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {batch.by_priority.critical > 0 && (
            <Card className="border-red-300 bg-red-50 dark:bg-red-950/20">
              <CardContent className="p-4">
                <div className="text-3xl font-bold text-red-600 dark:text-red-400">
                  {batch.by_priority.critical}
                </div>
                <div className="text-sm text-red-600 dark:text-red-400 font-medium">Critical</div>
              </CardContent>
            </Card>
          )}
          {batch.by_priority.high > 0 && (
            <Card className="border-orange-300 bg-orange-50 dark:bg-orange-950/20">
              <CardContent className="p-4">
                <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                  {batch.by_priority.high}
                </div>
                <div className="text-sm text-orange-600 dark:text-orange-400 font-medium">High Priority</div>
              </CardContent>
            </Card>
          )}
          {batch.by_priority.medium > 0 && (
            <Card className="border-blue-300 bg-blue-50 dark:bg-blue-950/20">
              <CardContent className="p-4">
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {batch.by_priority.medium}
                </div>
                <div className="text-sm text-blue-600 dark:text-blue-400 font-medium">Medium</div>
              </CardContent>
            </Card>
          )}
          {batch.by_priority.low > 0 && (
            <Card className="border-gray-300 bg-gray-50 dark:bg-gray-800">
              <CardContent className="p-4">
                <div className="text-3xl font-bold text-gray-600 dark:text-gray-400">
                  {batch.by_priority.low}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">Low</div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Select All */}
        <div className="flex items-center gap-3 mb-4">
          <Button
            onClick={toggleAll}
            variant="ghost"
            size="sm"
            className="text-primary hover:text-primary"
          >
            {selectedChanges.size === batch.changes.length ? 'Deselect All' : 'Select All'}
          </Button>
          <span className="text-sm text-muted-foreground">
            {selectedChanges.size} of {batch.total_changes} selected
          </span>
        </div>

        {/* Change List */}
        <div className="space-y-4">
          {batch.changes.map((change) => (
            <motion.div
              key={change.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Card
                className={`cursor-pointer transition-all ${
                  selectedChanges.has(change.id)
                    ? 'border-green-500 bg-green-50/50 dark:bg-green-950/10'
                    : 'border-border'
                }`}
                onClick={() => toggleChange(change.id)}
              >
                <CardContent className="p-4">
                  {/* Change Header */}
                  <div className="flex items-start gap-4">
                    {/* Checkbox */}
                    <div
                      className={`w-6 h-6 rounded border-2 flex items-center justify-center flex-shrink-0 mt-1 transition-all ${
                        selectedChanges.has(change.id)
                          ? 'bg-green-500 border-green-500'
                          : 'border-muted-foreground/50'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleChange(change.id);
                      }}
                    >
                      {selectedChanges.has(change.id) && (
                        <Check className="w-4 h-4 text-white" weight="bold" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <PriorityBadge priority={change.priority} />
                        <SourceBadge source={change.source} />
                        <ConfidenceBadge confidence={change.ai_confidence} />
                      </div>
                      <h3 className="font-semibold text-lg mb-1">{change.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {change.description}
                      </p>

                      {/* Test Results */}
                      <div className="flex items-center gap-4 mt-3 flex-wrap">
                        {change.test_results ? (
                          change.test_results.passed ? (
                            <Badge variant="outline" className="text-green-600 border-green-600">
                              <CheckCircle className="w-3 h-3 mr-1" weight="fill" />
                              {change.test_results.passed_count}/{change.test_results.total} tests passed
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-red-600 border-red-600">
                              <XCircle className="w-3 h-3 mr-1" weight="fill" />
                              Tests failed
                            </Badge>
                          )
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">
                            <Clock className="w-3 h-3 mr-1" />
                            No tests
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-muted-foreground">
                          <FileCode className="w-3 h-3 mr-1" />
                          {change.affected_files.length} file{change.affected_files.length !== 1 ? 's' : ''}
                        </Badge>
                      </div>
                    </div>

                    {/* Expand Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedChange(expandedChange === change.id ? null : change.id);
                      }}
                      className="flex-shrink-0"
                    >
                      {expandedChange === change.id ? (
                        <CaretUp className="w-5 h-5" />
                      ) : (
                        <CaretDown className="w-5 h-5" />
                      )}
                    </Button>
                  </div>

                  {/* Expanded Details */}
                  {expandedChange === change.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 pt-4 border-t"
                    >
                      <ScrollArea className="max-h-96">
                        <div className="space-y-4">
                          {/* Files Changed */}
                          <div>
                            <h4 className="font-semibold mb-2 flex items-center gap-2">
                              <FileCode className="w-4 h-4" />
                              Files Changed:
                            </h4>
                            <ul className="text-sm space-y-1">
                              {change.affected_files.map((file) => (
                                <li key={file} className="font-mono text-muted-foreground bg-muted/50 px-2 py-1 rounded">
                                  {file}
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Code Changes */}
                          {Object.keys(change.proposed_code).length > 0 && (
                            <div>
                              <h4 className="font-semibold mb-2">Code Changes:</h4>
                              {Object.entries(change.proposed_code).map(([file, code]) => (
                                <div key={file} className="mb-4">
                                  <div className="text-sm font-mono text-muted-foreground mb-1 bg-muted/50 px-2 py-1 rounded">
                                    {file}
                                  </div>
                                  <pre className="bg-gray-900 dark:bg-gray-950 text-green-400 p-3 rounded text-xs overflow-x-auto border border-gray-800">
                                    <code>{code as string}</code>
                                  </pre>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Test Details */}
                          {change.test_results && change.test_results.test_details && (
                            <div>
                              <h4 className="font-semibold mb-2">Test Details:</h4>
                              <ul className="text-sm space-y-1">
                                {change.test_results.test_details.map((test, i) => (
                                  <li key={i} className="flex items-center gap-2">
                                    {test.passed ? (
                                      <CheckCircle className="w-4 h-4 text-green-500" weight="fill" />
                                    ) : (
                                      <XCircle className="w-4 h-4 text-red-500" weight="fill" />
                                    )}
                                    <span className={test.passed ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                                      {test.name}: {test.message}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Reject Button */}
                          <div className="pt-4 border-t">
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                const reason = prompt('Reason for rejection:');
                                if (reason) {
                                  rejectChange(change.id, reason);
                                }
                              }}
                            >
                              <X className="w-4 h-4 mr-2" />
                              Reject this change
                            </Button>
                          </div>
                        </div>
                      </ScrollArea>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Floating Approve Button (Mobile) */}
      <div className="fixed bottom-0 left-0 right-0 border-t p-4 md:hidden z-20" style={{ backgroundColor: 'var(--card)' }}>
        <Button
          onClick={approveSelected}
          disabled={deploying || selectedChanges.size === 0}
          className="w-full"
          size="lg"
        >
          {deploying ? (
            <span className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Deploying...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" weight="fill" />
              Approve {selectedChanges.size} Change{selectedChanges.size !== 1 ? 's' : ''}
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}

// Helper Components

function PriorityBadge({ priority }: { priority: number }) {
  const config: Record<number, { label: string; className: string }> = {
    1: { label: 'CRITICAL', className: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400 border-red-300' },
    2: { label: 'HIGH', className: 'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400 border-orange-300' },
    3: { label: 'MEDIUM', className: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border-blue-300' },
    4: { label: 'LOW', className: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 border-gray-300' },
  };

  const badgeConfig = config[priority] || { label: 'UNKNOWN', className: 'bg-gray-100 text-gray-700' };

  return (
    <Badge variant="outline" className={`text-xs font-semibold ${badgeConfig.className}`}>
      {badgeConfig.label}
    </Badge>
  );
}

function SourceBadge({ source }: { source: string }) {
  const config: Record<string, { label: string; emoji: string }> = {
    error_log: { label: 'Error Log', emoji: '🔴' },
    user_report: { label: 'User Report', emoji: '👤' },
    crash_analytics: { label: 'Crash', emoji: '💥' },
    performance_monitor: { label: 'Performance', emoji: '⚡' },
  };

  const { label, emoji } = config[source] || { label: source, emoji: '📝' };

  return (
    <Badge variant="outline" className="text-xs">
      {emoji} {label}
    </Badge>
  );
}

function ConfidenceBadge({ confidence }: { confidence: number }) {
  const percent = Math.round(confidence * 100);
  const colorClass =
    confidence > 0.8
      ? 'text-green-600 dark:text-green-400'
      : confidence > 0.5
        ? 'text-yellow-600 dark:text-yellow-400'
        : 'text-red-600 dark:text-red-400';

  return (
    <Badge variant="outline" className={`text-xs ${colorClass}`}>
      {percent}% confidence
    </Badge>
  );
}

