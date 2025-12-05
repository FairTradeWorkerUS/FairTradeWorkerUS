import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChatCircle,
  PaperPlaneTilt,
  Phone,
  VideoCamera,
  User,
  CheckCircle,
  Clock,
  MagnifyingGlass,
  Paperclip,
  Image,
  FileText,
  Smiley,
  DotsThree,
  Archive,
  Trash,
  Bell,
  BellSlash
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Message {
  id: string;
  sender: string;
  senderId: string;
  content: string;
  timestamp: Date;
  read: boolean;
  attachments?: string[];
  type: 'text' | 'image' | 'file' | 'system';
}

interface Conversation {
  id: string;
  participant: string;
  participantId: string;
  participantRole: 'contractor' | 'homeowner' | 'operator';
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  avatar?: string;
  online: boolean;
  messages: Message[];
}

export function MessagingHub() {
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: '1',
      participant: 'Sarah Johnson',
      participantId: 'user-1',
      participantRole: 'homeowner',
      lastMessage: 'Thanks for the update! The work looks great.',
      lastMessageTime: new Date(2025, 0, 19, 14, 30),
      unreadCount: 2,
      online: true,
      messages: [
        {
          id: '1',
          sender: 'Sarah Johnson',
          senderId: 'user-1',
          content: 'Hi, I\'m interested in your kitchen remodeling services.',
          timestamp: new Date(2025, 0, 18, 10, 0),
          read: true,
          type: 'text',
        },
        {
          id: '2',
          sender: 'You',
          senderId: 'me',
          content: 'Hello Sarah! I\'d be happy to help with your kitchen remodel. When would be a good time for a consultation?',
          timestamp: new Date(2025, 0, 18, 10, 15),
          read: true,
          type: 'text',
        },
        {
          id: '3',
          sender: 'Sarah Johnson',
          senderId: 'user-1',
          content: 'Thanks for the update! The work looks great.',
          timestamp: new Date(2025, 0, 19, 14, 30),
          read: false,
          type: 'text',
        },
      ],
    },
    {
      id: '2',
      participant: 'John Martinez',
      participantId: 'user-2',
      participantRole: 'contractor',
      lastMessage: 'Can we schedule a site visit for next week?',
      lastMessageTime: new Date(2025, 0, 19, 12, 0),
      unreadCount: 0,
      online: false,
      messages: [
        {
          id: '1',
          sender: 'John Martinez',
          senderId: 'user-2',
          content: 'Can we schedule a site visit for next week?',
          timestamp: new Date(2025, 0, 19, 12, 0),
          read: true,
          type: 'text',
        },
      ],
    },
  ]);

  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(conversations[0]);
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = conversations.filter(conv =>
    conv.participant.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversation) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'You',
      senderId: 'me',
      content: messageInput,
      timestamp: new Date(),
      read: false,
      type: 'text',
    };

    setConversations(convs =>
      convs.map(conv =>
        conv.id === selectedConversation.id
          ? {
              ...conv,
              messages: [...conv.messages, newMessage],
              lastMessage: messageInput,
              lastMessageTime: new Date(),
            }
          : conv
      )
    );

    setSelectedConversation({
      ...selectedConversation,
      messages: [...selectedConversation.messages, newMessage],
      lastMessage: messageInput,
      lastMessageTime: new Date(),
    });

    setMessageInput('');
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <ChatCircle className="w-10 h-10 text-primary" weight="duotone" />
            <h1 className="text-4xl font-bold">Messaging Hub</h1>
          </div>
          <p className="text-muted-foreground">
            Communicate with clients, contractors, and team members
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* Conversations List */}
          <div className="lg:col-span-1 flex flex-col">
            <Card className="p-4 mb-4">
              <div className="relative">
                <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </Card>

            <Card className="flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                <div className="p-2 space-y-2">
                  {filteredConversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className={`p-4 rounded-lg cursor-pointer transition-colors ${
                        selectedConversation?.id === conversation.id
                          ? 'bg-primary text-white'
                          : 'hover:bg-muted'
                      }`}
                      onClick={() => setSelectedConversation(conversation)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative">
                          <Avatar>
                            <AvatarFallback>{conversation.participant[0]}</AvatarFallback>
                          </Avatar>
                          {conversation.online && (
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-semibold truncate">{conversation.participant}</h3>
                            <span className="text-xs opacity-70">
                              {conversation.lastMessageTime.toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="text-sm truncate opacity-80">
                            {conversation.lastMessage}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {conversation.participantRole}
                            </Badge>
                            {conversation.unreadCount > 0 && (
                              <Badge className="bg-blue-500 text-xs">
                                {conversation.unreadCount}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </Card>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2 flex flex-col">
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <Card className="p-4 mb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar className="w-12 h-12">
                          <AvatarFallback>{selectedConversation.participant[0]}</AvatarFallback>
                        </Avatar>
                        {selectedConversation.online && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                        )}
                      </div>
                      <div>
                        <h2 className="font-bold">{selectedConversation.participant}</h2>
                        <p className="text-sm text-muted-foreground">
                          {selectedConversation.online ? 'Online' : 'Offline'}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon">
                        <Phone className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="icon">
                        <VideoCamera className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="icon">
                        <DotsThree className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>

                {/* Messages */}
                <Card className="flex-1 flex flex-col overflow-hidden mb-4">
                  <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                      {selectedConversation.messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${
                            message.senderId === 'me' ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <div
                            className={`max-w-[70%] rounded-lg p-3 ${
                              message.senderId === 'me'
                                ? 'bg-primary text-white'
                                : 'bg-muted'
                            }`}
                          >
                            {message.senderId !== 'me' && (
                              <p className="text-xs font-semibold mb-1 opacity-70">
                                {message.sender}
                              </p>
                            )}
                            <p className="text-sm">{message.content}</p>
                            <div className="flex items-center gap-1 mt-1 text-xs opacity-70">
                              <span>
                                {message.timestamp.toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              {message.senderId === 'me' && (
                                <CheckCircle className="w-3 h-3" />
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  {/* Message Input */}
                  <div className="p-4 border-t">
                    <div className="flex items-end gap-2">
                      <Button variant="ghost" size="icon">
                        <Paperclip className="w-5 h-5" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Image className="w-5 h-5" />
                      </Button>
                      <div className="flex-1">
                        <Textarea
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          placeholder="Type a message..."
                          rows={2}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSendMessage();
                            }
                          }}
                        />
                      </div>
                      <Button variant="ghost" size="icon">
                        <Smiley className="w-5 h-5" />
                      </Button>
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
              </>
            ) : (
              <Card className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <ChatCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Select a conversation to start messaging</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
