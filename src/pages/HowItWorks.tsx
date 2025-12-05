import { motion } from 'framer-motion';
import { ArrowLeft, House, Hammer, MapTrifold, CreditCard, CheckCircle, ArrowRight, Question } from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

export function HowItWorks() {
  const homeownerSteps = [
    {
      step: 1,
      title: 'Post Your Job',
      description: 'Create a job posting with video, photos, or text description. It\'s completely free to post.',
      icon: House,
    },
    {
      step: 2,
      title: 'Receive Bids',
      description: 'Verified contractors in your area will submit competitive bids for your project.',
      icon: Hammer,
    },
    {
      step: 3,
      title: 'Compare & Choose',
      description: 'Review contractor profiles, ratings, and bids. Choose the best match for your needs.',
      icon: CheckCircle,
    },
    {
      step: 4,
      title: 'Secure Payment',
      description: 'Pay securely through our platform. Funds are held in escrow until work is completed.',
      icon: CreditCard,
    },
    {
      step: 5,
      title: 'Get Work Done',
      description: 'Contractor completes the work. You review and approve. Payment is released.',
      icon: ArrowRight,
    },
  ];

  const contractorSteps = [
    {
      step: 1,
      title: 'Create Profile',
      description: 'Sign up as a contractor, add your skills, licenses, and service areas.',
      icon: House,
    },
    {
      step: 2,
      title: 'Browse Jobs',
      description: 'Search and filter jobs in your area that match your skills and availability.',
      icon: Hammer,
    },
    {
      step: 3,
      title: 'Submit Bids',
      description: 'Review job details and submit competitive bids with your pricing and timeline.',
      icon: CheckCircle,
    },
    {
      step: 4,
      title: 'Get Hired',
      description: 'Homeowners review your bid and profile. When selected, you receive the job.',
      icon: ArrowRight,
    },
    {
      step: 5,
      title: 'Get Paid 100%',
      description: 'Complete the work. Receive 100% of your bid amount - zero platform fees.',
      icon: CreditCard,
    },
  ];

  const operatorSteps = [
    {
      step: 1,
      title: 'Claim Territory',
      description: 'First 300 territories are FREE forever. After that, FIPS-based pricing applies.',
      icon: MapTrifold,
    },
    {
      step: 2,
      title: 'Build Network',
      description: 'Recruit and manage local contractors in your territory. No recurring fees.',
      icon: House,
    },
    {
      step: 3,
      title: 'Receive Leads',
      description: 'Get exclusive access to job leads in your claimed territories.',
      icon: ArrowRight,
    },
    {
      step: 4,
      title: 'Manage Operations',
      description: 'Approve contractor bids, manage your network, and track performance.',
      icon: CheckCircle,
    },
  ];

  const faqs = [
    {
      question: 'How much does it cost to post a job?',
      answer: 'It\'s completely free to post a job. You only pay a $20 platform fee when the job is completed and paid.',
    },
    {
      question: 'Do contractors really keep 100% of earnings?',
      answer: 'Yes! Contractors keep 100% of their job earnings. We don\'t take any percentage-based fees.',
    },
    {
      question: 'How do territory operators make money?',
      answer: 'Operators build contractor networks and receive exclusive leads in their territories. First 300 territories are FREE forever.',
    },
    {
      question: 'Is payment secure?',
      answer: 'Yes, all payments are processed through secure escrow. Funds are held until work is completed.',
    },
    {
      question: 'What if I\'m not satisfied with the work?',
      answer: 'We have a dispute resolution process. Funds remain in escrow until both parties are satisfied.',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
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
          
          <div className="text-center mb-8">
            <h1 className="text-5xl font-bold mb-4">How It Works</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Simple, transparent, and fair. See how FairTradeWorker works for homeowners, 
              contractors, and territory operators.
            </p>
          </div>
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="homeowner" className="mb-12">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="homeowner">For Homeowners</TabsTrigger>
            <TabsTrigger value="contractor">For Contractors</TabsTrigger>
            <TabsTrigger value="operator">For Operators</TabsTrigger>
          </TabsList>

          {/* Homeowner Tab */}
          <TabsContent value="homeowner">
            <div className="space-y-8">
              {homeownerSteps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="p-6">
                    <div className="flex items-start gap-6">
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                          <Badge className="text-2xl font-bold w-12 h-12 rounded-full flex items-center justify-center">
                            {step.step}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <step.icon className="w-6 h-6 text-primary" weight="duotone" />
                          <h3 className="text-2xl font-bold">{step.title}</h3>
                        </div>
                        <p className="text-muted-foreground text-lg">{step.description}</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          {/* Contractor Tab */}
          <TabsContent value="contractor">
            <div className="space-y-8">
              {contractorSteps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="p-6">
                    <div className="flex items-start gap-6">
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                          <Badge className="text-2xl font-bold w-12 h-12 rounded-full flex items-center justify-center">
                            {step.step}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <step.icon className="w-6 h-6 text-primary" weight="duotone" />
                          <h3 className="text-2xl font-bold">{step.title}</h3>
                        </div>
                        <p className="text-muted-foreground text-lg">{step.description}</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          {/* Operator Tab */}
          <TabsContent value="operator">
            <div className="space-y-8">
              {operatorSteps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="p-6">
                    <div className="flex items-start gap-6">
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                          <Badge className="text-2xl font-bold w-12 h-12 rounded-full flex items-center justify-center">
                            {step.step}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <step.icon className="w-6 h-6 text-primary" weight="duotone" />
                          <h3 className="text-2xl font-bold">{step.title}</h3>
                        </div>
                        <p className="text-muted-foreground text-lg">{step.description}</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* FAQ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-12"
        >
          <h2 className="text-3xl font-bold mb-6 text-center flex items-center justify-center gap-2">
            <Question className="w-8 h-8 text-primary" />
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index} className="p-6">
                <h3 className="text-xl font-bold mb-2">{faq.question}</h3>
                <p className="text-muted-foreground">{faq.answer}</p>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="p-8 bg-primary/5 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-lg text-muted-foreground mb-6">
              Join thousands of homeowners, contractors, and operators using FairTradeWorker.
            </p>
            <div className="flex gap-4 justify-center">
              <PushableButton size="lg" color="#008bf8">
                Sign Up Free
              </PushableButton>
              <PushableButton size="lg" color="#f3f4f6" className="border-2 border-primary">
                Learn More
              </PushableButton>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
