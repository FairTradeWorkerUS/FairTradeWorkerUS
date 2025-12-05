import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Folder,
  Upload,
  Download,
  Eye,
  Trash,
  Share,
  Lock,
  CheckCircle,
  Clock,
  Image,
  FilePdf,
  FileDoc,
  FileXls,
  MagnifyingGlass,
  SlidersHorizontal,
  FolderPlus,
  Star
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';

interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'doc' | 'xls' | 'image' | 'other';
  size: number;
  folder: string;
  uploadedBy: string;
  uploadedDate: string;
  modifiedDate: string;
  shared: boolean;
  starred: boolean;
  tags: string[];
  project?: string;
}

interface Folder {
  id: string;
  name: string;
  documentCount: number;
  color: string;
}

export function DocumentManager() {
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      name: 'Contract_Johnson_Kitchen.pdf',
      type: 'pdf',
      size: 245000,
      folder: 'Contracts',
      uploadedBy: 'John Martinez',
      uploadedDate: '2025-01-10',
      modifiedDate: '2025-01-10',
      shared: true,
      starred: true,
      tags: ['contract', 'kitchen', 'johnson'],
      project: 'Kitchen Remodel - Johnson',
    },
    {
      id: '2',
      name: 'Permit_Application_2025.pdf',
      type: 'pdf',
      size: 189000,
      folder: 'Permits',
      uploadedBy: 'Sarah Johnson',
      uploadedDate: '2025-01-12',
      modifiedDate: '2025-01-12',
      shared: false,
      starred: false,
      tags: ['permit', 'application'],
    },
    {
      id: '3',
      name: 'Invoice_1234.pdf',
      type: 'pdf',
      size: 67000,
      folder: 'Invoices',
      uploadedBy: 'System',
      uploadedDate: '2025-01-15',
      modifiedDate: '2025-01-15',
      shared: true,
      starred: false,
      tags: ['invoice', 'payment'],
      project: 'Kitchen Remodel - Johnson',
    },
    {
      id: '4',
      name: 'Before_Photos.jpg',
      type: 'image',
      size: 3450000,
      folder: 'Photos',
      uploadedBy: 'John Martinez',
      uploadedDate: '2025-01-08',
      modifiedDate: '2025-01-08',
      shared: true,
      starred: true,
      tags: ['photo', 'before'],
      project: 'Kitchen Remodel - Johnson',
    },
  ]);

  const [folders] = useState<Folder[]>([
    { id: '1', name: 'Contracts', documentCount: 12, color: 'blue' },
    { id: '2', name: 'Invoices', documentCount: 45, color: 'green' },
    { id: '3', name: 'Permits', documentCount: 8, color: 'yellow' },
    { id: '4', name: 'Photos', documentCount: 156, color: 'purple' },
    { id: '5', name: 'Receipts', documentCount: 89, color: 'orange' },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterFolder, setFilterFolder] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return FilePdf;
      case 'doc':
        return FileDoc;
      case 'xls':
        return FileXls;
      case 'image':
        return Image;
      default:
        return FileText;
    }
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = filterType === 'all' || doc.type === filterType;
    const matchesFolder = filterFolder === 'all' || doc.folder === filterFolder;
    const matchesSelectedFolder = !selectedFolder || doc.folder === selectedFolder;
    return matchesSearch && matchesType && matchesFolder && matchesSelectedFolder;
  });

  const totalSize = documents.reduce((sum, doc) => sum + doc.size, 0);
  const usedSpace = totalSize / (10 * 1024 * 1024 * 1024); // 10GB limit

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <FeatureExplanation
              title="Document Manager"
              description="Organize, store, and share all your project documents in one place. Upload files, create folders, and collaborate with your team."
              features={[
                "Upload and organize documents by project or folder",
                "Search and filter documents by type, date, or tags",
                "Share documents with team members or clients",
                "Track storage usage and manage files",
                "Star important documents for quick access"
              ]}
              linkTo="#help"
              linkText="Learn about document management"
              variant="guide"
              defaultOpen={false}
            />
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Folder className="w-10 h-10 text-primary" weight="duotone" />
                <div className="flex items-center gap-2">
                  <h1 className="text-4xl font-bold">Document Manager</h1>
                  <HelpIcon
                    content="Organize, store, and share project documents. Upload files, create folders, and collaborate with your team."
                    title="Document Manager"
                    linkTo="#help"
                    variant="tooltip"
                    size="md"
                  />
                </div>
              </div>
              <p className="text-muted-foreground">
                Organize, store, and share all your project documents
              </p>
            </div>
            <div className="flex gap-2">
              <PushableButton size="lg" color="#008bf8">
                <FolderPlus className="w-4 h-4 mr-2" />
                New Folder
              </PushableButton>
              <PushableButton size="lg" color="#008bf8">
                <Upload className="w-4 h-4 mr-2" />
                Upload
              </PushableButton>
            </div>
          </div>

          {/* Storage Info */}
          <Card className="p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Storage Used</span>
              <span className="text-sm font-semibold">
                {formatFileSize(totalSize)} / 10 GB
              </span>
            </div>
            <Progress value={usedSpace * 100} className="h-2" />
          </Card>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar - Folders */}
          <div className="lg:col-span-1">
            <Card className="p-4">
              <h2 className="font-bold mb-4">Folders</h2>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedFolder(null)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    !selectedFolder ? 'bg-primary text-white' : 'hover:bg-muted'
                  }`}
                >
                  All Documents
                </button>
                {folders.map((folder) => (
                  <button
                    key={folder.id}
                    onClick={() => setSelectedFolder(folder.name)}
                    className={`w-full text-left p-3 rounded-lg transition-colors flex items-center justify-between ${
                      selectedFolder === folder.name ? 'bg-primary text-white' : 'hover:bg-muted'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Folder className="w-4 h-4" />
                      {folder.name}
                    </div>
                    <span className="text-sm">{folder.documentCount}</span>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Search & Filters */}
            <Card className="p-4 mb-6">
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Search documents..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="w-48">
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="doc">Document</SelectItem>
                      <SelectItem value="image">Image</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-48">
                  <Select value={filterFolder} onValueChange={setFilterFolder}>
                    <SelectTrigger>
                      <SelectValue placeholder="Folder" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Folders</SelectItem>
                      {folders.map(folder => (
                        <SelectItem key={folder.id} value={folder.name}>
                          {folder.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </Card>

            {/* Documents Grid/List */}
            {viewMode === 'grid' ? (
              <div className="grid md:grid-cols-3 gap-4">
                {filteredDocuments.map((doc) => {
                  const FileIcon = getFileIcon(doc.type);
                  return (
                    <Card key={doc.id} className="p-4 hover:shadow-lg transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          doc.type === 'pdf' ? 'bg-red-100 dark:bg-red-900/20' :
                          doc.type === 'doc' ? 'bg-blue-100 dark:bg-blue-900/20' :
                          doc.type === 'image' ? 'bg-purple-100 dark:bg-purple-900/20' :
                          'bg-gray-100 dark:bg-gray-900/20'
                        }`}>
                          <FileIcon className={`w-6 h-6 ${
                            doc.type === 'pdf' ? 'text-red-600' :
                            doc.type === 'doc' ? 'text-blue-600' :
                            doc.type === 'image' ? 'text-purple-600' :
                            'text-gray-600'
                          }`} />
                        </div>
                        <div className="flex gap-1">
                          {doc.starred && (
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          )}
                          {doc.shared && (
                            <Share className="w-4 h-4 text-blue-500" />
                          )}
                        </div>
                      </div>
                      <h3 className="font-semibold mb-1 truncate" title={doc.name}>
                        {doc.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        {formatFileSize(doc.size)}
                      </p>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {doc.tags.slice(0, 2).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1">
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredDocuments.map((doc) => {
                  const FileIcon = getFileIcon(doc.type);
                  return (
                    <Card key={doc.id} className="p-4">
                      <div className="flex items-center gap-4">
                        <FileIcon className="w-8 h-8 text-primary" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">{doc.name}</h3>
                            {doc.starred && (
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            )}
                            {doc.shared && (
                              <Share className="w-4 h-4 text-blue-500" />
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>{formatFileSize(doc.size)}</span>
                            <span>{doc.folder}</span>
                            <span>{doc.uploadedBy}</span>
                            <span>{new Date(doc.uploadedDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Share className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
