// Document Manager Screen - Mobile
// Manage project documents and files

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FileText, Folder, Upload, Download, Eye, Trash, Share, Star, Search, Filter } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'doc' | 'xls' | 'image' | 'other';
  size: number;
  folder: string;
  uploadedDate: string;
  shared: boolean;
  starred: boolean;
  project?: string;
}

export default function DocumentManagerScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const documents: Document[] = [
    {
      id: '1',
      name: 'Contract_Johnson_Kitchen.pdf',
      type: 'pdf',
      size: 245000,
      folder: 'Contracts',
      uploadedDate: '2025-01-10',
      shared: true,
      starred: true,
      project: 'Kitchen Remodel - Johnson',
    },
    {
      id: '2',
      name: 'Permit_Application_2025.pdf',
      type: 'pdf',
      size: 189000,
      folder: 'Permits',
      uploadedDate: '2025-01-12',
      shared: false,
      starred: false,
    },
    {
      id: '3',
      name: 'Invoice_1234.pdf',
      type: 'pdf',
      size: 67000,
      folder: 'Invoices',
      uploadedDate: '2025-01-15',
      shared: true,
      starred: false,
      project: 'Kitchen Remodel - Johnson',
    },
  ];

  const folders = ['All', 'Contracts', 'Permits', 'Invoices', 'Photos', 'Other'];

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return <FileText size={24} color="#ef4444" />;
      case 'doc':
        return <FileText size={24} color="#3b82f6" />;
      case 'xls':
        return <FileText size={24} color="#10b981" />;
      case 'image':
        return <FileText size={24} color="#f59e0b" />;
      default:
        return <FileText size={24} color="#6b7280" />;
    }
  };

  const filteredDocuments = documents.filter(doc => {
    if (selectedFolder !== 'all' && doc.folder !== selectedFolder) return false;
    if (searchQuery && !doc.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Folder size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Document Manager</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              {documents.length} documents
            </Text>
          </View>
        </View>

        {/* Folders */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.folderContainer}>
            {folders.map((folder) => (
              <TouchableOpacity
                key={folder}
                onPress={() => setSelectedFolder(folder === 'All' ? 'all' : folder)}
                style={[
                  styles.folderChip,
                  selectedFolder === (folder === 'All' ? 'all' : folder) && styles.folderChipSelected,
                  isDark && styles.folderChipDark,
                ]}
              >
                <Text
                  style={[
                    styles.folderChipText,
                    selectedFolder === (folder === 'All' ? 'all' : folder) && styles.folderChipTextSelected,
                    isDark && styles.folderChipTextDark,
                  ]}
                >
                  {folder}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Documents List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            {filteredDocuments.length} Documents
          </Text>
          {filteredDocuments.map((doc) => (
            <TouchableOpacity
              key={doc.id}
              style={[styles.documentCard, isDark && styles.documentCardDark]}
            >
              <View style={styles.documentIcon}>
                {getFileIcon(doc.type)}
              </View>
              <View style={styles.documentInfo}>
                <View style={styles.documentHeader}>
                  <Text style={[styles.documentName, isDark && styles.documentNameDark]} numberOfLines={1}>
                    {doc.name}
                  </Text>
                  {doc.starred && <Star size={16} color="#f59e0b" fill="#f59e0b" />}
                </View>
                <Text style={[styles.documentMeta, isDark && styles.documentMetaDark]}>
                  {doc.folder} • {formatFileSize(doc.size)} • {doc.uploadedDate}
                </Text>
                {doc.project && (
                  <Text style={[styles.documentProject, isDark && styles.documentProjectDark]}>
                    {doc.project}
                  </Text>
                )}
              </View>
              <View style={styles.documentActions}>
                <TouchableOpacity style={styles.actionIcon}>
                  <Eye size={20} color="#0ea5e9" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionIcon}>
                  <Download size={20} color="#10b981" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionIcon}>
                  <Share size={20} color="#6b7280" />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Upload Button */}
        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={() => {}}
            style={[styles.uploadButton, isDark && styles.uploadButtonDark]}
          >
            <Upload size={20} color="#0ea5e9" />
            <Text style={[styles.uploadButtonText, isDark && styles.uploadButtonTextDark]}>
              Upload Document
            </Text>
          </PushableButton>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  containerDark: {
    backgroundColor: '#111827',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 20,
    paddingTop: 10,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  titleDark: {
    color: '#f9fafb',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  subtitleDark: {
    color: '#9ca3af',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  sectionTitleDark: {
    color: '#f9fafb',
  },
  folderContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  folderChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  folderChipDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  folderChipSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#0ea5e9',
  },
  folderChipText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  folderChipTextDark: {
    color: '#d1d5db',
  },
  folderChipTextSelected: {
    color: '#0ea5e9',
    fontWeight: '600',
  },
  documentCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    alignItems: 'center',
  },
  documentCardDark: {
    backgroundColor: '#1f2937',
  },
  documentIcon: {
    marginRight: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  documentNameDark: {
    color: '#f9fafb',
  },
  documentMeta: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  documentMetaDark: {
    color: '#9ca3af',
  },
  documentProject: {
    fontSize: 12,
    color: '#0ea5e9',
    fontWeight: '500',
  },
  documentProjectDark: {
    color: '#0ea5e9',
  },
  documentActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionIcon: {
    padding: 8,
  },
  actionsContainer: {
    padding: 20,
    paddingBottom: 32,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#0ea5e9',
  },
  uploadButtonDark: {
    backgroundColor: '#1f2937',
    borderColor: '#0ea5e9',
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0ea5e9',
  },
  uploadButtonTextDark: {
    color: '#0ea5e9',
  },
});

