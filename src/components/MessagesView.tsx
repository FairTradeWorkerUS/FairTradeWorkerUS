import { useState, useEffect } from 'react';
import { useKV } from '@/hooks/useKV';
import { 
  ChatCircle, 
  MagnifyingGlass, 
  PaperPlaneRight,
  Smiley,
  Paperclip,
  DotsThree,
  Plus,
  X,
  Briefcase,
  User,
  AddressBook,
  FileText,
  Phone,
  VideoCamera
} from '@phosphor-icons/react';
import { ContactBook } from '@/components/ContactBook';
import { MessageTemplates } from '@/components/MessageTemplates';
// Depth Pack v2.0 - Messaging Features
import { SafeMessaging } from './Messaging/SafeMessaging';
import { SmartTemplates } from './Messaging/SmartTemplates';
import { AutoStatus } from './Messaging/AutoStatus';
import { VideoConsult } from './Communication/VideoConsult';
import { Broadcast } from './Messaging/Broadcast';
import { Translation } from './Communication/Translation';
import { Input } from '@/components/ui/input';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import { toast } from 'sonner';
import { dataStore } from '@/lib/store';
import type { Job, User as UserType } from '@/lib/types';
import { EmptyState } from './EmptyState';
import { LoadingState, SkeletonLoader } from './EnhancedLoadingState';
import { EnhancedExport } from './EnhancedExport';

interface Message {
  id: string;
  text: string;
  sender: 'me' | 'them';
  time: string;
}

interface Conversation {
  id: number;
  name: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
  avatar: string;
  online: boolean;
  phone?: string;
}

interface MessagesViewProps {
  userId: string;
}

