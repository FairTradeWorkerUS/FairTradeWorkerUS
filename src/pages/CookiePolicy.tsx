import { motion } from 'framer-motion';
import { ArrowLeft, Cookie, Settings, Eye, Shield } from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';

export function CookiePolicy() {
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
              <Cookie className="w-8 h-8 text-primary" weight="duotone" />
            </div>
            <div>
              <h1 className="text-4xl font-bold">Cookie Policy</h1>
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
              <Cookie className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold mb-2">What Are Cookies?</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Cookies are small text files that are placed on your device when you visit a website. 
                  They are widely used to make websites work more efficiently and provide information to 
                  website owners.
                </p>
              </div>
            </div>
          </Card>

          {/* How We Use Cookies */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Settings className="w-6 h-6 text-primary" />
              How We Use Cookies
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>FairTradeWorker uses cookies to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Remember your preferences and settings</li>
                <li>Keep you logged in to your account</li>
                <li>Analyze how you use our Platform</li>
                <li>Improve Platform performance and functionality</li>
                <li>Provide personalized content and recommendations</li>
                <li>Measure the effectiveness of our marketing campaigns</li>
              </ul>
            </div>
          </Card>

          {/* Types of Cookies */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Eye className="w-6 h-6 text-primary" />
              Types of Cookies We Use
            </h2>
            <div className="space-y-6 text-muted-foreground">
              <div>
                <h3 className="font-semibold text-foreground mb-2">Essential Cookies</h3>
                <p className="mb-2">These cookies are necessary for the Platform to function properly. They include:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Authentication cookies (keep you logged in)</li>
                  <li>Security cookies (protect against fraud)</li>
                  <li>Session cookies (maintain your session)</li>
                </ul>
                <p className="mt-2 text-sm">These cookies cannot be disabled.</p>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">Analytics Cookies</h3>
                <p className="mb-2">These cookies help us understand how visitors interact with our Platform:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Page views and navigation patterns</li>
                  <li>Time spent on pages</li>
                  <li>Error messages and performance issues</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">Preference Cookies</h3>
                <p className="mb-2">These cookies remember your settings and preferences:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Language preferences</li>
                  <li>Display preferences</li>
                  <li>Notification settings</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">Marketing Cookies</h3>
                <p className="mb-2">These cookies are used to deliver relevant advertisements:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Track your browsing behavior</li>
                  <li>Show personalized ads</li>
                  <li>Measure ad effectiveness</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Third-Party Cookies */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Third-Party Cookies</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                We may use third-party services that set cookies on your device, including:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong className="text-foreground">Analytics Providers:</strong> Google Analytics, Mixpanel</li>
                <li><strong className="text-foreground">Payment Processors:</strong> Stripe (for payment processing)</li>
                <li><strong className="text-foreground">Advertising Networks:</strong> For marketing and retargeting</li>
                <li><strong className="text-foreground">Social Media:</strong> For social sharing features</li>
              </ul>
              <p className="mt-4">
                These third parties have their own privacy policies and cookie practices. We encourage 
                you to review their policies.
              </p>
            </div>
          </Card>

          {/* Managing Cookies */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Shield className="w-6 h-6 text-primary" />
              Managing Cookies
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                You can control and manage cookies in several ways:
              </p>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Browser Settings:</h3>
                <p className="mb-2">Most browsers allow you to:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>See what cookies you have and delete them</li>
                  <li>Block cookies from specific sites</li>
                  <li>Block all cookies</li>
                  <li>Delete all cookies when you close your browser</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Platform Settings:</h3>
                <p>
                  You can manage cookie preferences in your account settings. Note that disabling 
                  certain cookies may affect Platform functionality.
                </p>
              </div>
            </div>
          </Card>

          {/* Cookie Duration */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Cookie Duration</h2>
            <div className="space-y-4 text-muted-foreground">
              <div>
                <h3 className="font-semibold text-foreground mb-2">Session Cookies:</h3>
                <p>These cookies are temporary and are deleted when you close your browser.</p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Persistent Cookies:</h3>
                <p>These cookies remain on your device for a set period or until you delete them. 
                They help us recognize you when you return to our Platform.</p>
              </div>
            </div>
          </Card>

          {/* Updates */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Updates to This Policy</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                We may update this Cookie Policy from time to time to reflect changes in our practices 
                or for legal, operational, or regulatory reasons. We will notify you of any material 
                changes by posting the updated policy on this page.
              </p>
            </div>
          </Card>

          {/* Contact */}
          <Card className="p-6 bg-primary/5">
            <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
            <div className="space-y-2 text-muted-foreground">
              <p>If you have questions about our use of cookies, please contact us:</p>
              <p>
                <strong className="text-foreground">Email:</strong> privacy@fairtradeworker.com
              </p>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
