/**
 * Utility functions for normalizing data from external APIs
 */

/**
 * Converts null values to undefined for TypeScript compatibility
 * Optional values in TypeScript are idiomatically undefined, not null
 */
export const nilToUndef = <T>(v: T | null | undefined): T | undefined =>
  v === null ? undefined : v;

/**
 * Normalizes ID values to consistent string format
 * Removes leading zeros and trims whitespace
 */
export const normalizeId = (id: any): string => {
  if (id === null || id === undefined) {
    return '0';
  }
  
  // Convert to string and trim whitespace
  const stringValue = String(id).trim();
  
  // Remove leading zeros but keep at least one digit
  const normalized = stringValue.replace(/^0+/, '') || '0';
  
  return normalized;
};

/**
 * Safely converts any value to string with null checks
 */
export const safeToString = (value: any): string => {
  if (value === null || value === undefined) {
    return '0';
  }
  
  const stringValue = String(value).trim();
  return stringValue || '0';
};