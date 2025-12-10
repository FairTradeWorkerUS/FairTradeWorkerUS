/**
 * Advanced Search and Filter Component
 * Comprehensive search with filters, sorting, saved searches, and keyboard shortcuts
 */

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MagnifyingGlass,
  SlidersHorizontal,
  X,
  Funnel,
  SortAscending,
  SortDescending,
  Clock,
  Star,
  Calendar,
  MapPin,
  CurrencyDollar,
  CheckCircle,
  ArrowClockwise,
} from '@phosphor-icons/react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

export interface FilterConfig {
  type: 'text' | 'select' | 'range' | 'date' | 'boolean' | 'multiselect';
  key: string;
  label: string;
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  placeholder?: string;
}

export interface SortOption {
  key: string;
  label: string;
  direction?: 'asc' | 'desc';
}

interface AdvancedSearchAndFilterProps<T> {
  data: T[];
  onFiltered: (filtered: T[]) => void;
  searchKeys?: (keyof T | string)[];
  searchPlaceholder?: string;
  filters?: FilterConfig[];
  sortOptions?: SortOption[];
  defaultSort?: string;
  showSavedSearches?: boolean;
  onSaveSearch?: (searchName: string, filters: any) => void;
  emptyMessage?: string;
  debounceMs?: number;
}

