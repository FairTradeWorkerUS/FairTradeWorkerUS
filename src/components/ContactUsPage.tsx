import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Envelope, 
  Phone, 
  MapPin, 
  Clock,
  PaperPlaneTilt,
  CheckCircle,
  ChatCircle,
  User
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export function ContactUsPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    category: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Save to Supabase
      if (supabase) {
        const { error } = await supabase.from('contact_submissions').insert({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: formData.subject,
          category: formData.category,
          message: formData.message,
          status: 'new',
          created_at: new Date().toISOString(),
        });

        if (error) throw error;
      }

      setSubmitted(true);
      toast.success('Message sent! We\'ll get back to you soon.');
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        category: '',
        message: '',
      });

      setTimeout(() => setSubmitted(false), 3000);
    } catch (error) {
      console.error('Error submitting contact form:', error);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        {/* Header */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center justify-center mb-4"
          >
            <div className="p-4 rounded-2xl bg-primary/10">
              <ChatCircle className="w-12 h-12 text-primary" weight="fill" />
            </div>
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-bold">Contact Us</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Have a question? We're here to help. Get in touch with our team.
          </p>
          <Badge variant="secondary" className="mt-2">
            11 Contact Categories Available
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Info Cards */}
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Envelope className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Email</h3>
                    <a href="mailto:support@fairtradeworker.com" className="text-muted-foreground hover:text-primary">
                      support@fairtradeworker.com
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Phone</h3>
                    <a href="tel:+18005551234" className="text-muted-foreground hover:text-primary">
                      (800) 555-1234
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Clock className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Hours</h3>
                    <p className="text-muted-foreground text-sm">
                      Mon-Fri: 9am - 6pm EST<br />
                      Sat: 10am - 4pm EST<br />
                      Sun: Closed
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Address</h3>
                    <p className="text-muted-foreground text-sm">
                      123 Trade Street<br />
                      Austin, TX 78701<br />
                      United States
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form - More User Intuitive */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ChatCircle className="w-5 h-5" />
                  Send us a Message
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-2">
                  Fill out the form below and we'll respond within 24 hours. All fields marked with * are required.
                </p>
              </CardHeader>
              <CardContent>
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12"
                  >
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" weight="fill" />
                    <h3 className="text-xl font-semibold mb-2">Message Sent Successfully!</h3>
                    <p className="text-muted-foreground mb-4">
                      We've received your message and will get back to you within 24 hours.
                    </p>
                    <Button variant="outline" onClick={() => setSubmitted(false)}>
                      Send Another Message
                    </Button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Personal Information Section */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <User className="w-4 h-4" />
                        Personal Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name" className="text-sm font-medium">
                            Full Name *
                            <span className="text-xs text-muted-foreground ml-1 font-normal">(as it appears on your account)</span>
                          </Label>
                          <Input
                            id="name"
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            className="h-11"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email" className="text-sm font-medium">
                            Email Address *
                            <span className="text-xs text-muted-foreground ml-1 font-normal">(we'll respond here)</span>
                          </Label>
                          <Input
                            id="email"
                            type="email"
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                            className="h-11"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="phone" className="text-sm font-medium">
                          Phone Number
                          <span className="text-xs text-muted-foreground ml-1 font-normal">(optional - for urgent matters)</span>
                        </Label>
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="(555) 123-4567"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="h-11 mt-2"
                        />
                      </div>
                    </div>

                    <Separator />

                    {/* Inquiry Details Section */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <ChatCircle className="w-4 h-4" />
                        Inquiry Details
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="category" className="text-sm font-medium">
                            Category *
                            <span className="text-xs text-muted-foreground ml-1 font-normal">(helps us route your inquiry)</span>
                          </Label>
                          <Select
                            value={formData.category}
                            onValueChange={(value) => setFormData({ ...formData, category: value })}
                            required
                          >
                            <SelectTrigger className="h-11">
                              <SelectValue placeholder="Choose a category..." />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="general">📋 General Inquiry</SelectItem>
                              <SelectItem value="support">🔧 Technical Support</SelectItem>
                              <SelectItem value="billing">💳 Billing Question</SelectItem>
                              <SelectItem value="partnership">🤝 Partnership</SelectItem>
                              <SelectItem value="feedback">💬 Feedback</SelectItem>
                              <SelectItem value="contractor">👷 Contractor Application</SelectItem>
                              <SelectItem value="territory">🗺️ Territory Questions</SelectItem>
                              <SelectItem value="warranty">🛡️ Warranty Claim</SelectItem>
                              <SelectItem value="api">🔌 API Access</SelectItem>
                              <SelectItem value="media">📰 Media Inquiry</SelectItem>
                              <SelectItem value="other">❓ Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="subject" className="text-sm font-medium">
                            Subject *
                            <span className="text-xs text-muted-foreground ml-1 font-normal">(brief summary)</span>
                          </Label>
                          <Input
                            id="subject"
                            placeholder="e.g., Question about billing"
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            required
                            className="h-11"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="message" className="text-sm font-medium">
                          Message *
                          <span className="text-xs text-muted-foreground ml-1 font-normal">(provide as much detail as possible)</span>
                        </Label>
                        <Textarea
                          id="message"
                          placeholder="Please describe your inquiry in detail. Include any relevant information that will help us assist you better..."
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                          rows={6}
                          required
                          className="resize-none"
                        />
                        <p className="text-xs text-muted-foreground">
                          {formData.message.length} characters
                        </p>
                      </div>
                    </div>

                    <Separator />

                    <Button
                      type="submit"
                      disabled={submitting}
                      className="w-full"
                      size="lg"
                    >
                      {submitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Sending...
                        </>
                      ) : (
                        <>
                          <PaperPlaneTilt className="w-4 h-4 mr-2" />
                          Send Message
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

