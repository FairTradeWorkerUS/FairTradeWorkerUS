// Enterprise CRM - Geo Utils
// v2.2.0-400K-CRUISE-CONTROL
// Geographic and location utilities

export interface Coordinate {
  lat: number;
  lng: number;
}

export interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

/**
 * Geo Utils
 * Utility functions for geographic calculations
 */
export class GeoUtils {
  /**
   * Calculate distance between two coordinates (Haversine formula)
   */
  static distance(coord1: Coordinate, coord2: Coordinate): number {
    const R = 6371; // Earth radius in kilometers
    const dLat = this.toRadians(coord2.lat - coord1.lat);
    const dLng = this.toRadians(coord2.lng - coord1.lng);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(coord1.lat)) *
        Math.cos(this.toRadians(coord2.lat)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Convert degrees to radians
   */
  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Check if coordinate is within bounding box
   */
  static isWithinBounds(coord: Coordinate, bounds: BoundingBox): boolean {
    return (
      coord.lat >= bounds.minLat &&
      coord.lat <= bounds.maxLat &&
      coord.lng >= bounds.minLng &&
      coord.lng <= bounds.maxLng
    );
  }

  /**
   * Calculate bounding box from center and radius
   */
  static boundingBoxFromCenter(
    center: Coordinate,
    radiusKm: number
  ): BoundingBox {
    const latRadius = radiusKm / 111; // Approximate km per degree latitude
    const lngRadius =
      radiusKm / (111 * Math.cos(this.toRadians(center.lat)));

    return {
      minLat: center.lat - latRadius,
      maxLat: center.lat + latRadius,
      minLng: center.lng - lngRadius,
      maxLng: center.lng + lngRadius,
    };
  }

  /**
   * Calculate midpoint between two coordinates
   */
  static midpoint(coord1: Coordinate, coord2: Coordinate): Coordinate {
    return {
      lat: (coord1.lat + coord2.lat) / 2,
      lng: (coord1.lng + coord2.lng) / 2,
    };
  }

  /**
   * Format coordinate as string
   */
  static formatCoordinate(coord: Coordinate, precision: number = 6): string {
    return `${coord.lat.toFixed(precision)},${coord.lng.toFixed(precision)}`;
  }

  /**
   * Parse coordinate from string
   */
  static parseCoordinate(str: string): Coordinate | null {
    const parts = str.split(',').map(p => parseFloat(p.trim()));
    if (parts.length !== 2 || isNaN(parts[0]) || isNaN(parts[1])) {
      return null;
    }
    return { lat: parts[0], lng: parts[1] };
  }

  /**
   * Validate coordinate
   */
  static isValidCoordinate(coord: Coordinate): boolean {
    return (
      coord.lat >= -90 &&
      coord.lat <= 90 &&
      coord.lng >= -180 &&
      coord.lng <= 180
    );
  }
}
