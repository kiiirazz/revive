import { describe, expect, it } from 'vitest';
import { generateAccessToken, verifyAccessToken } from '../tokens';

describe('token utils', () => {
  it('generates verifiable access tokens', () => {
    const token = generateAccessToken({ sub: 'user-1', email: 'a@example.com', role: 'user' });
    const payload = verifyAccessToken(token);
    expect(payload.email).toBe('a@example.com');
  });
});

