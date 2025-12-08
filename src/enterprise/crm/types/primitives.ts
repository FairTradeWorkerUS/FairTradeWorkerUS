// Enterprise CRM Core - Primitive Types
// v2.2.0-400K-CRUISE-CONTROL

/**
 * UUID v4 string
 */
export type UUID = string;

/**
 * Positive integer (greater than zero)
 */
export type PositiveInt = number;

/**
 * Non-negative integer (zero or positive)
 */
export type NonNegativeInt = number;

/**
 * Currency amount in cents (integer)
 */
export type Cents = number;

/**
 * Percentage (0-100)
 */
export type Percentage = number;

/**
 * ISO 8601 date string
 */
export type ISODateString = string;

/**
 * Email address
 */
export type Email = string;

/**
 * Phone number (E.164 format)
 */
export type PhoneNumber = string;

/**
 * URL string
 */
export type URL = string;

/**
 * Base64 encoded string
 */
export type Base64 = string;
