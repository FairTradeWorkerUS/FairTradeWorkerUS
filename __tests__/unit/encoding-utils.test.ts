// Tests - Unit: Encoding Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { EncodingUtils } from '@/lib/encoding/encoding-utils';

describe('Encoding Utils', () => {
  it('should encode and decode Base64', () => {
    const original = 'Hello, World!';
    const encoded = EncodingUtils.encodeBase64(original);
    const decoded = EncodingUtils.decodeBase64(encoded);

    expect(decoded).toBe(original);
  });

  it('should encode and decode hex', () => {
    const original = 'Hello';
    const encoded = EncodingUtils.encodeHex(original);
    const decoded = EncodingUtils.decodeHex(encoded);

    expect(decoded).toBe(original);
  });

  it('should URL encode and decode', () => {
    const original = 'hello world';
    const encoded = EncodingUtils.urlEncode(original);
    const decoded = EncodingUtils.urlDecode(encoded);

    expect(decoded).toBe(original);
    expect(encoded).toContain('%20');
  });

  it('should HTML encode and decode', () => {
    const original = '<div>Hello & World</div>';
    const encoded = EncodingUtils.htmlEncode(original);
    const decoded = EncodingUtils.htmlDecode(encoded);

    expect(encoded).toContain('&lt;');
    expect(encoded).toContain('&amp;');
    expect(decoded).toBe(original);
  });

  it('should convert to and from UTF-8 bytes', () => {
    const original = 'Hello, 世界!';
    const bytes = EncodingUtils.toUTF8Bytes(original);
    const decoded = EncodingUtils.fromUTF8Bytes(bytes);

    expect(decoded).toBe(original);
    expect(bytes).toBeInstanceOf(Uint8Array);
  });
});