export function AdvancedSearchAndFilter<T extends Record<string, any>>({
  data,
  onFiltered,
  searchKeys = [],
  searchPlaceholder = 'Search...',
  filters = [],
  sortOptions = [],
  defaultSort,
  showSavedSearches = false,
  onSaveSearch,
  emptyMessage = 'No results found',
  debounceMs = 300,
}: AdvancedSearchAndFilterProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [filterValues, setFilterValues] = useState<Record<string, any>>({});
  const [sortBy, setSortBy] = useState<string>(defaultSort || sortOptions[0]?.key || '');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [savedSearches, setSavedSearches] = useState<Array<{ name: string; filters: any }>>([]);
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [searchTerm, debounceMs]);

  // Count active filters
  useEffect(() => {
    const count = Object.values(filterValues).filter(v => {
      if (v === null || v === undefined || v === '') return false;
      if (Array.isArray(v) && v.length === 0) return false;
      return true;
    }).length;
    setActiveFiltersCount(count);
  }, [filterValues]);

  // Filter and sort data
  const filteredData = useMemo(() => {
    let result = [...data];

    // Apply search
    if (debouncedSearchTerm && searchKeys.length > 0) {
      const searchLower = debouncedSearchTerm.toLowerCase();
      result = result.filter(item =>
        searchKeys.some(key => {
          const value = item[key];
          if (value === null || value === undefined) return false;
          // Handle nested properties (e.g., "address.city" becomes item.address?.city)
          if (typeof key === 'string' && key.includes('.')) {
            const keys = key.split('.');
            let nestedValue = item;
            for (const k of keys) {
              nestedValue = nestedValue?.[k];
              if (nestedValue === null || nestedValue === undefined) return false;
            }
            return String(nestedValue).toLowerCase().includes(searchLower);
          }
          return String(value).toLowerCase().includes(searchLower);
        })
      );
    }

    // Apply filters
    filters.forEach(filter => {
      const filterValue = filterValues[filter.key];
      if (filterValue === null || filterValue === undefined || filterValue === '') return;

      switch (filter.type) {
        case 'text':
          result = result.filter(item => {
            const value = String(item[filter.key] || '').toLowerCase();
            return value.includes(String(filterValue).toLowerCase());
          });
          break;
        case 'select':
          result = result.filter(item => item[filter.key] === filterValue);
          break;
        case 'multiselect':
          if (Array.isArray(filterValue) && filterValue.length > 0) {
            result = result.filter(item => filterValue.includes(item[filter.key]));
          }
          break;
        case 'range':
          const [min, max] = Array.isArray(filterValue) ? filterValue : [filter.min, filter.max];
          result = result.filter(item => {
            const value = Number(item[filter.key]);
            return (!min || value >= min) && (!max || value <= max);
          });
          break;
        case 'date':
          // Date filtering logic
          break;
        case 'boolean':
          result = result.filter(item => item[filter.key] === filterValue);
          break;
      }
    });

    // Apply sorting
    if (sortBy) {
      result.sort((a, b) => {
        const aVal = a[sortBy];
        const bVal = b[sortBy];
        
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;

        let comparison = 0;
        if (typeof aVal === 'string' && typeof bVal === 'string') {
          comparison = aVal.localeCompare(bVal);
        } else if (typeof aVal === 'number' && typeof bVal === 'number') {
          comparison = aVal - bVal;
        } else {
          comparison = String(aVal).localeCompare(String(bVal));
        }

        return sortDirection === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }, [data, debouncedSearchTerm, filterValues, sortBy, sortDirection, searchKeys, filters]);

  // Notify parent of filtered results
  useEffect(() => {
    onFiltered(filteredData);
  }, [filteredData, onFiltered]);

  const clearFilters = () => {
    setFilterValues({});
    setSearchTerm('');
    toast.success('Filters cleared');
  };

  const saveSearch = () => {
    const name = prompt('Name this search:');
    if (name && onSaveSearch) {
      onSaveSearch(name, { searchTerm, filterValues, sortBy, sortDirection });
      setSavedSearches(prev => [...prev, { name, filters: { searchTerm, filterValues, sortBy, sortDirection } }]);
      toast.success('Search saved');
    }
  };

  const loadSavedSearch = (savedSearch: typeof savedSearches[0]) => {
    setSearchTerm(savedSearch.filters.searchTerm || '');
    setFilterValues(savedSearch.filters.filterValues || {});
    setSortBy(savedSearch.filters.sortBy || '');
    setSortDirection(savedSearch.filters.sortDirection || 'desc');
    setShowFilters(false);
    toast.success(`Loaded: ${savedSearch.name}`);
  };

  const updateFilter = (key: string, value: any) => {
    setFilterValues(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-10 pr-10"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort Dropdown */}
        {sortOptions.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="dark:bg-black dark:text-white dark:border-black dark:hover:bg-black/80">
                {sortDirection === 'asc' ? (
                  <SortAscending className="w-4 h-4 mr-2" />
                ) : (
                  <SortDescending className="w-4 h-4 mr-2" />
                )}
                Sort
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Sort By</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {sortOptions.map(option => (
                <DropdownMenuItem
                  key={option.key}
                  onClick={() => {
                    if (sortBy === option.key) {
                      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
                    } else {
                      setSortBy(option.key);
                    }
                  }}
                >
                  <div className="flex items-center justify-between w-full">
                    <span>{option.label}</span>
                    {sortBy === option.key && (
                      <Badge variant="secondary" className="ml-2">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </Badge>
                    )}
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* Filters Button */}
        {filters.length > 0 && (
          <Button
            variant={showFilters || activeFiltersCount > 0 ? 'default' : 'outline'}
            onClick={() => setShowFilters(!showFilters)}
            className="dark:bg-black dark:text-white dark:border-black dark:hover:bg-black/80"
          >
            <Funnel className="w-4 h-4 mr-2" />
            Filters
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="ml-2">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        )}
      </div>

      {/* Active Filters */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm text-muted-foreground">Active filters:</span>
          {Object.entries(filterValues).map(([key, value]) => {
            if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
              return null;
            }
            const filter = filters.find(f => f.key === key);
            if (!filter) return null;

            const displayValue = Array.isArray(value) ? value.join(', ') : String(value);
            return (
              <Badge key={key} variant="secondary" className="gap-1">
                {filter.label}: {displayValue}
                <button
                  onClick={() => updateFilter(key, filter.type === 'multiselect' ? [] : '')}
                  className="ml-1 hover:text-destructive"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            );
          })}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-6 text-xs"
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && filters.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filters.map(filter => (
                  <div key={filter.key} className="space-y-2">
                    <Label>{filter.label}</Label>
                    {filter.type === 'text' && (
                      <Input
                        value={filterValues[filter.key] || ''}
                        onChange={(e) => updateFilter(filter.key, e.target.value)}
                        placeholder={filter.placeholder}
                      />
                    )}
                    {filter.type === 'select' && (
                      <Select
                        value={filterValues[filter.key] || ''}
                        onValueChange={(value) => updateFilter(filter.key, value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={filter.placeholder || `Select ${filter.label}`} />
                        </SelectTrigger>
                        <SelectContent>
                          {filter.options?.map(option => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    {filter.type === 'boolean' && (
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={filterValues[filter.key] || false}
                          onCheckedChange={(checked) => updateFilter(filter.key, checked)}
                        />
                        <span className="text-sm text-muted-foreground">
                          {filterValues[filter.key] ? 'Yes' : 'No'}
                        </span>
                      </div>
                    )}
                    {/* Add more filter types as needed */}
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results Count */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredData.length} of {data.length} results
      </div>
    </div>
  );
}
