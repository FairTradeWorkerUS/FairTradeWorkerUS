import { useState, useMemo, useEffect } from 'react';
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
  X,
  ArrowRight,
  Copy,
  CalendarBlank
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import { toast } from 'sonner';
import { EnhancedExport } from './EnhancedExport';
import { EmptyState } from './EmptyState';
import { LoadingState } from './EnhancedLoadingState';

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
  readAt?: string;
  attachments?: string[];
  type: 'text' | 'image' | 'file' | 'system';
  replyTo?: string;
  isEdited?: boolean;
  editedAt?: string;
  reactions?: Record<string, number>;
  isForwarded?: boolean;
  forwardedFrom?: string;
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
  const [messageSearchQuery, setMessageSearchQuery] = useState('');
  const [filterByType, setFilterByType] = useState<'all' | 'text' | 'image' | 'file'>('all');
  const [filterByRead, setFilterByRead] = useState<'all' | 'read' | 'unread'>('all');
  const [showMessageSearch, setShowMessageSearch] = useState(false);
  const [messageReactions, setMessageReactions] = useState<Record<string, string[]>>({});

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
    conv.project?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Enhanced message filtering with search
  const filteredMessages = useMemo(() => {
    let filtered = messages;
    
    // Filter by message search query
    if (messageSearchQuery) {
      filtered = filtered.filter(msg => 
        msg.content.toLowerCase().includes(messageSearchQuery.toLowerCase()) ||
        msg.sender.toLowerCase().includes(messageSearchQuery.toLowerCase())
      );
    }
    
    // Filter by type
    if (filterByType !== 'all') {
      filtered = filtered.filter(msg => msg.type === filterByType);
    }
    
    // Filter by read status
    if (filterByRead === 'read') {
      filtered = filtered.filter(msg => msg.read);
    } else if (filterByRead === 'unread') {
      filtered = filtered.filter(msg => !msg.read);
    }
    
    return filtered;
  }, [messages, messageSearchQuery, filterByType, filterByRead]);

  // Add reaction to message
  const addReaction = (messageId: string, reaction: string) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id === messageId) {
        const currentReactions = msg.reactions || {};
        return {
          ...msg,
          reactions: {
            ...currentReactions,
            [reaction]: (currentReactions[reaction] || 0) + 1
          }
        };
      }
      return msg;
    }));
  };

  // Reply to message
  const replyToMessage = (message: Message) => {
    setReplyingTo(message);
    setMessageInput(`@${message.sender} `);
  };

  // Edit message
  const editMessage = (message: Message) => {
    setEditingMessage(message);
    setMessageInput(message.content);
  };

  // Save edited message
  const saveEditedMessage = (messageId: string, newContent: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId 
        ? { ...msg, content: newContent, isEdited: true, editedAt: new Date().toISOString() }
        : msg
    ));
    setEditingMessage(null);
    setMessageInput('');
    toast.success('Message updated');
  };

  // Forward message
  const forwardMessage = (message: Message, targetConversationId: string) => {
    const targetConv = conversations.find(c => c.id === targetConversationId);
    if (targetConv) {
      const forwardedMsg: Message = {
        ...message,
        id: Date.now().toString(),
        isForwarded: true,
        forwardedFrom: selectedConv?.participant || '',
        timestamp: new Date().toISOString(),
      };
      toast.success(`Message forwarded to ${targetConv.participant}`);
    }
  };

  // Export conversation
  const exportConversation = () => {
    if (!selectedConv) return;
    
    const conversationData = {
      participant: selectedConv.participant,
      project: selectedConv.project,
      messages: messages.map(msg => ({
        sender: msg.sender,
        content: msg.content,
        timestamp: msg.timestamp,
        type: msg.type,
        attachments: msg.attachments || []
      }))
    };
    
    const dataStr = JSON.stringify(conversationData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `conversation-${selectedConv.participant}-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Conversation exported');
  };

  // Simulate typing indicator
  useEffect(() => {
    if (messageInput && selectedConversation) {
      // Simulate other user typing
      const timer = setTimeout(() => {
        if (selectedConv) {
          setTypingUsers(prev => new Set([...prev, selectedConv.participant]));
        }
      }, 1000);
      
      return () => {
        clearTimeout(timer);
        setTypingUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(selectedConv?.participant || '');
          return newSet;
        });
      };
    }
  }, [messageInput, selectedConversation]);

  // Simulate read receipts
  useEffect(() => {
    if (selectedConversation && messages.length > 0) {
      // Mark messages as read after a delay
      const unreadMessages = messages.filter(m => !m.read && m.sender !== 'You');
      if (unreadMessages.length > 0) {
        const timer = setTimeout(() => {
          setMessages(prev => prev.map(msg => 
            !msg.read && msg.sender !== 'You'
              ? { ...msg, read: true, readAt: new Date().toISOString() }
              : msg
          ));
        }, 2000);
        
        return () => clearTimeout(timer);
      }
    }
  }, [selectedConversation, messages]);

  // Pin/unpin conversation
  const togglePin = (conversationId: string) => {
    setConversations(prev => prev.map(conv =>
      conv.id === conversationId
        ? { ...conv, isPinned: !conv.isPinned }
        : conv
    ));
  };

  // Archive conversation
  const archiveConversation = (conversationId: string) => {
    setConversations(prev => prev.map(conv =>
      conv.id === conversationId
        ? { ...conv, isArchived: true }
        : conv
    ));
    if (selectedConversation === conversationId) {
      setSelectedConversation(null);
    }
  };

  // Mark message as read
  const markAsRead = (messageId: string) => {
    setMessages(prev => prev.map(msg =>
      msg.id === messageId ? { ...msg, read: true } : msg
    ));
  };

  // Mark all messages in conversation as read
  const markAllAsRead = () => {
    if (selectedConversation) {
      setMessages(prev => prev.map(msg => ({ ...msg, read: true })));
      setConversations(prev => prev.map(conv =>
        conv.id === selectedConversation
          ? { ...conv, unreadCount: 0 }
          : conv
      ));
    }
  };

  const handleSendMessage = async (content?: string, scheduleDateTime?: Date) => {
    const messageContent = (content || messageInput).trim();
    if (!messageContent || sendingMessage) return;
    
    setSendingMessage(true);
    setError(null);
    
    try {
      // Handle scheduled messages
      if (scheduleDateTime && scheduleDateTime > new Date()) {
        const scheduledMsg = {
          id: Date.now().toString(),
          conversationId: selectedConversation,
          content: messageContent,
          scheduledFor: scheduleDateTime.toISOString(),
          replyTo: replyingTo?.id,
        };
        setScheduledMessages(prev => [...prev, scheduledMsg]);
        setShowScheduleModal(false);
        setScheduleDate('');
        setScheduleTime('');
        setMessageInput('');
        setReplyingTo(null);
        toast.success(`Message scheduled for ${scheduleDateTime.toLocaleString()}`);
        setSendingMessage(false);
        return;
      }
      
      const newMessage: Message = {
        id: Date.now().toString(),
        sender: 'You',
        senderRole: 'contractor',
        content: messageContent,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'text',
        replyTo: replyingTo?.id,
      };
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setMessages([...messages, newMessage]);
      setMessageInput('');
      setReplyingTo(null);
      setEditingMessage(null);
      
      // Update conversation last message
      setConversations(prev => prev.map(conv => 
        conv.id === selectedConversation 
          ? { ...conv, lastMessage: messageContent, lastMessageTime: 'Just now', unreadCount: 0 }
          : conv
      ));
      
      toast.success('Message sent');
      
      // Simulate auto-reply if enabled
      if (autoReplyEnabled && selectedConv && !scheduleDateTime) {
        setTimeout(() => {
          const autoReply: Message = {
            id: (Date.now() + 1).toString(),
            sender: selectedConv.participant,
            senderRole: selectedConv.participantRole,
            content: autoReplyMessage,
            timestamp: new Date().toISOString(),
            read: false,
            type: 'text',
          };
          setMessages(prev => [...prev, autoReply]);
          setConversations(prev => prev.map(conv => 
            conv.id === selectedConversation 
              ? { ...conv, lastMessage: autoReply.content, lastMessageTime: 'Just now', unreadCount: conv.unreadCount + 1 }
              : conv
          ));
          toast.info('Auto-reply sent');
        }, 2000);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Failed to send message:', err);
    } finally {
      setSendingMessage(false);
    }
  };

  // Handle template insertion
  const insertTemplate = (templateText: string) => {
    setMessageInput(templateText);
    setShowTemplates(false);
  };

  // Format message content based on formatting mode
  const formatMessageContent = (content: string): string => {
    switch (messageFormatting) {
      case 'bold':
        return `**${content}**`;
      case 'italic':
        return `*${content}*`;
      case 'code':
        return `\`${content}\``;
      default:
        return content;
    }
  };

  const unreadTotal = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);
  const [messageTemplates, setMessageTemplates] = useState([
    { id: '1', name: 'Project Update', text: 'Hi! Just wanted to update you on the project progress...' },
    { id: '2', name: 'Schedule Change', text: 'I need to reschedule our appointment. Are you available...' },
    { id: '3', name: 'Question', text: 'I have a quick question about the project...' },
    { id: '4', name: 'Completion', text: 'Great news! The project is complete. When would be a good time...' },
    { id: '5', name: 'Payment Request', text: 'Hi! The payment for this milestone is now due...' },
    { id: '6', name: 'Material Approval', text: 'I need your approval on the materials before ordering...' },
  ]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(false);
  const [autoReplyMessage, setAutoReplyMessage] = useState('Thanks for your message! I\'ll get back to you soon.');
  const [typingIndicator, setTypingIndicator] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [scheduledMessages, setScheduledMessages] = useState<any[]>([]);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [richTextMode, setRichTextMode] = useState(false);
  const [messageFormatting, setMessageFormatting] = useState<'plain' | 'bold' | 'italic' | 'code'>('plain');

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
                  <TabsTrigger value="all" onClick={() => setConversations(prev => prev.filter(c => !c.isArchived))}>
                    All ({conversations.filter(c => !c.isArchived).length})
                  </TabsTrigger>
                  <TabsTrigger value="unread" onClick={() => setConversations(prev => prev.filter(c => c.unreadCount > 0 && !c.isArchived))}>
                    Unread ({conversations.filter(c => c.unreadCount > 0 && !c.isArchived).length})
                  </TabsTrigger>
                  <TabsTrigger value="archived" onClick={() => setConversations(prev => prev.filter(c => c.isArchived))}>
                    Archived ({conversations.filter(c => c.isArchived).length})
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {/* Pinned conversations first */}
                {filteredConversations
                  .filter(conv => conv.isPinned && !conv.isArchived)
                  .sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime())
                  .map((conv) => (
                    <div
                      key={conv.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors relative group ${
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
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  archiveConversation(conv.id);
                                }}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-background/20 rounded"
                                title="Archive"
                              >
                                <Archive className="w-3 h-3" />
                              </button>
                            </div>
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
                {/* Unpinned conversations */}
                {filteredConversations
                  .filter(conv => !conv.isPinned && !conv.isArchived)
                  .sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime())
                  .map((conv) => (
                    <div
                      key={conv.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors relative group ${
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
                            <div className="flex items-center gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  togglePin(conv.id);
                                }}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-background/20 rounded"
                                title="Pin conversation"
                              >
                                <Star className="w-3 h-3" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  archiveConversation(conv.id);
                                }}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-background/20 rounded"
                                title="Archive"
                              >
                                <Archive className="w-3 h-3" />
                              </button>
                            </div>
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
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{selectedConv.participant}</h3>
                        {selectedConv.isPinned && (
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        )}
                      </div>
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
                      title="Make phone call"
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
                      title="Start video call"
                    >
                      <VideoCamera className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowTemplates(!showTemplates)}
                      title="Message templates"
                    >
                      <FileText className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={exportConversation}
                      title="Export conversation"
                    >
                      <FileText className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => setShowMessageSearch(!showMessageSearch)}
                      title="Search messages"
                    >
                      <MagnifyingGlass className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => setShowTemplates(!showTemplates)}
                      title="Message templates"
                    >
                      <FileText className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => {
                        setAutoReplyEnabled(!autoReplyEnabled);
                        toast.success(autoReplyEnabled ? 'Auto-reply disabled' : 'Auto-reply enabled');
                      }}
                      title={autoReplyEnabled ? "Disable auto-reply" : "Enable auto-reply"}
                    >
                      {autoReplyEnabled ? (
                        <Bell className="w-4 h-4 text-green-600" />
                      ) : (
                        <BellSlash className="w-4 h-4" />
                      )}
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => markAllAsRead()}
                      title="Mark all as read"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <DotsThree className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Message Search Bar */}
                {showMessageSearch && (
                  <div className="p-3 border-b bg-muted/30">
                    <div className="relative mb-2">
                      <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search messages..."
                        value={messageSearchQuery}
                        onChange={(e) => setMessageSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant={filterByType === 'all' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilterByType('all')}
                      >
                        All Types
                      </Button>
                      <Button
                        variant={filterByType === 'text' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilterByType('text')}
                      >
                        Text
                      </Button>
                      <Button
                        variant={filterByType === 'image' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilterByType('image')}
                      >
                        Images
                      </Button>
                      <Button
                        variant={filterByType === 'file' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilterByType('file')}
                      >
                        Files
                      </Button>
                      <Button
                        variant={filterByRead === 'all' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilterByRead('all')}
                      >
                        All
                      </Button>
                      <Button
                        variant={filterByRead === 'read' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilterByRead('read')}
                      >
                        Read
                      </Button>
                      <Button
                        variant={filterByRead === 'unread' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilterByRead('unread')}
                      >
                        Unread
                      </Button>
                    </div>
                  </div>
                )}

                {/* Message Templates Panel */}
                {showTemplates && (
                  <div className="p-4 border-b bg-muted/30">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-sm">Quick Templates</h4>
                      <Button variant="ghost" size="sm" onClick={() => setShowTemplates(false)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {messageTemplates.map((template) => (
                        <Button
                          key={template.id}
                          variant="outline"
                          size="sm"
                          className="text-left h-auto p-2"
                          onClick={() => {
                            setMessageInput(template.text);
                            setShowTemplates(false);
                            toast.success('Template applied');
                          }}
                        >
                          <div className="text-xs">
                            <div className="font-semibold mb-1">{template.name}</div>
                            <div className="text-muted-foreground line-clamp-2">{template.text}</div>
                          </div>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Auto-Reply Status */}
                {autoReplyEnabled && (
                  <div className="p-2 border-b bg-green-50 dark:bg-green-950/20 flex items-center gap-2">
                    <CheckCircleIcon className="w-4 h-4 text-green-600" />
                    <span className="text-xs text-green-700 dark:text-green-300">Auto-reply enabled</span>
                  </div>
                )}

                {/* Reply Preview */}
                {replyingTo && (
                  <div className="p-3 bg-muted border-l-4 border-primary flex items-center justify-between">
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-muted-foreground">Replying to {replyingTo.sender}</div>
                      <div className="text-sm truncate">{replyingTo.content}</div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setReplyingTo(null)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}

                {/* Message Templates Dropdown */}
                {showTemplates && (
                  <div className="p-3 border-b bg-muted/30">
                    <div className="text-xs font-semibold mb-2">Quick Templates</div>
                    <div className="grid grid-cols-2 gap-2">
                      {messageTemplates.map((template) => (
                        <Button
                          key={template.id}
                          variant="outline"
                          size="sm"
                          className="text-xs justify-start h-auto py-2"
                          onClick={() => insertTemplate(template.text)}
                        >
                          <span className="truncate">{template.name}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {filteredMessages.length === 0 ? (
                    <div className="text-center text-muted-foreground py-8">
                      <p>No messages match your filters</p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={() => {
                          setMessageSearchQuery('');
                          setFilterByType('all');
                          setFilterByRead('all');
                        }}
                      >
                        Clear filters
                      </Button>
                    </div>
                  ) : (
                    <>
                      {filteredMessages.map((message) => {
                        const isOwn = message.sender === 'You';
                        const repliedToMessage = message.replyTo ? messages.find(m => m.id === message.replyTo) : null;
                        return (
                          <div
                            key={message.id}
                            className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''} group`}
                            onDoubleClick={() => !isOwn && markAsRead(message.id)}
                          >
                            <Avatar className="w-8 h-8">
                              <AvatarFallback>{message.sender[0]}</AvatarFallback>
                            </Avatar>
                            <div className={`flex flex-col max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
                              {message.sender !== 'You' && (
                                <div className="text-xs font-semibold mb-1 text-muted-foreground">
                                  {message.sender}
                                </div>
                              )}
                              {/* Reply preview */}
                              {repliedToMessage && (
                                <div className={`text-xs p-2 rounded mb-1 border-l-2 ${
                                  isOwn ? 'bg-primary/10 border-primary text-white/80' : 'bg-muted/50 border-border'
                                }`}>
                                  <div className="font-semibold">{repliedToMessage.sender}</div>
                                  <div className="truncate">{repliedToMessage.content}</div>
                                </div>
                              )}
                              <div className={`rounded-lg p-3 relative ${
                                isOwn
                                  ? 'bg-primary text-white'
                                  : 'bg-muted'
                              } ${!message.read && !isOwn ? 'ring-2 ring-primary/50' : ''}`}>
                                {message.isForwarded && (
                                  <div className="text-xs opacity-70 mb-1 flex items-center gap-1">
                                    <ArrowRight className="w-3 h-3" />
                                    Forwarded from {message.forwardedFrom}
                                  </div>
                                )}
                                <p className={message.isEdited ? 'italic' : ''}>{message.content}</p>
                              {message.attachments && message.attachments.length > 0 && (
                                <div className="mt-2 space-y-1">
                                  {message.attachments.map((att, idx) => (
                                    <Badge key={idx} variant="outline" className="text-xs">
                                      {att}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                              {/* Reaction picker on hover */}
                              {!isOwn && (
                                <div className="absolute -bottom-6 left-0 opacity-0 group-hover:opacity-100 flex gap-1 bg-background border rounded-lg p-1">
                                      {['👍', '❤️', '😊', '🎉', '✅', '🔥', '💯'].map((emoji) => (
                                        <button
                                          key={emoji}
                                          onClick={() => addReaction(message.id, emoji)}
                                          className="p-1 hover:bg-muted rounded"
                                          title={`React with ${emoji}`}
                                        >
                                          {emoji}
                                        </button>
                                      ))}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                              <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              {isOwn && (
                                <>
                                  {message.read && message.readAt ? (
                                    <div className="flex items-center gap-1" title={`Read at ${new Date(message.readAt).toLocaleString()}`}>
                                      <CheckCircleIcon className="w-3 h-3 text-blue-500" weight="fill" />
                                      <span className="text-[10px]">Read</span>
                                    </div>
                                  ) : (
                                    <div title="Delivered">
                                      <ClockIcon className="w-3 h-3" />
                                    </div>
                                  )}
                                  {message.isEdited && (
                                    <span className="text-[10px] italic">(edited)</span>
                                  )}
                                </>
                              )}
                              {!isOwn && !message.read && (
                                <Badge variant="destructive" className="text-xs">New</Badge>
                              )}
                              {message.reactions && Object.keys(message.reactions).length > 0 && (
                                <div className="flex gap-1">
                                  {Object.entries(message.reactions).map(([emoji, count]) => (
                                    <Badge key={emoji} variant="secondary" className="text-xs cursor-pointer hover:bg-primary/10">
                                      {emoji} {count}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                            {/* Message actions menu */}
                            <div className="opacity-0 group-hover:opacity-100 flex gap-1 mt-1">
                              {!isOwn && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 text-xs"
                                  onClick={() => replyToMessage(message)}
                                >
                                  Reply
                                </Button>
                              )}
                              {isOwn && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 text-xs"
                                    onClick={() => editMessage(message)}
                                  >
                                    Edit
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 text-xs"
                                    onClick={() => forwardMessage(message, conversations[0]?.id || '')}
                                  >
                                    Forward
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                      })}
                    </>
                  )}
                </div>

                {/* Message Input */}
                <div className="p-4 border-t relative">
                  {error && (
                    <div className="absolute bottom-full mb-2 left-4 right-4 p-2 bg-destructive/10 text-destructive text-xs rounded border border-destructive/20">
                      {error}
                    </div>
                  )}
                  <div className="flex items-end gap-2">
                    <div className="flex gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={async () => {
                          try {
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.accept = '*/*';
                            input.onchange = async (e) => {
                              const file = (e.target as HTMLInputElement).files?.[0];
                              if (file) {
                                // Validate file size (10MB limit)
                                if (file.size > 10 * 1024 * 1024) {
                                  toast.error('File size must be less than 10MB');
                                  return;
                                }
                                
                                // Add file to message attachments
                                const newMessage: Message = {
                                  id: Date.now().toString(),
                                  sender: 'You',
                                  senderRole: 'contractor',
                                  content: `📎 ${file.name}`,
                                  timestamp: new Date().toISOString(),
                                  read: false,
                                  type: 'file',
                                  attachments: [file.name]
                                };
                                
                                setMessages([...messages, newMessage]);
                                toast.success(`File "${file.name}" attached`);
                                
                                // Update conversation last message
                                if (selectedConversation) {
                                  setConversations(prev => prev.map(conv => 
                                    conv.id === selectedConversation 
                                      ? { ...conv, lastMessage: `📎 ${file.name}`, lastMessageTime: 'Just now' }
                                      : conv
                                  ));
                                }
                              }
                            };
                            input.click();
                          } catch (err) {
                            toast.error('Failed to attach file');
                            console.error('File attachment error:', err);
                          }
                        }}
                        title="Attach file"
                      >
                        <Paperclip className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={async () => {
                          try {
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.accept = 'image/*';
                            input.onchange = async (e) => {
                              const file = (e.target as HTMLInputElement).files?.[0];
                              if (file) {
                                // Validate file size (5MB limit for images)
                                if (file.size > 5 * 1024 * 1024) {
                                  toast.error('Image size must be less than 5MB');
                                  return;
                                }
                                
                                // Validate file type
                                if (!file.type.startsWith('image/')) {
                                  toast.error('Please select an image file');
                                  return;
                                }
                                
                                // Create preview
                                const reader = new FileReader();
                                reader.onload = (e) => {
                                  const newMessage: Message = {
                                    id: Date.now().toString(),
                                    sender: 'You',
                                    senderRole: 'contractor',
                                    content: `📷 ${file.name}`,
                                    timestamp: new Date().toISOString(),
                                    read: false,
                                    type: 'image',
                                    attachments: [file.name]
                                  };
                                  
                                  setMessages([...messages, newMessage]);
                                  toast.success(`Image "${file.name}" attached`);
                                  
                                  // Update conversation last message
                                  if (selectedConversation) {
                                    setConversations(prev => prev.map(conv => 
                                      conv.id === selectedConversation 
                                        ? { ...conv, lastMessage: `📷 ${file.name}`, lastMessageTime: 'Just now' }
                                        : conv
                                    ));
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            };
                            input.click();
                          } catch (err) {
                            toast.error('Failed to attach image');
                            console.error('Image attachment error:', err);
                          }
                        }}
                        title="Attach image"
                      >
                        <Image className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => {
                          const emojis = ['😊', '👍', '👌', '🎉', '✅', '💪', '🔥', '⭐'];
                          const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
                          setMessageInput(prev => prev + ' ' + randomEmoji);
                        }}
                        title="Add emoji"
                      >
                        <Smiley className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => setShowTemplates(!showTemplates)}
                        title="Templates"
                      >
                        <FileText className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => setShowScheduleModal(true)}
                        title="Schedule message"
                      >
                        <CalendarBlank className="w-4 h-4" />
                      </Button>
                    </div>
                    <Textarea
                      value={messageInput}
                      onChange={(e) => {
                        setMessageInput(e.target.value);
                        if (error) setError(null); // Clear error on input
                      }}
                      placeholder="Type a message..."
                      rows={2}
                      className="flex-1"
                      maxLength={5000}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey && !sendingMessage) {
                          e.preventDefault();
                          handleSendMessage(undefined, undefined);
                        }
                      }}
                    />
                    <PushableButton
                      onClick={() => handleSendMessage()}
                      size="lg"
                      color="#008bf8"
                      disabled={!messageInput.trim() || sendingMessage}
                    >
                      {sendingMessage ? (
                        <Clock className="w-4 h-4 animate-spin" />
                      ) : (
                        <PaperPlaneTilt className="w-4 h-4" />
                      )}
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

      {/* Schedule Message Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Schedule Message</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowScheduleModal(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-4">
              <div>
                <Label>Date</Label>
                <Input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <Label>Time</Label>
                <Input
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setShowScheduleModal(false);
                    setScheduleDate('');
                    setScheduleTime('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => {
                    if (!scheduleDate || !scheduleTime) {
                      toast.error('Please select both date and time');
                      return;
                    }
                    const scheduleDateTime = new Date(`${scheduleDate}T${scheduleTime}`);
                    if (scheduleDateTime <= new Date()) {
                      toast.error('Please select a future date and time');
                      return;
                    }
                    handleSendMessage(messageInput, scheduleDateTime);
                  }}
                >
                  Schedule
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Auto-Reply Settings Modal */}
      {autoReplyEnabled && (
        <div className="fixed bottom-4 right-4 z-40">
          <Card className="p-4 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold">Auto-Reply Active</span>
              <Button variant="ghost" size="sm" onClick={() => setAutoReplyEnabled(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <Textarea
              value={autoReplyMessage}
              onChange={(e) => setAutoReplyMessage(e.target.value)}
              placeholder="Auto-reply message..."
              rows={2}
              className="text-sm mb-2"
            />
            <div className="text-xs text-muted-foreground">
              Messages will automatically reply with this text
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
