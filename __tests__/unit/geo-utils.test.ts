// Tests - Unit: Geo Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { GeoUtils } from '@/lib/geo/geo-utils';

describe('Geo Utils', () => {
  const coord1 = { lat: 40.7128, lng: -74.006 };
  const coord2 = { lat: 34.0522, lng: -118.2437 };

  it('should calculate distance between coordinates', () => {
    const distance = GeoUtils.distance(coord1, coord2);
    expect(distance).toBeGreaterThan(0);
    expect(distance).toBeLessThan(5000); // NYC to LA is ~4000 km
  });

  it('should check if coordinate is within bounds', () => {
    const bounds = {
      minLat: 40,
      maxLat: 41,
      minLng: -75,
      maxLng: -74,
    };

    expect(GeoUtils.isWithinBounds(coord1, bounds)).toBe(true);
    expect(GeoUtils.isWithinBounds(coord2, bounds)).toBe(false);
  });

  it('should calculate midpoint', () => {
    const midpoint = GeoUtils.midpoint(coord1, coord2);
    expect(midpoint.lat).toBe((coord1.lat + coord2.lat) / 2);
    expect(midpoint.lng).toBe((coord1.lng + coord2.lng) / 2);
  });

  it('should format coordinate', () => {
    const formatted = GeoUtils.formatCoordinate(coord1, 4);
    expect(formatted).toContain('40.7128');
    expect(formatted).toContain('-74.006');
  });

  it('should parse coordinate', () => {
    const parsed = GeoUtils.parseCoordinate('40.7128,-74.006');
    expect(parsed?.lat).toBe(40.7128);
    expect(parsed?.lng).toBe(-74.006);
  });

  it('should validate coordinates', () => {
    expect(GeoUtils.isValidCoordinate(coord1)).toBe(true);
    expect(GeoUtils.isValidCoordinate({ lat: 91, lng: 0 })).toBe(false);
    expect(GeoUtils.isValidCoordinate({ lat: 0, lng: 181 })).toBe(false);
  });
});
