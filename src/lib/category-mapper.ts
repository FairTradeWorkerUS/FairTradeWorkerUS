import { SERVICE_CATEGORIES, getCategoryById } from '@/types/service-categories';

/**
 * Maps a category name (from AI scope or user input) to a categoryId
 * Handles various formats and variations of category names
 */
export function mapCategoryToId(categoryName: string): string | undefined {
  if (!categoryName) return undefined;

  const normalized = categoryName.toLowerCase().trim();

  // Direct ID match
  const directMatch = SERVICE_CATEGORIES.find(cat => cat.id === normalized);
  if (directMatch) return directMatch.id;

  // Title match
  const titleMatch = SERVICE_CATEGORIES.find(cat => 
    cat.title.toLowerCase() === normalized
  );
  if (titleMatch) return titleMatch.id;

  // Partial match on title
  const partialMatch = SERVICE_CATEGORIES.find(cat => 
    normalized.includes(cat.title.toLowerCase()) || 
    cat.title.toLowerCase().includes(normalized)
  );
  if (partialMatch) return partialMatch.id;

  // Keyword mapping for common variations
  const keywordMap: Record<string, string> = {
    'concrete': 'concrete',
    'masonry': 'concrete',
    'cement': 'concrete',
    'interior': 'interior-finish',
    'finish': 'interior-finish',
    'interior finish': 'interior-finish',
    'plumbing': 'plumbing',
    'plumber': 'plumbing',
    'pipe': 'plumbing',
    'electrical': 'electrical',
    'electrician': 'electrical',
    'electric': 'electrical',
    'wiring': 'electrical',
    'hvac': 'hvac',
    'heating': 'hvac',
    'cooling': 'hvac',
    'air conditioning': 'hvac',
    'exterior': 'exterior-lifestyle',
    'lifestyle': 'exterior-lifestyle',
    'landscaping': 'exterior-lifestyle',
    'lawn': 'exterior-lifestyle',
    'yard': 'exterior-lifestyle',
    'structural': 'structural',
    'renovation': 'structural',
    'remodel': 'structural',
    'addition': 'structural',
    'cleaning': 'cleaning',
    'clean': 'cleaning',
    'handyman': 'handyman',
    'handy': 'handyman',
    'repair': 'handyman',
    'pest': 'pests',
    'pests': 'pests',
    'pest control': 'pests',
    'insect': 'pests',
    'rodent': 'pests',
  };

  // Check keyword map
  for (const [keyword, categoryId] of Object.entries(keywordMap)) {
    if (normalized.includes(keyword)) {
      return categoryId;
    }
  }

  // Try to find by checking subcategories
  for (const category of SERVICE_CATEGORIES) {
    for (const subcategory of category.subcategories) {
      if (subcategory.title.toLowerCase() === normalized || 
          normalized.includes(subcategory.title.toLowerCase())) {
        return category.id;
      }
    }
  }

  return undefined;
}

/**
 * Extracts category from job scope and maps it to categoryId
 */
export function extractCategoryFromScope(scope: { category?: string; jobTitle?: string; summary?: string }): string | undefined {
  // Try category field first
  if (scope.category) {
    const mapped = mapCategoryToId(scope.category);
    if (mapped) return mapped;
  }

  // Try to extract from job title
  if (scope.jobTitle) {
    const mapped = mapCategoryToId(scope.jobTitle);
    if (mapped) return mapped;
  }

  // Try to extract from summary
  if (scope.summary) {
    const summaryLower = scope.summary.toLowerCase();
    for (const category of SERVICE_CATEGORIES) {
      // Check if summary mentions category title or keywords
      if (summaryLower.includes(category.title.toLowerCase())) {
        return category.id;
      }
      
      // Check subcategories
      for (const subcategory of category.subcategories) {
        if (summaryLower.includes(subcategory.title.toLowerCase())) {
          return category.id;
        }
      }
    }
  }

  return undefined;
}

/**
 * Gets the service category name for a given categoryId
 */
export function getCategoryName(categoryId: string): string | undefined {
  const category = getCategoryById(categoryId);
  return category?.title;
}

