// File a Claim Screen
// Mobile version of FileAClaim component

import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  ShieldCheck,
  Upload,
  FileText,
  User,
  MapPin,
  Calendar,
  Phone,
  Mail,
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';

export default function FileAClaimScreen() {
  const navigation = useNavigation();
  const { user: currentUser } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    warrantyNumber: '',
    jobAddress: '',
    installDate: '',
    jobType: '',
    description: '',
  });
  const [files, setFiles] = useState<any[]>([]);

  const handleSubmit = async () => {
    if (!formData.name || !formData.email || !formData.warrantyNumber || !formData.description) {
      Alert.alert('Validation Error', 'Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      // TODO: Replace with actual API call
      // await apiClient.post('/warranty/claims', { ...formData, files });
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      Alert.alert(
        'Success',
        'Claim submitted successfully! We will review and contact you within 2 business days.',
        [
          {
            text: 'OK',
            onPress: () => {
              // Reset form
              setFormData({
                name: currentUser?.name || '',
                email: currentUser?.email || '',
                phone: currentUser?.phone || '',
                warrantyNumber: '',
                jobAddress: '',
                installDate: '',
                jobType: '',
                description: '',
              });
              setFiles([]);
              navigation.goBack();
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to submit claim. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePickFiles = async () => {
    Alert.alert('File Upload', 'File upload functionality will be available in the next update');
  };

  const handlePickImages = async () => {
    Alert.alert('Photo Upload', 'Photo upload functionality will be available in the next update');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['bottom']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-white px-4 py-6 border-b border-gray-200">
          <View className="flex-row items-center mb-2">
            <View className="w-12 h-12 bg-primary-500 rounded-xl items-center justify-center mr-3">
              <ShieldCheck size={24} color="#ffffff" fill="#ffffff" />
            </View>
            <View className="flex-1">
              <Text className="text-2xl font-bold text-gray-900">File a Warranty Claim</Text>
              <Text className="text-sm text-gray-600 mt-1">
                Submit your claim and we'll review it within 2 business days
              </Text>
            </View>
          </View>
        </View>

        {/* Form */}
        <View className="p-4 space-y-4">
          <View className="bg-white rounded-xl p-4 border border-gray-200">
            <View className="space-y-4">
              {/* Name */}
              <View>
                <View className="flex-row items-center mb-1">
                  <User size={16} color="#6b7280" />
                  <Text className="text-sm font-semibold text-gray-700 ml-1">Your Name</Text>
                  <Text className="text-red-500 ml-1">*</Text>
                </View>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                  placeholder="John Smith"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              {/* Phone */}
              <View>
                <View className="flex-row items-center mb-1">
                  <Phone size={16} color="#6b7280" />
                  <Text className="text-sm font-semibold text-gray-700 ml-1">Phone Number</Text>
                  <Text className="text-red-500 ml-1">*</Text>
                </View>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                  value={formData.phone}
                  onChangeText={(text) => setFormData({ ...formData, phone: text })}
                  placeholder="(555) 123-4567"
                  placeholderTextColor="#9ca3af"
                  keyboardType="phone-pad"
                />
              </View>

              {/* Email */}
              <View>
                <View className="flex-row items-center mb-1">
                  <Mail size={16} color="#6b7280" />
                  <Text className="text-sm font-semibold text-gray-700 ml-1">Email</Text>
                  <Text className="text-red-500 ml-1">*</Text>
                </View>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                  value={formData.email}
                  onChangeText={(text) => setFormData({ ...formData, email: text })}
                  placeholder="john@example.com"
                  placeholderTextColor="#9ca3af"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              {/* Warranty Number */}
              <View>
                <View className="flex-row items-center mb-1">
                  <FileText size={16} color="#6b7280" />
                  <Text className="text-sm font-semibold text-gray-700 ml-1">Warranty Number</Text>
                  <Text className="text-red-500 ml-1">*</Text>
                </View>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                  value={formData.warrantyNumber}
                  onChangeText={(text) => setFormData({ ...formData, warrantyNumber: text })}
                  placeholder="WRN-12345-ABCD"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              {/* Job Address */}
              <View>
                <View className="flex-row items-center mb-1">
                  <MapPin size={16} color="#6b7280" />
                  <Text className="text-sm font-semibold text-gray-700 ml-1">Job Address</Text>
                  <Text className="text-red-500 ml-1">*</Text>
                </View>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                  value={formData.jobAddress}
                  onChangeText={(text) => setFormData({ ...formData, jobAddress: text })}
                  placeholder="123 Main St, City, State ZIP"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              {/* Install Date & Job Type */}
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <View className="flex-row items-center mb-1">
                    <Calendar size={16} color="#6b7280" />
                    <Text className="text-sm font-semibold text-gray-700 ml-1">Install Date</Text>
                  </View>
                  <TextInput
                    className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                    value={formData.installDate}
                    onChangeText={(text) => setFormData({ ...formData, installDate: text })}
                    placeholder="MM/DD/YYYY"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-semibold text-gray-700 mb-1">Job Type</Text>
                  <TextInput
                    className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                    value={formData.jobType}
                    onChangeText={(text) => setFormData({ ...formData, jobType: text })}
                    placeholder="Roofing, HVAC, etc."
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </View>

              {/* Description */}
              <View>
                <Text className="text-sm font-semibold text-gray-700 mb-1">Description of Issue</Text>
                <Text className="text-red-500 text-xs mb-1">*</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                  value={formData.description}
                  onChangeText={(text) => setFormData({ ...formData, description: text })}
                  placeholder="Please describe the issue in detail..."
                  placeholderTextColor="#9ca3af"
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
              </View>

              {/* File Upload */}
              <View>
                <View className="flex-row items-center mb-2">
                  <Upload size={16} color="#6b7280" />
                  <Text className="text-sm font-semibold text-gray-700 ml-1">Upload Photos/Documents</Text>
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={handlePickImages}
                    className="flex-1 bg-gray-100 border border-gray-300 rounded-lg py-3 items-center"
                  >
                    <Text className="text-sm font-semibold text-gray-700">Photos</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handlePickFiles}
                    className="flex-1 bg-gray-100 border border-gray-300 rounded-lg py-3 items-center"
                  >
                    <Text className="text-sm font-semibold text-gray-700">Documents</Text>
                  </TouchableOpacity>
                </View>
                {files.length > 0 && (
                  <Text className="text-sm text-gray-600 mt-2">
                    {files.length} file(s) selected
                  </Text>
                )}
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={submitting}
                className="bg-primary-500 rounded-lg py-4 items-center mt-4"
              >
                {submitting ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text className="text-white font-semibold text-base">Submit Claim</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

