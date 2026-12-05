import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs script without type declarations
import { staleFiles } from '../../../scripts/sync-shared.mjs';

describe('frontend vendored copy of shared', () => {
  it('matches packages/shared/src (run `pnpm sync:shared` if this fails)', () => {
    expect(staleFiles()).toEqual([]);
  });
});
