import { motion } from 'framer-motion';
import { ArrowLeft, ShieldCheck, FileText, Scale, Gavel } from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { useNavigate } from 'react-router-dom';

export function TermsOfService() {
  const navigate = useNavigate();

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
              <Gavel className="w-8 h-8 text-primary" weight="duotone" />
            </div>
            <div>
              <h1 className="text-4xl font-bold">Terms of Service</h1>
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
              <FileText className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold mb-2">Agreement to Terms</h2>
                <p className="text-muted-foreground leading-relaxed">
                  By accessing or using FairTradeWorker ("Platform", "Service", "we", "us", or "our"), 
                  you agree to be bound by these Terms of Service ("Terms"). If you disagree with any 
                  part of these terms, you may not access the Service.
                </p>
              </div>
            </div>
          </Card>

          {/* User Accounts */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <User className="w-6 h-6 text-primary" />
              User Accounts
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                To access certain features of the Platform, you must register for an account. You agree to:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Provide accurate, current, and complete information during registration</li>
                <li>Maintain and update your account information to keep it accurate</li>
                <li>Maintain the security of your password and account</li>
                <li>Accept responsibility for all activities under your account</li>
                <li>Notify us immediately of any unauthorized use of your account</li>
              </ul>
            </div>
          </Card>

          {/* Service Categories */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Scale className="w-6 h-6 text-primary" />
              Platform Services
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                FairTradeWorker provides a marketplace connecting homeowners with verified contractors. 
                Our services include:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Job posting and contractor matching</li>
                <li>Secure payment processing and escrow services</li>
                <li>Territory management for operators</li>
                <li>Intelligence API access for enterprise partners</li>
                <li>Messaging and communication tools</li>
                <li>Rating and review systems</li>
              </ul>
            </div>
          </Card>

          {/* Zero-Fee Model */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-primary" />
              Zero-Fee Structure
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                <strong className="text-foreground">Contractors:</strong> Contractors keep 100% of job earnings. 
                No platform fees are deducted from contractor payments.
              </p>
              <p>
                <strong className="text-foreground">Territory Operators:</strong> First 300 territories are FREE 
                forever. After the First 300, FIPS-based pricing applies (starting at $69 one-time + $6.99/month).
              </p>
              <p>
                <strong className="text-foreground">Homeowners:</strong> Free to post jobs. A one-time $20 platform 
                fee is charged only when a job is paid/completed.
              </p>
            </div>
          </Card>

          {/* User Responsibilities */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">User Responsibilities</h2>
            <div className="space-y-4 text-muted-foreground">
              <div>
                <h3 className="font-semibold text-foreground mb-2">Homeowners:</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Provide accurate job descriptions and requirements</li>
                  <li>Respond promptly to contractor inquiries</li>
                  <li>Make payments in accordance with agreed terms</li>
                  <li>Provide honest and fair reviews</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Contractors:</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Maintain valid licenses and insurance as required by state law</li>
                  <li>Provide accurate bids and complete work as described</li>
                  <li>Communicate clearly and professionally</li>
                  <li>Comply with all applicable laws and regulations</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Prohibited Activities */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Prohibited Activities</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>You agree not to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Use the Platform for any illegal purpose</li>
                <li>Post false, misleading, or fraudulent information</li>
                <li>Circumvent payment processing or fees</li>
                <li>Harass, abuse, or harm other users</li>
                <li>Attempt to gain unauthorized access to the Platform</li>
                <li>Interfere with or disrupt the Platform's operation</li>
                <li>Use automated systems to access the Platform without permission</li>
                <li>Violate any applicable laws or regulations</li>
              </ul>
            </div>
          </Card>

          {/* Payment Terms */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Payment Terms</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                Payments are processed through secure third-party payment processors. All payments are 
                held in escrow until job completion. Platform fees are clearly disclosed before payment.
              </p>
              <p>
                <strong className="text-foreground">Refunds:</strong> Refund policies vary by job type and 
                are subject to the specific terms agreed upon between homeowners and contractors.
              </p>
            </div>
          </Card>

          {/* Intellectual Property */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Intellectual Property</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                The Platform and its content, features, and functionality are owned by FairTradeWorker and 
                are protected by copyright, trademark, and other intellectual property laws.
              </p>
              <p>
                You retain ownership of content you post, but grant us a license to use, display, and 
                distribute your content on the Platform.
              </p>
            </div>
          </Card>

          {/* Limitation of Liability */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Limitation of Liability</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                FairTradeWorker acts as a marketplace platform and is not a party to contracts between 
                homeowners and contractors. We are not responsible for:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>The quality, safety, or legality of services provided</li>
                <li>The accuracy of contractor credentials or information</li>
                <li>Disputes between homeowners and contractors</li>
                <li>Any damages resulting from use of the Platform</li>
              </ul>
            </div>
          </Card>

          {/* Termination */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Termination</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                We may terminate or suspend your account immediately, without prior notice, for conduct 
                that we believe violates these Terms or is harmful to other users, us, or third parties.
              </p>
              <p>
                You may terminate your account at any time by contacting support.
              </p>
            </div>
          </Card>

          {/* Changes to Terms */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Changes to Terms</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                We reserve the right to modify these Terms at any time. We will notify users of material 
                changes via email or platform notification. Continued use of the Platform after changes 
                constitutes acceptance of the new Terms.
              </p>
            </div>
          </Card>

          {/* Contact Information */}
          <Card className="p-6 bg-primary/5">
            <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
            <div className="space-y-2 text-muted-foreground">
              <p>
                If you have questions about these Terms, please contact us:
              </p>
              <p>
                <strong className="text-foreground">Email:</strong> legal@fairtradeworker.com
              </p>
              <p>
                <strong className="text-foreground">Support:</strong> support@fairtradeworker.com
              </p>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
