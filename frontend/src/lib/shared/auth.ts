// GENERATED from packages/shared/src by scripts/sync-shared.mjs — do not edit here.
// Edit packages/shared/src and run `pnpm sync:shared`.
import { z } from 'zod';

export const emailSchema = z.string().trim().toLowerCase().email().max(254);

export const registerInputSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  name: z.string().trim().min(1).max(100),
});
export type RegisterInput = z.infer<typeof registerInputSchema>;

export const loginInputSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
});
export type LoginInput = z.infer<typeof loginInputSchema>;

export const roleSchema = z.enum(['owner', 'manager', 'operator', 'farmer', 'viewer']);
export type Role = z.infer<typeof roleSchema>;

export const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  role: roleSchema,
});
export type User = z.infer<typeof userSchema>;

/**
 * Shared demo account used when the API runs with DEMO_MODE=1 (no sign-in needed).
 * The .invalid TLD can never be a real address, and the account has no usable password.
 */
export const DEMO_USER_EMAIL = 'demo@mkulima-msmart.invalid';

export function isDemoUser(user: Pick<User, 'email'> | null | undefined): boolean {
  return user?.email === DEMO_USER_EMAIL;
}

export const authResponseSchema = z.object({ token: z.string(), user: userSchema });
export type AuthResponse = z.infer<typeof authResponseSchema>;
