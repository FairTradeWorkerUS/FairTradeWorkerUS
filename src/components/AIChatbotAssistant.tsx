import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChatCircle, Robot } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function AIChatbotAssistant() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Robot className="w-5 h-5 text-primary" weight="duotone" />
          AI Chatbot Assistant
          <Badge variant="secondary">AI Assistant</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="chatbot">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="chatbot">Chatbot</TabsTrigger>
            <TabsTrigger value="conversations">Conversations</TabsTrigger>
            <TabsTrigger value="training">Training</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>
          <TabsContent value="chatbot" className="mt-4">
            <p className="text-muted-foreground">AI-powered chatbot assistant for customer support</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
