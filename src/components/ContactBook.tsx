import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AddressBook,
  User as UserIcon,
  Phone,
  Envelope,
  MapPin,
  Briefcase,
  MagnifyingGlass,
  Funnel,
  X,
  ChatCircle,
  Star,
  Calendar,
  Clock,
  ArrowLeft,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataStore } from '@/lib/store';
import type { User, Job } from '@/lib/types';
import { toast } from 'sonner';

interface Contact {
  id: string;
  userId: string;
  contactUserId: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  contactAvatar?: string;
  contactRole: string;
  jobId: string;
  jobTitle: string;
  relationshipType: 'homeowner-contractor' | 'contractor-subcontractor' | 'homeowner-subcontractor';
  createdAt: Date;
  lastInteraction?: Date;
  totalJobsTogether: number;
}

export function ContactBook({ currentUser, onBack }: { currentUser: User | null; onBack?: () => void }) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadContacts();
    }
  }, [currentUser]);

  const loadContacts = async () => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const contactsMap = new Map<string, Contact>();

      // Find all jobs where current user is involved
      const relevantJobs = allJobs.filter(job => {
        if (currentUser.role === 'homeowner') {
          return job.homeownerId === currentUser.id;
        } else if (currentUser.role === 'contractor' || currentUser.role === 'subcontractor') {
          // Jobs where user is the contractor
          if (job.contractorId === currentUser.id) return true;
          // Jobs where user has a bid
          if (job.bids.some(bid => bid.contractorId === currentUser.id)) return true;
          // Sub-jobs where user is involved
          if (job.parentJobId) {
            const parentJob = allJobs.find(j => j.id === job.parentJobId);
            if (parentJob?.contractorId === currentUser.id) return true;
          }
        }
        return false;
      });

      // Extract contacts from jobs
      for (const job of relevantJobs) {
        if (currentUser.role === 'homeowner') {
          // Homeowner contacts: contractors who bid or were assigned
          const contractors = new Set<string>();
          
          // Add contractor if assigned
          if (job.contractorId) {
            contractors.add(job.contractorId);
          }
          
          // Add contractors who bid
          job.bids.forEach(bid => {
            if (bid.contractorId) {
              contractors.add(bid.contractorId);
            }
          });

          // Add subcontractors from sub-jobs
          const subJobs = allJobs.filter(j => j.parentJobId === job.id);
          subJobs.forEach(subJob => {
            if (subJob.contractorId) {
              contractors.add(subJob.contractorId);
            }
          });

          for (const contractorId of contractors) {
            if (contractorId === currentUser.id) continue;
            
            const contactKey = `${currentUser.id}-${contractorId}`;
            if (!contactsMap.has(contactKey)) {
              // Get contractor user data (in real app, fetch from users table)
              const relationshipType = subJobs.some(sj => sj.contractorId === contractorId)
                ? 'homeowner-subcontractor'
                : 'homeowner-contractor';
              
              contactsMap.set(contactKey, {
                id: contactKey,
                userId: currentUser.id,
                contactUserId: contractorId,
                contactName: `Contractor ${contractorId.slice(0, 8)}`, // Placeholder
                contactEmail: `contractor-${contractorId.slice(0, 8)}@example.com`, // Placeholder
                contactRole: 'contractor',
                jobId: job.id,
                jobTitle: job.title,
                relationshipType,
                createdAt: job.createdAt,
                totalJobsTogether: 1,
              });
            } else {
              const contact = contactsMap.get(contactKey)!;
              contact.totalJobsTogether += 1;
              if (!contact.lastInteraction || job.updatedAt > contact.lastInteraction) {
                contact.lastInteraction = job.updatedAt;
              }
            }
          }
        } else if (currentUser.role === 'contractor' || currentUser.role === 'subcontractor') {
          // Contractor contacts: homeowners and subcontractors
          
          // Homeowner contacts
          if (job.homeownerId && job.homeownerId !== currentUser.id) {
            const contactKey = `${currentUser.id}-${job.homeownerId}`;
            if (!contactsMap.has(contactKey)) {
              contactsMap.set(contactKey, {
                id: contactKey,
                userId: currentUser.id,
                contactUserId: job.homeownerId,
                contactName: `Homeowner ${job.homeownerId.slice(0, 8)}`, // Placeholder
                contactEmail: `homeowner-${job.homeownerId.slice(0, 8)}@example.com`, // Placeholder
                contactRole: 'homeowner',
                jobId: job.id,
                jobTitle: job.title,
                relationshipType: 'homeowner-contractor',
                createdAt: job.createdAt,
                totalJobsTogether: 1,
              });
            } else {
              const contact = contactsMap.get(contactKey)!;
              contact.totalJobsTogether += 1;
              if (!contact.lastInteraction || job.updatedAt > contact.lastInteraction) {
                contact.lastInteraction = job.updatedAt;
              }
            }
          }

          // Subcontractor contacts (if this contractor posted sub-jobs)
          if (job.postedByContractor && job.contractorId === currentUser.id) {
            const subJobs = allJobs.filter(j => j.parentJobId === job.id);
            subJobs.forEach(subJob => {
              if (subJob.contractorId && subJob.contractorId !== currentUser.id) {
                const contactKey = `${currentUser.id}-${subJob.contractorId}`;
                if (!contactsMap.has(contactKey)) {
                  contactsMap.set(contactKey, {
                    id: contactKey,
                    userId: currentUser.id,
                    contactUserId: subJob.contractorId,
                    contactName: `Subcontractor ${subJob.contractorId.slice(0, 8)}`, // Placeholder
                    contactEmail: `subcontractor-${subJob.contractorId.slice(0, 8)}@example.com`, // Placeholder
                    contactRole: 'subcontractor',
                    jobId: subJob.id,
                    jobTitle: subJob.title,
                    relationshipType: 'contractor-subcontractor',
                    createdAt: subJob.createdAt,
                    totalJobsTogether: 1,
                  });
                } else {
                  const contact = contactsMap.get(contactKey)!;
                  contact.totalJobsTogether += 1;
                  if (!contact.lastInteraction || subJob.updatedAt > contact.lastInteraction) {
                    contact.lastInteraction = subJob.updatedAt;
                  }
                }
              }
            });
          }
        }
      }

      setContacts(Array.from(contactsMap.values()));
    } catch (error) {
      console.error('Failed to load contacts:', error);
      toast.error('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = 
      contact.contactName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.contactEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.jobTitle.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = filterRole === 'all' || contact.contactRole === filterRole;
    
    return matchesSearch && matchesRole;
  });

  const contactsByRole = {
    all: filteredContacts,
    homeowner: filteredContacts.filter(c => c.contactRole === 'homeowner'),
    contractor: filteredContacts.filter(c => c.contactRole === 'contractor'),
    subcontractor: filteredContacts.filter(c => c.contactRole === 'subcontractor'),
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'homeowner': return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300';
      case 'contractor': return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300';
      case 'subcontractor': return 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getRelationshipLabel = (type: string) => {
    switch (type) {
      case 'homeowner-contractor': return 'Worked together on job';
      case 'contractor-subcontractor': return 'Hired for sub-job';
      case 'homeowner-subcontractor': return 'Subcontractor on job';
      default: return 'Connected via job';
    }
  };

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="glass-card">
          <CardContent className="p-8 text-center">
            <AddressBook className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-semibold mb-2">Please log in to view your contacts</p>
            <p className="text-sm text-muted-foreground">
              Contacts are automatically created when you work on jobs with other users.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <Card className="glass-card border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AddressBook className="w-6 h-6" weight="fill" />
              <CardTitle className="text-2xl font-bold">Contact Book</CardTitle>
            </div>
            {onBack && (
              <Button variant="outline" onClick={onBack} className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Messages
              </Button>
            )}
            <Badge variant="outline" className="text-sm">
              {contacts.length} {contacts.length === 1 ? 'contact' : 'contacts'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Your contacts are automatically created when you work on jobs together. 
            Contacts can only be made through completed or active jobs.
          </p>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search contacts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="px-3 py-2 rounded-md border bg-background text-sm"
              >
                <option value="all">All Roles</option>
                <option value="homeowner">Homeowners</option>
                <option value="contractor">Contractors</option>
                <option value="subcontractor">Subcontractors</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-sm text-muted-foreground">Loading contacts...</p>
          </div>
        </div>
      ) : filteredContacts.length === 0 ? (
        <Card className="glass-card">
          <CardContent className="p-12 text-center">
            <AddressBook className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-lg font-semibold mb-2">No contacts found</p>
            <p className="text-sm text-muted-foreground mb-4">
              {searchQuery || filterRole !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Start working on jobs to build your contact network. Contacts are automatically created when you collaborate on projects.'}
            </p>
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setFilterRole('all');
                }}
                className="text-sm text-primary hover:underline"
              >
                Clear filters
              </button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredContacts.map((contact, index) => (
            <motion.div
              key={contact.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Card className="glass-card hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={contact.contactAvatar} />
                      <AvatarFallback>
                        {contact.contactName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="font-semibold text-base truncate">{contact.contactName}</h3>
                        <Badge className={`text-xs ${getRoleBadgeColor(contact.contactRole)}`}>
                          {contact.contactRole}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{contact.contactEmail}</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Briefcase className="w-4 h-4" />
                      <span className="truncate">{contact.jobTitle}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>{contact.totalJobsTogether} {contact.totalJobsTogether === 1 ? 'job' : 'jobs'} together</span>
                    </div>
                    {contact.lastInteraction && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs">
                          Last: {new Date(contact.lastInteraction).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground">
                        {getRelationshipLabel(contact.relationshipType)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      className="flex-1 px-3 py-2 text-sm rounded-md border hover:bg-muted transition-colors flex items-center justify-center gap-2"
                      onClick={() => {
                        // Navigate to messages with this contact
                        toast.info('Opening messages...');
                      }}
                    >
                      <ChatCircle className="w-4 h-4" />
                      Message
                    </button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

