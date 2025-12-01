import { describe, expect, it } from 'vitest';
import { comparePassword, hashPassword } from '../password';

describe('password utils', () => {
  it('hashes and compares password', async () => {
    const hash = await hashPassword('Secret123!');
    const matches = await comparePassword('Secret123!', hash);
    expect(matches).toBe(true);
    const mismatch = await comparePassword('Secret321!', hash);
    expect(mismatch).toBe(false);
  });
});

