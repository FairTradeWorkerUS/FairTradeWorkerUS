// Invoice Generator Screen - Mobile
// Create and manage invoices

import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, useColorScheme, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FileText, Plus, Trash, Save, Send, Download, Calendar, User, Building } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export default function InvoiceGeneratorScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [invoiceNumber] = useState(`INV-${Date.now()}`);
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [fromName, setFromName] = useState('');
  const [fromEmail, setFromEmail] = useState('');
  const [fromPhone, setFromPhone] = useState('');
  const [toName, setToName] = useState('');
  const [toEmail, setToEmail] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: '1', description: '', quantity: 1, rate: 0, amount: 0 },
  ]);
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('Payment due within 30 days.');

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'rate') {
          updated.amount = updated.quantity * updated.rate;
        }
        return updated;
      }
      return item;
    }));
  };

  const addItem = () => {
    setItems([...items, { id: Date.now().toString(), description: '', quantity: 1, rate: 0, amount: 0 }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handleSave = async () => {
    setLoading(true);
    try {
      Alert.alert('Success', 'Invoice saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save invoice');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => {
    if (!toEmail) {
      Alert.alert('Error', 'Please enter recipient email');
      return;
    }
    Alert.alert('Success', `Invoice sent to ${toEmail}`);
  };

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <FileText size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Invoice Generator</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>#{invoiceNumber}</Text>
          </View>
        </View>

        <View style={[styles.section, isDark && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>From (Your Business)</Text>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDark && styles.labelDark]}>Business Name</Text>
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              value={fromName}
              onChangeText={setFromName}
              placeholder="Your business name"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDark && styles.labelDark]}>Email</Text>
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              value={fromEmail}
              onChangeText={setFromEmail}
              keyboardType="email-address"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDark && styles.labelDark]}>Phone</Text>
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              value={fromPhone}
              onChangeText={setFromPhone}
              keyboardType="phone-pad"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            />
          </View>
        </View>

        <View style={[styles.section, isDark && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>To (Client)</Text>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDark && styles.labelDark]}>Client Name</Text>
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              value={toName}
              onChangeText={setToName}
              placeholder="Client name"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDark && styles.labelDark]}>Email</Text>
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              value={toEmail}
              onChangeText={setToEmail}
              keyboardType="email-address"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            />
          </View>
        </View>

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
                  <Text style={[styles.label, isDark && styles.labelDark]}>Rate</Text>
                  <TextInput
                    style={[styles.input, styles.inputSmall, isDark && styles.inputDark]}
                    value={item.rate.toString()}
                    onChangeText={(text) => updateItem(item.id, 'rate', parseFloat(text) || 0)}
                    keyboardType="numeric"
                    placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                  />
                </View>
                <View style={styles.itemField}>
                  <Text style={[styles.label, isDark && styles.labelDark]}>Amount</Text>
                  <Text style={[styles.itemTotal, isDark && styles.itemTotalDark]}>
                    ${item.amount.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.section, isDark && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Totals</Text>
          <View style={styles.totalsContainer}>
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, isDark && styles.totalLabelDark]}>Subtotal</Text>
              <Text style={[styles.totalValue, isDark && styles.totalValueDark]}>${subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, isDark && styles.totalLabelDark]}>Tax (8%)</Text>
              <Text style={[styles.totalValue, isDark && styles.totalValueDark]}>${tax.toFixed(2)}</Text>
            </View>
            <View style={[styles.totalRow, styles.totalRowFinal]}>
              <Text style={[styles.totalLabel, styles.totalLabelFinal, isDark && styles.totalLabelFinalDark]}>Total</Text>
              <Text style={[styles.totalValue, styles.totalValueFinal, isDark && styles.totalValueFinalDark]}>${total.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <PushableButton onPress={handleSave} style={[styles.actionButton, styles.saveButton]}>
            <Save size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>Save</Text>
          </PushableButton>
          <PushableButton onPress={handleSend} style={[styles.actionButton, styles.sendButton]}>
            <Send size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>Send</Text>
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

