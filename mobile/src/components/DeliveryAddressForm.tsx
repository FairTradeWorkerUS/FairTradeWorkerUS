// Delivery Address Form Component
// Mobile version of DeliveryAddressForm for pizza rewards

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { MapPin, CheckCircle, AlertCircle } from 'lucide-react-native';
import { apiClient } from '@fairtradeworker/shared';
import type { Address } from '@/types';

interface DeliveryAddressFormProps {
  userId: string;
  currentAddress?: Address & {
    apt?: string;
    unit?: string;
    postal_code?: string;
  };
  onSave?: () => void;
}

export function DeliveryAddressForm({ userId, currentAddress, onSave }: DeliveryAddressFormProps) {
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    street: currentAddress?.street || '',
    apt: currentAddress?.apt || currentAddress?.unit || '',
    city: currentAddress?.city || '',
    state: currentAddress?.state || '',
    postal_code: currentAddress?.zip || currentAddress?.postal_code || '',
    consent: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateAddress = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.street.trim()) {
      newErrors.street = 'Street address is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    } else if (formData.state.length !== 2) {
      newErrors.state = 'State must be 2-letter abbreviation (e.g., CA, NY)';
    }

    if (!formData.postal_code.trim()) {
      newErrors.postal_code = 'ZIP code is required';
    } else if (!/^\d{5}(-\d{4})?$/.test(formData.postal_code)) {
      newErrors.postal_code = 'Invalid ZIP code format (e.g., 12345 or 12345-6789)';
    }

    if (!formData.consent) {
      newErrors.consent = 'You must consent to receive pizza deliveries';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateAddress()) {
      Alert.alert('Validation Error', 'Please fix the errors below');
      return;
    }

    setSaving(true);
    try {
      // Format address for storage
      const deliveryAddress: Address = {
        street: formData.street.trim(),
        city: formData.city.trim(),
        state: formData.state.trim().toUpperCase(),
        zip: formData.postal_code.trim(),
        ...(formData.apt && { apt: formData.apt.trim(), unit: formData.apt.trim() }),
      };

      // Update user record
      const { error } = await apiClient.put(`/users/${userId}`, {
        delivery_address: deliveryAddress,
        delivery_address_verified: true,
        pizza_delivery_consent: formData.consent,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;

      Alert.alert('Success', 'Delivery address saved! Pizza rewards will be sent to this address.');
      onSave?.();
    } catch (error: any) {
      console.error('Failed to save address:', error);
      Alert.alert('Error', error.message || 'Failed to save address. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="bg-white rounded-xl p-4 mb-4 border border-gray-200">
      <View className="flex-row items-center mb-3">
        <MapPin size={24} color="#0ea5e9" />
        <Text className="text-xl font-bold text-gray-900 ml-2">Pizza Delivery Address</Text>
      </View>
      <Text className="text-sm text-gray-600 mb-4">
        When your referrals complete their first job, we'll send you a hot pizza to this address!
      </Text>

      <View className="space-y-4">
          <View>
            <Text className="text-sm font-semibold text-gray-900 mb-1">
              Street Address <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className={`border rounded-lg px-4 py-3 text-base ${errors.street ? 'border-red-500' : 'border-gray-300'}`}
              value={formData.street}
              onChangeText={(text) => {
                setFormData({ ...formData, street: text });
                if (errors.street) setErrors({ ...errors, street: '' });
              }}
              placeholder="123 Main Street"
              placeholderTextColor="#9ca3af"
            />
            {errors.street && (
              <View className="flex-row items-center mt-1">
                <AlertCircle size={16} color="#ef4444" />
                <Text className="text-sm text-red-500 ml-1">{errors.street}</Text>
              </View>
            )}
          </View>

          <View>
            <Text className="text-sm font-semibold text-gray-900 mb-1">Apt/Unit (Optional)</Text>
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3 text-base"
              value={formData.apt}
              onChangeText={(text) => setFormData({ ...formData, apt: text })}
              placeholder="Apt 4B"
              placeholderTextColor="#9ca3af"
            />
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Text className="text-sm font-semibold text-gray-900 mb-1">
                City <Text className="text-red-500">*</Text>
              </Text>
              <TextInput
                className={`border rounded-lg px-4 py-3 text-base ${errors.city ? 'border-red-500' : 'border-gray-300'}`}
                value={formData.city}
                onChangeText={(text) => {
                  setFormData({ ...formData, city: text });
                  if (errors.city) setErrors({ ...errors, city: '' });
                }}
                placeholder="New York"
                placeholderTextColor="#9ca3af"
              />
              {errors.city && (
                <View className="flex-row items-center mt-1">
                  <AlertCircle size={16} color="#ef4444" />
                  <Text className="text-sm text-red-500 ml-1">{errors.city}</Text>
                </View>
              )}
            </View>

            <View className="w-20">
              <Text className="text-sm font-semibold text-gray-900 mb-1">
                State <Text className="text-red-500">*</Text>
              </Text>
              <TextInput
                className={`border rounded-lg px-4 py-3 text-base ${errors.state ? 'border-red-500' : 'border-gray-300'}`}
                value={formData.state}
                onChangeText={(text) => {
                  setFormData({ ...formData, state: text.toUpperCase() });
                  if (errors.state) setErrors({ ...errors, state: '' });
                }}
                placeholder="NY"
                placeholderTextColor="#9ca3af"
                maxLength={2}
                autoCapitalize="characters"
              />
              {errors.state && (
                <View className="flex-row items-center mt-1">
                  <AlertCircle size={16} color="#ef4444" />
                  <Text className="text-sm text-red-500 ml-1">{errors.state}</Text>
                </View>
              )}
            </View>
          </View>

          <View>
            <Text className="text-sm font-semibold text-gray-900 mb-1">
              ZIP Code <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className={`border rounded-lg px-4 py-3 text-base ${errors.postal_code ? 'border-red-500' : 'border-gray-300'}`}
              value={formData.postal_code}
              onChangeText={(text) => {
                setFormData({ ...formData, postal_code: text });
                if (errors.postal_code) setErrors({ ...errors, postal_code: '' });
              }}
              placeholder="10001"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
            />
            {errors.postal_code && (
              <View className="flex-row items-center mt-1">
                <AlertCircle size={16} color="#ef4444" />
                <Text className="text-sm text-red-500 ml-1">{errors.postal_code}</Text>
              </View>
            )}
          </View>
        </View>

        <View className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
          <TouchableOpacity
            onPress={() => {
              setFormData({ ...formData, consent: !formData.consent });
              if (errors.consent) setErrors({ ...errors, consent: '' });
            }}
            className="flex-row items-start"
          >
            <View className={`w-5 h-5 border-2 rounded mt-0.5 mr-3 items-center justify-center ${formData.consent ? 'bg-primary-500 border-primary-500' : 'border-gray-300'}`}>
              {formData.consent && <CheckCircle size={16} color="#ffffff" fill="#ffffff" />}
            </View>
            <View className="flex-1">
              <Text className="text-sm text-gray-900">
                <Text className="font-bold">Pizza Delivery Consent:</Text> I consent to receive pizza rewards at the address above.
                (Via DoorDash API - any pizza place, ~$15 value; delivery subject to DoorDash availability.)
                <Text className="text-red-500"> *</Text>
              </Text>
            </View>
          </TouchableOpacity>
          {errors.consent && (
            <View className="flex-row items-center mt-2">
              <AlertCircle size={16} color="#ef4444" />
              <Text className="text-sm text-red-500 ml-1">{errors.consent}</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          className="bg-primary-500 rounded-lg py-4 mt-4 items-center"
        >
          {saving ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text className="text-white font-semibold text-base">Save Delivery Address</Text>
          )}
        </TouchableOpacity>

        {currentAddress && (
          <Text className="text-xs text-gray-500 text-center mt-2">
            This address will be used for all pizza reward deliveries
          </Text>
        )}
      </View>
    </View>
  );
}

