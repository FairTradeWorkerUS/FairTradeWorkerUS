import { motion } from 'framer-motion';
import { ArrowLeft, Users, Target, Heart, Lightbulb, ShieldCheck, Rocket, Handshake } from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Badge } from '@/components/ui/badge';

export function AboutUs() {
  const values = [
    {
      icon: Heart,
      title: 'Fairness First',
      description: 'Contractors keep 100% of their earnings. No percentage-based fees that eat into their profits.',
    },
    {
      icon: ShieldCheck,
      title: 'Transparency Always',
      description: 'Clear, upfront pricing with no hidden costs. Honest communication at every step.',
    },
    {
      icon: Lightbulb,
      title: 'Innovation Driven',
      description: 'AI-powered matching, route optimization, and market intelligence to improve the industry.',
    },
    {
      icon: Handshake,
      title: 'Community Focused',
      description: 'Operators build networks, contractors support each other, homeowners get quality service.',
    },
  ];

  const team = [
    {
      name: 'Leadership Team',
      role: 'Vision & Strategy',
      description: 'Experienced professionals from tech, construction, and marketplace industries.',
    },
    {
      name: 'Engineering',
      role: 'Platform Development',
      description: 'Building scalable infrastructure and intelligent systems.',
    },
    {
      name: 'Operations',
      role: 'Community & Support',
      description: 'Ensuring smooth experiences for all platform users.',
    },
  ];

  const milestones = [
    { year: '2024', event: 'Platform Concept & Development' },
    { year: '2025', event: 'Launch with Zero-Fee Model' },
    { year: '2026', event: 'Intelligence Platform Unlock' },
    { year: '2027+', event: 'Industry Transformation' },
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
            <h1 className="text-5xl font-bold mb-4">About FairTradeWorker</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Revolutionizing the home services industry by creating a fair, transparent, 
              and efficient marketplace that benefits everyone.
            </p>
          </div>
        </motion.div>

        {/* Mission */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <Card className="p-8 bg-primary/5">
            <div className="flex items-start gap-6">
              <div className="p-4 rounded-lg bg-primary/10">
                <Target className="w-12 h-12 text-primary" weight="duotone" />
              </div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                  FairTradeWorker exists to revolutionize the home services industry by creating a fair, 
                  transparent, and efficient marketplace that benefits everyone. We believe that tradespeople 
                  deserve to keep what they earn and that operators should build networks, not pay into them.
                </p>
                <div className="grid md:grid-cols-2 gap-4 mt-6">
                  <div>
                    <h3 className="font-semibold mb-2">For Contractors</h3>
                    <p className="text-muted-foreground">
                      Keep 100% of your earnings. Zero platform fees. Build your business without middlemen.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">For Operators</h3>
                    <p className="text-muted-foreground">
                      First 300 territories FREE forever. Build networks, not pay into them.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Values */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-3xl font-bold mb-6 text-center">Our Core Values</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {values.map((value, index) => (
              <Card key={index} className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <value.icon className="w-8 h-8 text-primary" weight="duotone" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">{value.title}</h3>
                    <p className="text-muted-foreground">{value.description}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Story */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-12"
        >
          <Card className="p-8">
            <div className="flex items-start gap-6">
              <div className="p-4 rounded-lg bg-primary/10">
                <Rocket className="w-12 h-12 text-primary" weight="duotone" />
              </div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-4">Our Story</h2>
                <div className="space-y-4 text-muted-foreground">
                  <p>
                    FairTradeWorker was founded on the principle that the home services industry needs 
                    fundamental change. Traditional platforms extract 15-30% from every job, leaving 
                    contractors with less than they deserve.
                  </p>
                  <p>
                    We're building a platform where fairness prevails, transparency wins, quality matters, 
                    and innovation drives growth. Our zero-fee model for contractors and operators is 
                    unprecedented in the industry.
                  </p>
                  <p>
                    Since our launch, we've connected thousands of homeowners with verified contractors, 
                    processed millions in job value, and created a sustainable marketplace that values 
                    skilled tradespeople.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Milestones */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-12"
        >
          <h2 className="text-3xl font-bold mb-6 text-center">Our Journey</h2>
          <div className="space-y-4">
            {milestones.map((milestone, index) => (
              <Card key={index} className="p-6">
                <div className="flex items-center gap-4">
                  <Badge variant="outline" className="text-lg px-4 py-2">
                    {milestone.year}
                  </Badge>
                  <p className="text-lg">{milestone.event}</p>
                </div>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Team */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-12"
        >
          <h2 className="text-3xl font-bold mb-6 text-center flex items-center justify-center gap-2">
            <Users className="w-8 h-8 text-primary" />
            Our Team
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {team.map((member, index) => (
              <Card key={index} className="p-6 text-center">
                <h3 className="text-xl font-bold mb-2">{member.name}</h3>
                <p className="text-primary mb-3">{member.role}</p>
                <p className="text-muted-foreground">{member.description}</p>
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
            <h2 className="text-3xl font-bold mb-4">Join Our Mission</h2>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl mx-auto">
              Whether you're a contractor, homeowner, or territory operator, we'd love to have you 
              join our community.
            </p>
            <div className="flex gap-4 justify-center">
              <PushableButton size="lg" color="#008bf8">
                Get Started
              </PushableButton>
              <PushableButton size="lg" color="#f3f4f6" className="border-2 border-primary">
                Contact Us
              </PushableButton>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
