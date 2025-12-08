// Tests - Unit: Color Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { ColorUtils } from '@/lib/color/color-utils';

describe('Color Utils', () => {
  it('should convert hex to RGB', () => {
    const rgb = ColorUtils.hexToRgb('#ff0000');
    expect(rgb).toEqual({ r: 255, g: 0, b: 0 });
  });

  it('should convert RGB to hex', () => {
    const hex = ColorUtils.rgbToHex(255, 0, 0);
    expect(hex).toBe('#ff0000');
  });

  it('should lighten color', () => {
    const lightened = ColorUtils.lighten('#000000', 50);
    expect(lightened).not.toBe('#000000');
    expect(lightened).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('should darken color', () => {
    const darkened = ColorUtils.darken('#ffffff', 50);
    expect(darkened).not.toBe('#ffffff');
    expect(darkened).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('should get contrast color', () => {
    expect(ColorUtils.getContrastColor('#000000')).toBe('#FFFFFF');
    expect(ColorUtils.getContrastColor('#ffffff')).toBe('#000000');
  });
});