export function MessagesView({ userId }: MessagesViewProps) {
  const [selectedConversation, setSelectedConversation] = useState<number | null>(0);
  const [messageInput, setMessageInput] = useState('');
  const [showNewMessageDialog, setShowNewMessageDialog] = useState(false);
  const [showContacts, setShowContacts] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [activeTab, setActiveTab] = useState<'messages'>('messages');
  const [jobContacts, setJobContacts] = useState<Array<{ user: UserType; job: Job; role: string }>>([]);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [conversations, setConversations] = useKV<Conversation[]>('conversations', [
    {
      id: 0,
      name: 'Elite Home Services',
      lastMessage: 'We can start the project next Monday',
      timestamp: '2m ago',
      unread: 2,
      avatar: 'E',
      online: true,
    },
    {
      id: 1,
      name: 'Quick Fix Plumbing',
      lastMessage: 'Thanks for choosing us!',
      timestamp: '1h ago',
      unread: 0,
      avatar: 'Q',
      online: false,
    },
    {
      id: 2,
      name: 'ColorCraft Painters',
      lastMessage: 'Color samples are ready',
      timestamp: '3h ago',
      unread: 1,
      avatar: 'C',
      online: true,
    },
  ]);

  const [messages, setMessages] = useKV<Record<number, Message[]>>('messages', {
    0: [
      { id: '1', text: 'Hi! I saw your project posting', sender: 'them', time: '10:30 AM' },
      { id: '2', text: 'Hello! Yes, I need help with kitchen remodeling', sender: 'me', time: '10:32 AM' },
      { id: '3', text: 'We can start the project next Monday', sender: 'them', time: '10:35 AM' },
      { id: '4', text: 'That works perfectly! What time?', sender: 'me', time: '10:36 AM' },
    ],
    1: [
      { id: '1', text: 'Thank you for your quote', sender: 'me', time: '9:15 AM' },
      { id: '2', text: 'Thanks for choosing us!', sender: 'them', time: '9:20 AM' },
    ],
    2: [
      { id: '1', text: 'What colors do you recommend?', sender: 'me', time: '8:00 AM' },
      { id: '2', text: 'Color samples are ready', sender: 'them', time: '8:30 AM' },
    ],
  });

  const currentMessages = selectedConversation !== null ? ((messages || {})[selectedConversation] || []) : [];

  // Load job contacts when dialog opens
  useEffect(() => {
    if (showNewMessageDialog) {
      loadJobContacts();
    }
  }, [showNewMessageDialog, userId]);

  const loadJobContacts = async () => {
    try {
      const user = await dataStore.getCurrentUser();
      setCurrentUser(user);
      if (!user) return;

      const allJobs = await dataStore.getJobs();
      const allUsers = await dataStore.getUsers();
      const contacts: Array<{ user: UserType; job: Job; role: string }> = [];

      if (user.role === 'homeowner') {
        // Find contractors/subcontractors working on homeowner's jobs
        const myJobs = allJobs.filter(j => j.homeownerId === user.id && j.contractorId);
        myJobs.forEach(job => {
          const contractor = allUsers.find(u => u.id === job.contractorId);
          if (contractor && !contacts.find(c => c.user.id === contractor.id)) {
            contacts.push({ user: contractor, job, role: 'contractor' });
          }
        });
      } else if (user.role === 'contractor' || user.role === 'subcontractor') {
        // Find homeowners and subcontractors
        const myJobs = allJobs.filter(j => j.contractorId === user.id);
        myJobs.forEach(job => {
          // Add homeowner
          if (job.homeownerId) {
            const homeowner = allUsers.find(u => u.id === job.homeownerId);
            if (homeowner && !contacts.find(c => c.user.id === homeowner.id)) {
              contacts.push({ user: homeowner, job, role: 'homeowner' });
            }
          }
        });

        // Find subcontractors (jobs posted by this contractor)
        const subJobs = allJobs.filter(j => j.postedByContractor === true && j.contractorId === user.id);
        subJobs.forEach(job => {
          // Subcontractor would be the one who accepted/bid on this sub-job
          // For now, we'll show jobs where contractor posted them
        });
      }

      setJobContacts(contacts);
    } catch (error) {
      console.error('Failed to load job contacts:', error);
      toast.error('Failed to load contacts');
    }
  };

  const handleNewMessage = (contact: { user: UserType; job: Job; role: string }) => {
    // Create or find existing conversation
    const existingConv = conversations.find(c => c.name === contact.user.name);
    if (existingConv) {
      setSelectedConversation(existingConv.id);
    } else {
      // Create new conversation
      const newConv: Conversation = {
        id: conversations.length,
        name: contact.user.name,
        lastMessage: `Job: ${contact.job.title || 'Untitled'}`,
        timestamp: 'Just now',
        unread: 0,
        avatar: contact.user.name.charAt(0).toUpperCase(),
        online: false,
      };
      setConversations([...conversations, newConv]);
      setSelectedConversation(newConv.id);
    }
    setShowNewMessageDialog(false);
  };

  const handleSend = () => {
    if (messageInput.trim() && selectedConversation !== null) {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      
      const newMessage: Message = {
        id: `${Date.now()}`,
        text: messageInput.trim(),
        sender: 'me',
        time: timeStr,
      };

      setMessages((currentMessages) => ({
        ...(currentMessages || {}),
        [selectedConversation]: [...((currentMessages || {})[selectedConversation] || []), newMessage],
      }));

      setConversations((currentConvos) => 
        (currentConvos || []).map(conv => 
          conv.id === selectedConversation 
            ? { ...conv, lastMessage: messageInput.trim(), timestamp: 'Just now' }
            : conv
        )
      );

      setMessageInput('');
      toast.success('Message sent');
    }
  };

  if (showContacts) {
    return <ContactBook currentUser={currentUser} onBack={() => setShowContacts(false)} />;
  }

  return (
    <div className="space-y-6 h-[calc(100vh-12rem)]">
      <div className="mb-4">
        <FeatureExplanation
          title="Messaging System"
          description="Communicate directly with contractors, homeowners, and team members. Send messages, share files, and coordinate projects all in one place."
          features={[
            "Real-time messaging with contractors and homeowners",
            "Search conversations and contacts",
            "Share files and photos",
            "Message templates for quick responses"
          ]}
          linkTo="#help"
          linkText="Learn about messaging"
          variant="info"
          defaultOpen={false}
        />
      </div>

      <div className="w-full">
        <div className="mb-6">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold">Messages</h2>
            <HelpIcon
              content="View and manage all your conversations. Send messages, share files, and coordinate with contractors or homeowners."
              variant="tooltip"
              size="sm"
            />
          </div>
        </div>

        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
              <Card className="glass-card rounded-3xl h-full flex flex-col">
                <div className="p-6 border-b border-border/50">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <h2 className="text-2xl font-bold">Messages</h2>
                      <HelpIcon
                        content="Browse all your conversations. Click any conversation to view messages. Use search to find specific conversations."
                        variant="tooltip"
                        size="sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setShowContacts(true)}>
                        <AddressBook className="w-4 h-4 mr-2" />
                        Contacts
                      </Button>
                      <Button size="sm" onClick={() => setShowNewMessageDialog(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        New
                      </Button>
                    </div>
                  </div>
                  <div className="relative">
                    <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search conversations..."
                      className="pl-10 bg-background/50 border-border/50 rounded-2xl"
                    />
                  </div>
                </div>

          <ScrollArea className="flex-1 p-2">
            <div className="space-y-2">
              {(conversations || []).map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv.id)}
                  className={`w-full p-4 rounded-2xl text-left transition-all ${
                    selectedConversation === conv.id
                      ? 'bg-primary/10 border border-primary/30'
                      : 'hover:bg-background/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback className="text-white" style={{ backgroundColor: 'var(--primary)' }}>
                          {conv.avatar}
                        </AvatarFallback>
                      </Avatar>
                      {conv.online && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-accent rounded-full border-2 border-background" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-semibold truncate">{conv.name}</p>
                        <p className="text-xs text-muted-foreground">{conv.timestamp}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground truncate">
                          {conv.lastMessage}
                        </p>
                        {conv.unread > 0 && (
                          <span className="ml-2 w-5 h-5 bg-accent rounded-full text-xs text-white flex items-center justify-center flex-shrink-0">
                            {conv.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </Card>
      </div>

      <div className="md:col-span-2">
        <Card className="glass-card rounded-3xl h-full flex flex-col">
          {selectedConversation !== null ? (
            <>
              <div className="p-6 border-b border-border/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                      {(conversations || [])[selectedConversation]?.avatar || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{(conversations || [])[selectedConversation]?.name || 'Unknown'}</p>
                    <p className="text-sm text-muted-foreground">
                      {(conversations || [])[selectedConversation]?.online ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => {
                      // Initiate voice call
                      const phoneNumber = conversations.find(c => c.id === selectedConversation)?.phone || '';
                      if (phoneNumber) {
                        window.location.href = `tel:${phoneNumber}`;
                        toast.success('Initiating call...');
                      } else {
                        toast.info('Phone number not available. Opening call interface...');
                        // Simulate call interface
                        const callWindow = window.open('', '_blank', 'width=400,height=600');
                        if (callWindow) {
                          callWindow.document.write(`
                            <html>
                              <head><title>Voice Call</title></head>
                              <body style="font-family: Arial; padding: 20px; text-align: center;">
                                <h2>Voice Call</h2>
                                <p>Calling: ${conversations.find(c => c.id === selectedConversation)?.name || 'Unknown'}</p>
                                <button onclick="window.close()" style="padding: 10px 20px; margin: 10px; background: #ef4444; color: white; border: none; border-radius: 5px; cursor: pointer;">End Call</button>
                              </body>
                            </html>
                          `);
                        }
                      }
                    }}
                    title="Voice Call"
                    className="hover:bg-primary/10"
                  >
                    <Phone className="w-5 h-5" weight="duotone" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      // Initiate video call
                      const conversation = conversations.find(c => c.id === selectedConversation);
                      const contactName = conversation?.name || 'Unknown';
                      
                      toast.success('Starting video call...');
                      const videoWindow = window.open('', '_blank', 'width=800,height=600');
                      if (videoWindow) {
                        videoWindow.document.write(`
                          <html>
                            <head><title>Video Call</title></head>
                            <body style="font-family: Arial; padding: 20px; text-align: center; background: #000; color: #fff;">
                              <h2>Video Call</h2>
                              <p>Calling: ${contactName}</p>
                              <div style="width: 100%; height: 400px; background: #333; border-radius: 10px; margin: 20px 0; display: flex; align-items: center; justify-content: center;">
                                <p>Video feed would appear here</p>
                              </div>
                              <button onclick="window.close()" style="padding: 10px 20px; margin: 10px; background: #ef4444; color: white; border: none; border-radius: 5px; cursor: pointer;">End Call</button>
                            </body>
                          </html>
                        `);
                      }
                    }}
                    title="Video Call"
                    className="hover:bg-primary/10"
                  >
                    <VideoCamera className="w-5 h-5" weight="duotone" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <DotsThree className="w-6 h-6" weight="bold" />
                  </Button>
                </div>
              </div>

              <ScrollArea className="flex-1 p-6">
                <div className="space-y-4">
                    {currentMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[70%] ${
                            message.sender === 'me'
                              ? 'bg-primary text-primary-foreground'
                              : 'glass'
                          } rounded-2xl px-4 py-3`}
                        >
                          <p>{message.text}</p>
                          <p className={`text-xs mt-1 ${
                            message.sender === 'me' 
                              ? 'text-primary-foreground/70' 
                              : 'text-muted-foreground'
                          }`}>
                            {message.time}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </ScrollArea>

              <div className="p-6 border-t border-border/50 space-y-3">
                {/* Smart Templates */}
                {currentUser && currentUser.role === 'contractor' && (
                  <SmartTemplates
                    onSelectTemplate={(template) => setMessageInput(template)}
                  />
                )}
                
                {/* Safe Messaging */}
                <SafeMessaging
                  messageContent={messageInput}
                  onMessageSend={handleSend}
                  onReport={() => toast.info('Report submitted')}
                />
                
                {/* Translation */}
                {messageInput && (
                  <Translation
                    originalText={messageInput}
                    originalLanguage="en"
                    targetLanguage="en"
                    onTranslate={async (text, lang) => {
                      // Mock translation - replace with actual API call
                      return text;
                    }}
                  />
                )}
                
                <div className="flex gap-3">
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Paperclip className="w-5 h-5" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="rounded-full"
                    onClick={() => setShowTemplates(true)}
                    title="Message Templates"
                  >
                    <FileText className="w-5 h-5" />
                  </Button>
                  <Input
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    className="flex-1 bg-background/50 border-border/50 rounded-2xl"
                  />
                  <VideoConsult
                    threadId={selectedConversation?.toString() || ''}
                    onStartCall={() => toast.info('Starting video call...')}
                    onEndCall={() => {}}
                  />
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Smiley className="w-5 h-5" />
                  </Button>
                  <Button onClick={handleSend} className="rounded-full">
                    <PaperPlaneRight className="w-5 h-5" weight="fill" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center p-12">
              <div>
                <ChatCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">No Conversation Selected</h3>
                <p className="text-muted-foreground">Choose a conversation to start messaging</p>
              </div>
            </div>
          )}
        </Card>
      </div>
          </div>
        </div>
      </div>

      {/* New Message Dialog */}
      <Dialog open={showNewMessageDialog} onOpenChange={setShowNewMessageDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              New Message - Select Contact
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {jobContacts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No active job contacts found.</p>
                <p className="text-sm mt-2">Start working on a job to message with others.</p>
              </div>
            ) : (
              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-2">
                  {jobContacts.map((contact) => (
                    <button
                      key={`${contact.user.id}-${contact.job.id}`}
                      onClick={() => handleNewMessage(contact)}
                      className="w-full p-4 rounded-lg border hover:bg-muted/50 text-left transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12">
                          <AvatarFallback className="text-white" style={{ backgroundColor: 'var(--primary)' }}>
                            {contact.user.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold truncate">{contact.user.name}</p>
                            <Badge variant="secondary" className="text-xs">
                              {contact.role === 'homeowner' ? 'Homeowner' : contact.role === 'contractor' ? 'Contractor' : 'Subcontractor'}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Briefcase className="w-4 h-4" />
                            <span className="truncate">{contact.job.title || 'Untitled Job'}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {contact.job.status === 'in_progress' ? 'In Progress' : 
                             contact.job.status === 'completed' ? 'Completed' : 
                             contact.job.status === 'bidding' ? 'Bidding' : 'Posted'}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Templates Dialog */}
      <Dialog open={showTemplates} onOpenChange={setShowTemplates}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Message Templates
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <MessageTemplates
              onSelectTemplate={(template) => {
                setMessageInput(template.content);
                setShowTemplates(false);
                toast.success('Template loaded! Customize as needed.');
              }}
            />
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
