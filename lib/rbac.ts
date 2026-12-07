'use server';

import { createServerClient } from './supabase/server';

export interface AuthContext {
  userId: string;
  email: string;
  role: 'admin' | 'user';
  isOwner: boolean;
  isActive: boolean;
}

const OWNER_EMAILS = new Set(
  [
    process.env.PRIMARY_OWNER_EMAIL,
    'Anubhuti.agnihotri1@gmail.com',
    'anubhuti.agnihotri1@gmail.com',
  ]
    .filter(Boolean)
    .map((e) => e!.toLowerCase())
);

/**
 * Verifies the current authenticated user and their role from public.profiles
 * using agni schema v3.2 columns (role, is_active).
 * Never trusts client-side state.
 */
export async function getAuthContext(): Promise<AuthContext | null> {
  const supabase = createServerClient();
  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    const { data: profile, error: profileError } = await (supabase
      .from('profiles' as any) as any)
      .select('role, is_active')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      console.error('[RBAC] Profile lookup error:', profileError.message);
      return null;
    }

    // If profile exists and is explicitly suspended (is_active === false), deny access
    const isActive = profile ? profile.is_active !== false : true;
    if (!isActive) return null;

    const emailLower = (user.email || '').toLowerCase();
    const isOwner = OWNER_EMAILS.has(emailLower) || profile?.role === 'super_admin';

    const rawRole = (profile?.role || '').toLowerCase();
    const role: 'admin' | 'user' =
      rawRole === 'admin' || rawRole === 'super_admin' || isOwner ? 'admin' : 'user';

    return {
      userId: user.id,
      email: user.email || '',
      role,
      isOwner,
      isActive,
    };
  } catch (err) {
    console.error('[RBAC] Unexpected error in getAuthContext:', err);
    return null;
  }
}

/**
 * Enforces that the caller is an active ADMIN or PRIMARY OWNER.
 */
export async function requireAdmin(): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx || ctx.role !== 'admin') {
    throw new Error('Unauthorized: Admin access required.');
  }
  return ctx;
}

/**
 * Enforces that the caller is the PRIMARY OWNER.
 */
export async function requireOwner(): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx || !ctx.isOwner) {
    throw new Error('Forbidden: Primary Owner access required.');
  }
  return ctx;
}
