// GENERATED from packages/shared/src by scripts/sync-shared.mjs — do not edit here.
// Edit packages/shared/src and run `pnpm sync:shared`.
import { z } from 'zod';

/** The phases the bridge's state machine moves through (see missionStateMachine.ts). */
export const flightPhaseSchema = z.enum([
  'planned',
  'preflight',
  'takeoff',
  'scanning',
  'returning',
  'landed',
  'aborted',
]);
