// Enterprise CRM Core - Knowledge Base Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type KnowledgeBaseArticleType = 
  | 'ARTICLE' 
  | 'FAQ' 
  | 'TUTORIAL' 
  | 'TROUBLESHOOTING' 
  | 'REFERENCE';

export type KnowledgeBaseStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface KnowledgeBaseArticle {
  id: UUID;
  accountId: UUID;
  type: KnowledgeBaseArticleType;
  title: string;
  content: string;
  category: string;
  tags: string[];
  status: KnowledgeBaseStatus;
  authorId: UUID;
  views: number;
  helpful: number;
  notHelpful: number;
  publishedAt?: Date;
  lastUpdatedAt: Date;
  createdAt: Date;
}
