// Expense Tracker Screen - Mobile
// Track business expenses and tax deductions

import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, useColorScheme, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Receipt, Plus, Trash, Pencil, Filter, ChartBar, Calendar, Tag, DollarSign, TrendingUp } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface Expense {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  receipt?: string;
  taxDeductible: boolean;
}

export default function ExpenseTrackerScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([
    {
      id: '1',
      date: '2025-01-15',
      category: 'Materials',
      description: 'Lumber and hardware',
      amount: 450.00,
      taxDeductible: true,
    },
    {
      id: '2',
      date: '2025-01-14',
      category: 'Tools',
      description: 'Power drill and accessories',
      amount: 289.99,
      taxDeductible: true,
    },
    {
      id: '3',
      date: '2025-01-12',
      category: 'Vehicle',
      description: 'Gas and maintenance',
      amount: 125.50,
      taxDeductible: true,
    },
  ]);
  const [filterCategory, setFilterCategory] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const categories = ['All', 'Materials', 'Tools', 'Vehicle', 'Insurance', 'Licenses', 'Marketing', 'Office', 'Other'];

  const filteredExpenses = expenses.filter(exp => {
    if (filterCategory !== 'all' && exp.category !== filterCategory) return false;
    return true;
  });

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const taxDeductibleTotal = expenses
    .filter(exp => exp.taxDeductible)
    .reduce((sum, exp) => sum + exp.amount, 0);

  const categoryTotals = categories.slice(1).reduce((acc, cat) => {
    acc[cat] = expenses
      .filter(exp => exp.category === cat)
      .reduce((sum, exp) => sum + exp.amount, 0);
    return acc;
  }, {} as Record<string, number>);

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Receipt size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Expense Tracker</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Track business expenses and deductions
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <DollarSign size={24} color="#ef4444" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              ${totalExpenses.toFixed(2)}
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Total Expenses</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <TrendingUp size={24} color="#10b981" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              ${taxDeductibleTotal.toFixed(2)}
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Tax Deductible</Text>
          </View>
        </View>

        {/* Category Filter */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                onPress={() => setFilterCategory(category === 'All' ? 'all' : category)}
                style={[
                  styles.categoryChip,
                  filterCategory === (category === 'All' ? 'all' : category) && styles.categoryChipSelected,
                  isDark && styles.categoryChipDark,
                ]}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    filterCategory === (category === 'All' ? 'all' : category) && styles.categoryChipTextSelected,
                    isDark && styles.categoryChipTextDark,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Expenses List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            {filteredExpenses.length} Expenses
          </Text>
          {filteredExpenses.map((expense) => (
            <View key={expense.id} style={[styles.expenseCard, isDark && styles.expenseCardDark]}>
              <View style={styles.expenseHeader}>
                <View style={styles.expenseInfo}>
                  <View style={styles.expenseTitleRow}>
                    <Text style={[styles.expenseDescription, isDark && styles.expenseDescriptionDark]}>
                      {expense.description}
                    </Text>
                    {expense.taxDeductible && (
                      <View style={styles.taxBadge}>
                        <Text style={styles.taxBadgeText}>Tax</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.expenseMeta}>
                    <Tag size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <Text style={[styles.expenseCategory, isDark && styles.expenseCategoryDark]}>
                      {expense.category}
                    </Text>
                    <Calendar size={14} color={isDark ? '#9ca3af' : '#6b7280'} style={styles.metaIcon} />
                    <Text style={[styles.expenseDate, isDark && styles.expenseDateDark]}>
                      {expense.date}
                    </Text>
                  </View>
                </View>
                <View style={styles.expenseAmount}>
                  <Text style={[styles.expenseAmountText, isDark && styles.expenseAmountTextDark]}>
                    ${expense.amount.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Add Expense Button */}
        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={() => setShowAddForm(true)}
            style={[styles.addButton, isDark && styles.addButtonDark]}
          >
            <Plus size={20} color="#0ea5e9" />
            <Text style={[styles.addButtonText, isDark && styles.addButtonTextDark]}>Add Expense</Text>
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
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statCardDark: {
    backgroundColor: '#1f2937',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
  },
  statValueDark: {
    color: '#f9fafb',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  statLabelDark: {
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
  categoryContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  categoryChipDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  categoryChipSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#0ea5e9',
  },
  categoryChipText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  categoryChipTextDark: {
    color: '#d1d5db',
  },
  categoryChipTextSelected: {
    color: '#0ea5e9',
    fontWeight: '600',
  },
  expenseCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  expenseCardDark: {
    backgroundColor: '#1f2937',
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  expenseInfo: {
    flex: 1,
  },
  expenseTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  expenseDescription: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  expenseDescriptionDark: {
    color: '#f9fafb',
  },
  taxBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#10b98120',
  },
  taxBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#10b981',
    textTransform: 'uppercase',
  },
  expenseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  expenseCategory: {
    fontSize: 12,
    color: '#6b7280',
  },
  expenseCategoryDark: {
    color: '#9ca3af',
  },
  metaIcon: {
    marginLeft: 8,
  },
  expenseDate: {
    fontSize: 12,
    color: '#6b7280',
  },
  expenseDateDark: {
    color: '#9ca3af',
  },
  expenseAmount: {
    alignItems: 'flex-end',
  },
  expenseAmountText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ef4444',
  },
  expenseAmountTextDark: {
    color: '#ef4444',
  },
  actionsContainer: {
    padding: 20,
    paddingBottom: 32,
  },
  addButton: {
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
  addButtonDark: {
    backgroundColor: '#1f2937',
    borderColor: '#0ea5e9',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0ea5e9',
  },
  addButtonTextDark: {
    color: '#0ea5e9',
  },
});

