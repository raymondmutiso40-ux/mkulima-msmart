import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';
import { demoModeEnabled } from './auth.js';

const saved = process.env.DEMO_MODE;
afterEach(() => {
  if (saved === undefined) delete process.env.DEMO_MODE;
  else process.env.DEMO_MODE = saved;
});

describe('demo mode', () => {
  it('is off unless DEMO_MODE is explicitly enabled', () => {
    expect(demoModeEnabled({})).toBe(false);
    expect(demoModeEnabled({ DEMO_MODE: '0' })).toBe(false);
    expect(demoModeEnabled({ DEMO_MODE: 'false' })).toBe(false);
    expect(demoModeEnabled({ DEMO_MODE: '1' })).toBe(true);
    expect(demoModeEnabled({ DEMO_MODE: 'true' })).toBe(true);
  });

  it('does not offer demo sign-in when demo mode is off', async () => {
    delete process.env.DEMO_MODE;
    const app = buildApp();
    const res = await app.inject({ method: 'POST', url: '/auth/demo' });
    expect(res.statusCode).toBe(404);
    await app.close();
  });
});
