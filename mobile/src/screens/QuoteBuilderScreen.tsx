// Quote Builder Screen - Mobile
// Create professional quotes for clients

import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, useColorScheme, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { FileText, Plus, Trash, Save, Send, Calculator, DollarSign, Percent } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface QuoteItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  unitPriceCents: number;
  totalCents: number;
  category: 'labor' | 'materials' | 'equipment' | 'other';
}

export default function QuoteBuilderScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [quoteNumber] = useState(`QT-${Date.now()}`);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [projectAddress, setProjectAddress] = useState('');
  const [items, setItems] = useState<QuoteItem[]>([
    { id: '1', description: '', quantity: 1, unit: 'hr', unitPriceCents: 0, totalCents: 0, category: 'labor' },
  ]);
  const [laborRate, setLaborRate] = useState(75);
  const [materialMarkup, setMaterialMarkup] = useState(15);
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(8);
  const [notes, setNotes] = useState('');

  const dollarsToCents = (dollars: number): number => Math.round(dollars * 100);
  const centsToDollars = (cents: number): number => cents / 100;

  const updateItem = (id: string, field: keyof QuoteItem, value: string | number) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'unitPriceCents') {
          updated.totalCents = Math.round(updated.quantity * updated.unitPriceCents);
        }
        if (field === 'category' && value === 'labor') {
          updated.unitPriceCents = dollarsToCents(laborRate);
          updated.totalCents = Math.round(updated.quantity * updated.unitPriceCents);
        }
        return updated;
      }
      return item;
    }));
  };

  const addItem = () => {
    setItems([...items, {
      id: Date.now().toString(),
      description: '',
      quantity: 1,
      unit: 'hr',
      unitPriceCents: 0,
      totalCents: 0,
      category: 'labor',
    }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const subtotalCents = items.reduce((sum, item) => sum + item.totalCents, 0);
  const materialTotalCents = items
    .filter(item => item.category === 'materials')
    .reduce((sum, item) => sum + item.totalCents, 0);
  const materialMarkupCents = Math.round(materialTotalCents * materialMarkup / 100);
  const discountCents = Math.round(subtotalCents * discount / 100);
  const afterDiscountCents = subtotalCents + materialMarkupCents - discountCents;
  const taxCents = Math.round(afterDiscountCents * taxRate / 100);
  const totalCents = afterDiscountCents + taxCents;

  const handleSave = async () => {
    setLoading(true);
    try {
      // TODO: Save to API
      Alert.alert('Success', 'Quote saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save quote');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => {
    if (!clientEmail) {
      Alert.alert('Error', 'Please enter client email');
      return;
    }
    Alert.alert('Success', `Quote sent to ${clientEmail}`);
  };

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <FileText size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Quote Builder</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Quote #{quoteNumber}
            </Text>
          </View>
        </View>

        {/* Client Info */}
        <View style={[styles.section, isDark && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Client Information</Text>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDark && styles.labelDark]}>Client Name</Text>
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              value={clientName}
              onChangeText={setClientName}
              placeholder="Enter client name"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDark && styles.labelDark]}>Email</Text>
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              value={clientEmail}
              onChangeText={setClientEmail}
              placeholder="client@email.com"
              keyboardType="email-address"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDark && styles.labelDark]}>Project Address</Text>
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              value={projectAddress}
              onChangeText={setProjectAddress}
              placeholder="Enter project address"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            />
          </View>
        </View>

        {/* Line Items */}
        <View style={[styles.section, isDark && styles.sectionDark]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Line Items</Text>
            <TouchableOpacity onPress={addItem} style={styles.addButton}>
              <Plus size={20} color="#0ea5e9" />
            </TouchableOpacity>
          </View>
          {items.map((item, index) => (
            <View key={item.id} style={[styles.itemCard, isDark && styles.itemCardDark]}>
              <View style={styles.itemHeader}>
                <Text style={[styles.itemNumber, isDark && styles.itemNumberDark]}>#{index + 1}</Text>
                {items.length > 1 && (
                  <TouchableOpacity onPress={() => removeItem(item.id)}>
                    <Trash size={18} color="#ef4444" />
                  </TouchableOpacity>
                )}
              </View>
              <TextInput
                style={[styles.input, isDark && styles.inputDark]}
                value={item.description}
                onChangeText={(text) => updateItem(item.id, 'description', text)}
                placeholder="Item description"
                placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
              />
              <View style={styles.itemRow}>
                <View style={styles.itemField}>
                  <Text style={[styles.label, isDark && styles.labelDark]}>Qty</Text>
                  <TextInput
                    style={[styles.input, styles.inputSmall, isDark && styles.inputDark]}
                    value={item.quantity.toString()}
                    onChangeText={(text) => updateItem(item.id, 'quantity', parseFloat(text) || 0)}
                    keyboardType="numeric"
                    placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                  />
                </View>
                <View style={styles.itemField}>
                  <Text style={[styles.label, isDark && styles.labelDark]}>Unit</Text>
                  <TextInput
                    style={[styles.input, styles.inputSmall, isDark && styles.inputDark]}
                    value={item.unit}
                    onChangeText={(text) => updateItem(item.id, 'unit', text)}
                    placeholder="hr"
                    placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                  />
                </View>
                <View style={styles.itemField}>
                  <Text style={[styles.label, isDark && styles.labelDark]}>Price</Text>
                  <TextInput
                    style={[styles.input, styles.inputSmall, isDark && styles.inputDark]}
                    value={centsToDollars(item.unitPriceCents).toFixed(2)}
                    onChangeText={(text) => updateItem(item.id, 'unitPriceCents', dollarsToCents(parseFloat(text) || 0))}
                    keyboardType="numeric"
                    placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                  />
                </View>
                <View style={styles.itemField}>
                  <Text style={[styles.label, isDark && styles.labelDark]}>Total</Text>
                  <Text style={[styles.itemTotal, isDark && styles.itemTotalDark]}>
                    ${centsToDollars(item.totalCents).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={[styles.section, isDark && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Totals</Text>
          <View style={styles.totalsContainer}>
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, isDark && styles.totalLabelDark]}>Subtotal</Text>
              <Text style={[styles.totalValue, isDark && styles.totalValueDark]}>
                ${centsToDollars(subtotalCents).toFixed(2)}
              </Text>
            </View>
            {materialMarkupCents > 0 && (
              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, isDark && styles.totalLabelDark]}>Material Markup ({materialMarkup}%)</Text>
                <Text style={[styles.totalValue, isDark && styles.totalValueDark]}>
                  ${centsToDollars(materialMarkupCents).toFixed(2)}
                </Text>
              </View>
            )}
            {discountCents > 0 && (
              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, isDark && styles.totalLabelDark]}>Discount ({discount}%)</Text>
                <Text style={[styles.totalValue, isDark && styles.totalValueDark]}>
                  -${centsToDollars(discountCents).toFixed(2)}
                </Text>
              </View>
            )}
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, isDark && styles.totalLabelDark]}>Tax ({taxRate}%)</Text>
              <Text style={[styles.totalValue, isDark && styles.totalValueDark]}>
                ${centsToDollars(taxCents).toFixed(2)}
              </Text>
            </View>
            <View style={[styles.totalRow, styles.totalRowFinal]}>
              <Text style={[styles.totalLabel, styles.totalLabelFinal, isDark && styles.totalLabelFinalDark]}>Total</Text>
              <Text style={[styles.totalValue, styles.totalValueFinal, isDark && styles.totalValueFinalDark]}>
                ${centsToDollars(totalCents).toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={handleSave}
            style={[styles.actionButton, styles.saveButton]}
          >
            <Save size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>Save Quote</Text>
          </PushableButton>
          <PushableButton
            onPress={handleSend}
            style={[styles.actionButton, styles.sendButton]}
          >
            <Send size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>Send to Client</Text>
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
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionDark: {
    backgroundColor: '#1f2937',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  sectionTitleDark: {
    color: '#f9fafb',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  labelDark: {
    color: '#d1d5db',
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
  },
  inputDark: {
    backgroundColor: '#111827',
    borderColor: '#374151',
    color: '#f9fafb',
  },
  inputSmall: {
    padding: 8,
    fontSize: 14,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  itemCardDark: {
    backgroundColor: '#111827',
    borderColor: '#374151',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  itemNumberDark: {
    color: '#9ca3af',
  },
  itemRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  itemField: {
    flex: 1,
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginTop: 24,
  },
  itemTotalDark: {
    color: '#f9fafb',
  },
  totalsContainer: {
    gap: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  totalRowFinal: {
    borderBottomWidth: 0,
    borderTopWidth: 2,
    borderTopColor: '#e5e7eb',
    paddingTop: 12,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  totalLabelDark: {
    color: '#9ca3af',
  },
  totalLabelFinal: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  totalLabelFinalDark: {
    color: '#f9fafb',
  },
  totalValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  totalValueDark: {
    color: '#f9fafb',
  },
  totalValueFinal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0ea5e9',
  },
  totalValueFinalDark: {
    color: '#0ea5e9',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    paddingBottom: 32,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
  },
  saveButton: {
    backgroundColor: '#0ea5e9',
  },
  sendButton: {
    backgroundColor: '#10b981',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

