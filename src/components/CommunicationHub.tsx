import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChatCircle,
  Phone,
  VideoCamera,
  Envelope,
  PaperPlaneTilt,
  Paperclip,
  Image,
  FileText,
  Smiley,
  CheckCircle,
  Clock,
  User,
  MagnifyingGlass,
  SlidersHorizontal,
  Archive,
  Star,
  Bell,
  BellSlash,
  DotsThree,
  Trash,
  User as UserIcon,
  Sparkle,
  Clock as ClockIcon,
  CheckCircle as CheckCircleIcon,
  X
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import { toast } from 'sonner';

interface Conversation {
  id: string;
  participant: string;
  participantRole: 'contractor' | 'homeowner' | 'operator';
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isPinned: boolean;
  isArchived: boolean;
  project?: string;
  avatar?: string;
  phone?: string;
  email?: string;
}

interface Message {
  id: string;
  sender: string;
  senderRole: 'contractor' | 'homeowner' | 'operator';
  content: string;
  timestamp: string;
  read: boolean;
  attachments?: string[];
  type: 'text' | 'image' | 'file' | 'system';
}

export function CommunicationHub() {
  const [isCalling, setIsCalling] = useState(false);
  const [isVideoCalling, setIsVideoCalling] = useState(false);
  const [callType, setCallType] = useState<'phone' | 'video' | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: '1',
      participant: 'Sarah Johnson',
      participantRole: 'homeowner',
      lastMessage: 'Thanks for the update! The kitchen looks amazing.',
      lastMessageTime: '2 hours ago',
      unreadCount: 2,
      isPinned: true,
      isArchived: false,
      project: 'Kitchen Remodel - Johnson',
      phone: '(555) 123-4567',
      email: 'sarah@email.com',
    },
    {
      id: '2',
      participant: 'John Martinez',
      participantRole: 'contractor',
      lastMessage: 'Can we schedule the site visit for next week?',
      lastMessageTime: '5 hours ago',
      unreadCount: 0,
      isPinned: false,
      isArchived: false,
      project: 'Roof Replacement - Wilson',
      phone: '(555) 234-5678',
      email: 'john@email.com',
    },
    {
      id: '3',
      participant: 'Mike Chen',
      participantRole: 'contractor',
      lastMessage: 'Electrical work completed. Ready for inspection.',
      lastMessageTime: '1 day ago',
      unreadCount: 1,
      isPinned: false,
      isArchived: false,
      phone: '(555) 345-6789',
      email: 'mike@email.com',
    },
  ]);

  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'You',
      senderRole: 'contractor',
      content: 'The demolition is complete. Ready to start electrical work.',
      timestamp: '2025-01-18T10:00:00',
      read: true,
      type: 'text',
    },
    {
      id: '2',
      sender: 'Sarah Johnson',
      senderRole: 'homeowner',
      content: 'Thanks for the update! The kitchen looks amazing.',
      timestamp: '2025-01-18T10:15:00',
      read: true,
      type: 'text',
    },
    {
      id: '3',
      sender: 'Sarah Johnson',
      senderRole: 'homeowner',
      content: 'When can we expect the electrical work to be done?',
      timestamp: '2025-01-18T10:16:00',
      read: false,
      type: 'text',
    },
  ]);

  const selectedConv = conversations.find(c => c.id === selectedConversation);
  const filteredConversations = conversations.filter(conv =>
    conv.participant.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.project?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'You',
      senderRole: 'contractor',
      content: messageInput,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'text',
    };
    
    setMessages([...messages, newMessage]);
    setMessageInput('');
    toast.success('Message sent');
  };

  const unreadTotal = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);
  const [messageTemplates, setMessageTemplates] = useState([
    { id: '1', name: 'Project Update', text: 'Hi! Just wanted to update you on the project progress...' },
    { id: '2', name: 'Schedule Change', text: 'I need to reschedule our appointment. Are you available...' },
    { id: '3', name: 'Question', text: 'I have a quick question about the project...' },
    { id: '4', name: 'Completion', text: 'Great news! The project is complete. When would be a good time...' },
  ]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(false);
  const [typingIndicator, setTypingIndicator] = useState(false);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <FeatureExplanation
              title="Communication Hub"
              description="Centralized communication center for messages, phone calls, and video meetings. Connect with contractors, homeowners, and team members."
              features={[
                "Real-time messaging with all contacts",
                "Make phone calls directly from the platform",
                "Start video meetings for consultations",
                "Share files and photos in conversations",
                "Pin important conversations for quick access"
              ]}
              linkTo="#help"
              linkText="Learn about communication"
              variant="info"
              defaultOpen={false}
            />
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <ChatCircle className="w-10 h-10 text-primary" weight="duotone" />
                <div className="flex items-center gap-2">
                  <h1 className="text-4xl font-bold">Communication Hub</h1>
                  <HelpIcon
                    content="Centralized communication for messages, calls, and video meetings. Connect with contractors, homeowners, and team members."
                    title="Communication Hub"
                    linkTo="#help"
                    variant="tooltip"
                    size="md"
                  />
                </div>
                {unreadTotal > 0 && (
                  <Badge className="bg-red-500">
                    {unreadTotal} unread
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">
                Messages, calls, and video meetings in one place
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline"
                onClick={() => {
                  if (selectedConv) {
                    setCallType('phone');
                    setIsCalling(true);
                    toast.success(`Calling ${selectedConv.participant}...`);
                  }
                }}
              >
                <Phone className="w-4 h-4 mr-2" />
                Call
              </Button>
              <Button 
                variant="outline"
                onClick={() => {
                  if (selectedConv) {
                    setCallType('video');
                    setIsVideoCalling(true);
                    toast.success(`Starting video call with ${selectedConv.participant}...`);
                  }
                }}
              >
                <VideoCamera className="w-4 h-4 mr-2" />
                Video
              </Button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Conversations List */}
          <div className="lg:col-span-1">
            <Card className="p-4">
              <div className="relative mb-4">
                <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Tabs defaultValue="all" className="mb-4">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="unread">Unread</TabsTrigger>
                  <TabsTrigger value="archived">Archived</TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredConversations.map((conv) => (
                  <div
                    key={conv.id}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedConversation === conv.id
                        ? 'bg-primary text-white'
                        : conv.unreadCount > 0
                        ? 'bg-muted hover:bg-muted/80'
                        : 'hover:bg-muted'
                    }`}
                    onClick={() => setSelectedConversation(conv.id)}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar>
                        <AvatarFallback>{conv.participant[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold truncate">{conv.participant}</span>
                          {conv.isPinned && (
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          )}
                        </div>
                        <p className={`text-sm truncate ${
                          selectedConversation === conv.id
                            ? 'text-white/80'
                            : 'text-muted-foreground'
                        }`}>
                          {conv.lastMessage}
                        </p>
                        <div className="flex items-center justify-between mt-1">
                          <span className={`text-xs ${
                            selectedConversation === conv.id
                              ? 'text-white/60'
                              : 'text-muted-foreground'
                          }`}>
                            {conv.lastMessageTime}
                          </span>
                          {conv.unreadCount > 0 && (
                            <Badge className={`${
                              selectedConversation === conv.id
                                ? 'bg-white text-primary'
                                : 'bg-primary text-white'
                            }`}>
                              {conv.unreadCount}
                            </Badge>
                          )}
                        </div>
                        {conv.project && (
                          <Badge variant="outline" className="mt-1 text-xs">
                            {conv.project}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2">
            {selectedConv ? (
              <Card className="flex flex-col h-[700px]">
                {/* Chat Header */}
                <div className="p-4 border-b flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>{selectedConv.participant[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold">{selectedConv.participant}</h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedConv.participantRole} • {selectedConv.project}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => {
                        setCallType('phone');
                        setIsCalling(true);
                        toast.success(`Calling ${selectedConv.participant}...`);
                      }}
                    >
                      <Phone className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => {
                        setCallType('video');
                        setIsVideoCalling(true);
                        toast.success(`Starting video call with ${selectedConv.participant}...`);
                      }}
                    >
                      <VideoCamera className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <DotsThree className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((message) => {
                    const isOwn = message.sender === 'You';
                    return (
                      <div
                        key={message.id}
                        className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}
                      >
                        <Avatar className="w-8 h-8">
                          <AvatarFallback>{message.sender[0]}</AvatarFallback>
                        </Avatar>
                        <div className={`flex flex-col max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
                          <div className={`rounded-lg p-3 ${
                            isOwn
                              ? 'bg-primary text-white'
                              : 'bg-muted'
                          }`}>
                            <p>{message.content}</p>
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            {isOwn && (
                              message.read ? (
                                <CheckCircle className="w-3 h-3 text-blue-500" />
                              ) : (
                                <Clock className="w-3 h-3" />
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Message Input */}
                <div className="p-4 border-t">
                  <div className="flex items-end gap-2">
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon">
                        <Paperclip className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Image className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Smiley className="w-4 h-4" />
                      </Button>
                    </div>
                    <Textarea
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder="Type a message..."
                      rows={2}
                      className="flex-1"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                    />
                    <PushableButton
                      onClick={handleSendMessage}
                      size="lg"
                      color="#008bf8"
                    >
                      <PaperPlaneTilt className="w-4 h-4" />
                    </PushableButton>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="flex items-center justify-center h-[700px]">
                <div className="text-center">
                  <ChatCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Select a conversation to start messaging
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Phone Call Modal */}
      {isCalling && selectedConv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <Card className="w-full max-w-md p-8">
            <div className="text-center space-y-6">
              <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mx-auto">
                <Avatar className="w-20 h-20">
                  <AvatarFallback className="text-2xl">{selectedConv.participant[0]}</AvatarFallback>
                </Avatar>
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2">Calling {selectedConv.participant}</h3>
                <p className="text-muted-foreground">{selectedConv.phone || 'Phone number'}</p>
              </div>
              <div className="flex items-center justify-center gap-4">
                <Button
                  size="lg"
                  variant="destructive"
                  className="rounded-full w-16 h-16"
                  onClick={() => {
                    setIsCalling(false);
                    setCallType(null);
                    toast.info('Call ended');
                  }}
                >
                  <Phone className="w-6 h-6" weight="fill" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Connecting...</p>
            </div>
          </Card>
        </div>
      )}

      {/* Video Call Modal */}
      {isVideoCalling && selectedConv && (
        <div className="fixed inset-0 z-50 bg-black">
          <div className="relative w-full h-full">
            {/* Remote Video */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
              <div className="text-center space-y-4">
                <Avatar className="w-32 h-32 mx-auto">
                  <AvatarFallback className="text-4xl">{selectedConv.participant[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-3xl font-bold text-white mb-2">{selectedConv.participant}</h3>
                  <p className="text-white/70">Connecting...</p>
                </div>
              </div>
            </div>
            
            {/* Local Video Preview */}
            <div className="absolute bottom-4 right-4 w-48 h-36 rounded-lg bg-background border-2 border-primary overflow-hidden">
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <UserIcon className="w-12 h-12 text-muted-foreground" />
              </div>
            </div>

            {/* Controls */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4">
              <Button
                size="lg"
                variant="outline"
                className="rounded-full w-14 h-14 bg-white/10 backdrop-blur"
              >
                <Phone className="w-6 h-6" />
              </Button>
              <Button
                size="lg"
                variant="destructive"
                className="rounded-full w-16 h-16"
                onClick={() => {
                  setIsVideoCalling(false);
                  setCallType(null);
                  toast.info('Video call ended');
                }}
              >
                <Phone className="w-6 h-6" weight="fill" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-full w-14 h-14 bg-white/10 backdrop-blur"
              >
                <VideoCamera className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
