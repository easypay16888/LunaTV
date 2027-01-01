import { hashPassword, verifyPassword } from '@/lib/password';

import { isFourDigitPin } from './filter';

describe('parent PIN hashing', () => {
  it('hashes and verifies a 4-digit PIN without storing plaintext', () => {
    const pin = '2468';
    expect(isFourDigitPin(pin)).toBe(true);
    const hashed = hashPassword(pin);
    expect(hashed).not.toContain(pin);
    expect(hashed.includes(':')).toBe(true);
    expect(verifyPassword(pin, hashed)).toBe(true);
    expect(verifyPassword('0000', hashed)).toBe(false);
  });
});
