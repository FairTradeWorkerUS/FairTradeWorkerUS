import { motion } from 'framer-motion';
import { ArrowLeft, Shield, Lock, Eye, Database, Globe } from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';

export function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <PushableButton
            onClick={() => window.history.back()}
            size="sm"
            color="#f3f4f6"
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </PushableButton>
          
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-lg bg-primary/10">
              <Shield className="w-8 h-8 text-primary" weight="duotone" />
            </div>
            <div>
              <h1 className="text-4xl font-bold">Privacy Policy</h1>
              <p className="text-muted-foreground mt-2">Last updated: January 15, 2025</p>
            </div>
          </div>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-8"
        >
          {/* Introduction */}
          <Card className="p-6">
            <div className="flex items-start gap-4 mb-4">
              <Lock className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold mb-2">Your Privacy Matters</h2>
                <p className="text-muted-foreground leading-relaxed">
                  At FairTradeWorker, we are committed to protecting your privacy. This Privacy Policy 
                  explains how we collect, use, disclose, and safeguard your information when you use our 
                  Platform. Please read this policy carefully.
                </p>
              </div>
            </div>
          </Card>

          {/* Information We Collect */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Database className="w-6 h-6 text-primary" />
              Information We Collect
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <div>
                <h3 className="font-semibold text-foreground mb-2">Personal Information:</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Name, email address, phone number</li>
                  <li>Billing and payment information</li>
                  <li>Profile information and preferences</li>
                  <li>License and insurance information (for contractors)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Usage Information:</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Job postings and bids</li>
                  <li>Messages and communications</li>
                  <li>Search queries and browsing history</li>
                  <li>Device information and IP address</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* How We Use Information */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Eye className="w-6 h-6 text-primary" />
              How We Use Your Information
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>We use collected information to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Provide, maintain, and improve our services</li>
                <li>Process transactions and payments</li>
                <li>Match homeowners with contractors</li>
                <li>Send notifications and updates</li>
                <li>Respond to customer service requests</li>
                <li>Detect and prevent fraud</li>
                <li>Comply with legal obligations</li>
                <li>Analyze usage patterns to improve the Platform</li>
              </ul>
            </div>
          </Card>

          {/* Information Sharing */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Information Sharing</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>We do not sell your personal information. We may share information with:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong className="text-foreground">Service Providers:</strong> Payment processors, hosting providers, analytics services</li>
                <li><strong className="text-foreground">Business Partners:</strong> With your consent, for integrated services</li>
                <li><strong className="text-foreground">Legal Requirements:</strong> When required by law or to protect rights</li>
                <li><strong className="text-foreground">Business Transfers:</strong> In connection with mergers or acquisitions</li>
              </ul>
            </div>
          </Card>

          {/* Data Security */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Shield className="w-6 h-6 text-primary" />
              Data Security
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                We implement appropriate technical and organizational measures to protect your personal 
                information, including:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Encryption of sensitive data in transit and at rest</li>
                <li>Secure authentication and access controls</li>
                <li>Regular security assessments and updates</li>
                <li>Employee training on data protection</li>
              </ul>
              <p className="mt-4">
                However, no method of transmission over the Internet is 100% secure. While we strive to 
                protect your information, we cannot guarantee absolute security.
              </p>
            </div>
          </Card>

          {/* Your Rights */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Your Privacy Rights</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>Depending on your location, you may have the right to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong className="text-foreground">Access:</strong> Request a copy of your personal data</li>
                <li><strong className="text-foreground">Correction:</strong> Request correction of inaccurate data</li>
                <li><strong className="text-foreground">Deletion:</strong> Request deletion of your personal data</li>
                <li><strong className="text-foreground">Portability:</strong> Request transfer of your data</li>
                <li><strong className="text-foreground">Objection:</strong> Object to processing of your data</li>
                <li><strong className="text-foreground">Restriction:</strong> Request restriction of processing</li>
              </ul>
              <p className="mt-4">
                To exercise these rights, contact us at privacy@fairtradeworker.com
              </p>
            </div>
          </Card>

          {/* Cookies */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Cookies and Tracking</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                We use cookies and similar tracking technologies to track activity on our Platform and 
                store certain information. Types of cookies we use:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong className="text-foreground">Essential:</strong> Required for Platform functionality</li>
                <li><strong className="text-foreground">Analytics:</strong> Help us understand how users interact with the Platform</li>
                <li><strong className="text-foreground">Preferences:</strong> Remember your settings and preferences</li>
                <li><strong className="text-foreground">Marketing:</strong> Used for advertising and marketing purposes</li>
              </ul>
              <p className="mt-4">
                You can control cookies through your browser settings. However, disabling cookies may 
                affect Platform functionality.
              </p>
            </div>
          </Card>

          {/* Children's Privacy */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Children's Privacy</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                Our Platform is not intended for users under 18 years of age. We do not knowingly collect 
                personal information from children. If you believe we have collected information from a 
                child, please contact us immediately.
              </p>
            </div>
          </Card>

          {/* International Users */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Globe className="w-6 h-6 text-primary" />
              International Users
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                If you are accessing our Platform from outside the United States, please note that your 
                information may be transferred to, stored, and processed in the United States. By using 
                our Platform, you consent to this transfer.
              </p>
            </div>
          </Card>

          {/* Changes to Policy */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Changes to This Policy</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                We may update this Privacy Policy from time to time. We will notify you of any changes 
                by posting the new policy on this page and updating the "Last updated" date.
              </p>
            </div>
          </Card>

          {/* Contact */}
          <Card className="p-6 bg-primary/5">
            <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
            <div className="space-y-2 text-muted-foreground">
              <p>If you have questions about this Privacy Policy, please contact us:</p>
              <p>
                <strong className="text-foreground">Email:</strong> privacy@fairtradeworker.com
              </p>
              <p>
                <strong className="text-foreground">Data Protection Officer:</strong> dpo@fairtradeworker.com
              </p>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
