// Security Hardening - Data Encryption
// v2.2.0-400K-CRUISE-CONTROL
// Encryption utilities for sensitive data

/**
 * Data Encryptor
 * Handles encryption/decryption of sensitive data
 */
export class DataEncryptor {
  private algorithm = 'AES-GCM';
  private keyLength = 256;
  private ivLength = 12;

  /**
   * Encrypt data
   */
  async encrypt(data: string, key: CryptoKey): Promise<EncryptedData> {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);

    const iv = crypto.getRandomValues(new Uint8Array(this.ivLength));

    const encrypted = await crypto.subtle.encrypt(
      {
        name: this.algorithm,
        iv,
      },
      key,
      dataBuffer
    );

    return {
      data: Array.from(new Uint8Array(encrypted)),
      iv: Array.from(iv),
      algorithm: this.algorithm,
    };
  }

  /**
   * Decrypt data
   */
  async decrypt(encrypted: EncryptedData, key: CryptoKey): Promise<string> {
    const encryptedBuffer = new Uint8Array(encrypted.data);
    const iv = new Uint8Array(encrypted.iv);

    const decrypted = await crypto.subtle.decrypt(
      {
        name: this.algorithm,
        iv,
      },
      key,
      encryptedBuffer
    );

    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  }

  /**
   * Generate encryption key
   */
  async generateKey(): Promise<CryptoKey> {
    return await crypto.subtle.generateKey(
      {
        name: this.algorithm,
        length: this.keyLength,
      },
      true, // extractable
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Hash sensitive data (one-way)
   */
  async hash(data: string): Promise<string> {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);

    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);

    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
}

export interface EncryptedData {
  data: number[];
  iv: number[];
  algorithm: string;
}
