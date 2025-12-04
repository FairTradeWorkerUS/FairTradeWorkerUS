import { motion } from 'framer-motion';
import { Shield, Warning, CheckCircle, XCircle, Clock, AlertTriangle } from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface ContractorWarrantyAwarenessProps {
  contractorId?: string;
  warrantyStrikes?: number;
  forgivenessWeeksRemaining?: number;
}

export function ContractorWarrantyAwareness({ 
  contractorId, 
  warrantyStrikes = 0,
  forgivenessWeeksRemaining = 0 
}: ContractorWarrantyAwarenessProps) {
  const maxStrikes = 3;
  const strikesRemaining = maxStrikes - warrantyStrikes;
  const isAtRisk = warrantyStrikes >= 2;
  const isTerminated = warrantyStrikes >= 3;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className={isTerminated ? 'border-destructive' : isAtRisk ? 'border-warning' : 'border-primary/20'}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-lg ${isTerminated ? 'bg-destructive/10' : isAtRisk ? 'bg-warning/10' : 'bg-primary/10'}`}>
                  <Shield className={`w-6 h-6 ${isTerminated ? 'text-destructive' : isAtRisk ? 'text-warning' : 'text-primary'}`} weight="fill" />
                </div>
                <div>
                  <CardTitle>Warranty Strike System</CardTitle>
                  <CardDescription>
                    {isTerminated 
                      ? 'Account terminated - 3 strikes reached'
                      : isAtRisk 
                      ? 'Warning: One more strike will result in termination'
                      : '3 strikes policy - Make it right or you\'re out'}
                  </CardDescription>
                </div>
              </div>
              <Badge variant={isTerminated ? 'destructive' : isAtRisk ? 'secondary' : 'default'}>
                {warrantyStrikes} / {maxStrikes} Strikes
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Strike Progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Strikes Used</span>
                <span className="text-muted-foreground">{strikesRemaining} remaining</span>
              </div>
              <Progress 
                value={(warrantyStrikes / maxStrikes) * 100} 
                className={isTerminated ? 'bg-destructive' : isAtRisk ? 'bg-warning' : ''}
              />
            </div>

            {/* Strike Indicators */}
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3].map((strike) => (
                <div
                  key={strike}
                  className={`p-4 rounded-lg border-2 text-center ${
                    strike <= warrantyStrikes
                      ? 'border-destructive bg-destructive/5'
                      : 'border-muted bg-muted/30'
                  }`}
                >
                  {strike <= warrantyStrikes ? (
                    <XCircle className="w-8 h-8 text-destructive mx-auto mb-2" weight="fill" />
                  ) : (
                    <CheckCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" weight="fill" />
                  )}
                  <div className="text-xs font-semibold">Strike {strike}</div>
                </div>
              ))}
            </div>

            {/* Warning Alert */}
            {isAtRisk && !isTerminated && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Final Warning</AlertTitle>
                <AlertDescription>
                  You have {strikesRemaining} strike(s) remaining. One more warranty claim that isn't properly resolved will result in permanent platform removal.
                </AlertDescription>
              </Alert>
            )}

            {/* Termination Alert */}
            {isTerminated && (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertTitle>Account Terminated</AlertTitle>
                <AlertDescription>
                  Your account has been permanently removed from the platform due to 3 warranty strikes. All active jobs have been reassigned.
                </AlertDescription>
              </Alert>
            )}

            {/* Rules */}
            <div className="space-y-4 pt-4 border-t">
              <h4 className="font-semibold flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Warranty Rules
              </h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-destructive mt-0.5">•</span>
                  <span><strong>3 Strikes = Permanent Removal:</strong> If you receive 3 warranty claims that aren't properly resolved, you're permanently removed from the platform.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span><strong>Make It Right:</strong> We cover warranty work as long as it looks and functions as intended. Fix it properly and no strike is issued.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span><strong>Forgiveness Program:</strong> Go 2 weeks without a new warranty claim and reduce your strike count by 1. Current: {forgivenessWeeksRemaining} weeks remaining.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span><strong>Quality Standards:</strong> Work must look and function exactly as intended. Partial fixes or shortcuts result in strikes.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span><strong>Response Time:</strong> Warranty claims must be addressed within 48 hours. Failure to respond results in automatic strike.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span><strong>Documentation Required:</strong> All warranty fixes must include before/after photos and detailed work descriptions.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span><strong>Appeal Process:</strong> Disputed strikes can be appealed within 7 days. Appeals reviewed by platform quality team.</span>
                </li>
              </ul>
            </div>

            {/* Forgiveness Progress */}
            {warrantyStrikes > 0 && !isTerminated && (
              <div className="space-y-2 pt-4 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Forgiveness Program
                  </span>
                  <span className="text-muted-foreground">
                    {forgivenessWeeksRemaining} / 2 weeks
                  </span>
                </div>
                <Progress value={(forgivenessWeeksRemaining / 2) * 100} />
                <p className="text-xs text-muted-foreground">
                  Complete 2 weeks without a new warranty claim to reduce your strike count by 1.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

