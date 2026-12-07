'use server';

import { createServerClient } from '../supabase/server';
import { requireAdmin, requireOwner } from '../rbac';
import { logActivity } from '../logger';

export interface AdminUserRow {
  id: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'user' | string;
  is_active: boolean;
  created_at: string;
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

function isProtectedOwner(email?: string | null, role?: string | null): boolean {
  if (role === 'super_admin') return true;
  if (email && OWNER_EMAILS.has(email.toLowerCase())) return true;
  return false;
}

export async function fetchAllUsers() {
  try {
    const ctx = await requireAdmin();
    const supabase = createServerClient();

    const { data, error } = await (supabase
      .from('profiles' as any) as any)
      .select('id, email, full_name, role, is_active, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      return { success: false, error: error.message, currentUser: ctx };
    }

    return {
      success: true,
      data: (data || []) as AdminUserRow[],
      currentUser: ctx,
    };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Unauthorized' };
  }
}

export async function updateUserRole(targetUserId: string, newRole: 'admin' | 'user') {
  try {
    // Only Primary Owner can promote/demote administrator privileges
    const ctx = await requireOwner();
    const supabase = createServerClient();

    const { data: target, error: fetchError } = await (supabase
      .from('profiles' as any) as any)
      .select('id, email, role')
      .eq('id', targetUserId)
      .single();

    if (fetchError || !target) {
      return { success: false, error: 'User not found.' };
    }

    if (isProtectedOwner(target.email, target.role)) {
      return { success: false, error: 'Forbidden: Cannot modify the Primary Owner account.' };
    }

    if (target.id === ctx.userId && newRole !== 'admin') {
      return { success: false, error: 'You cannot demote yourself.' };
    }

    const { error } = await (supabase
      .from('profiles' as any) as any)
      .update({ role: newRole, updated_at: new Date().toISOString() })
      .eq('id', targetUserId);

    if (error) {
      return { success: false, error: error.message };
    }

    await logActivity({
      actionType: 'update',
      entityType: 'system' as any,
      description: `Updated role for ${target.email} to ${newRole}`,
      entityId: targetUserId,
      metadata: { updated_by: ctx.email, new_role: newRole },
    });

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Forbidden' };
  }
}

export async function toggleUserAccess(targetUserId: string, suspend: boolean) {
  try {
    const ctx = await requireAdmin();
    const supabase = createServerClient();

    const { data: target, error: fetchError } = await (supabase
      .from('profiles' as any) as any)
      .select('id, email, role')
      .eq('id', targetUserId)
      .single();

    if (fetchError || !target) {
      return { success: false, error: 'User not found.' };
    }

    if (isProtectedOwner(target.email, target.role)) {
      return { success: false, error: 'Forbidden: Cannot suspend the Primary Owner account.' };
    }

    if (target.id === ctx.userId) {
      return { success: false, error: 'You cannot suspend your own active account.' };
    }

    const { error } = await (supabase
      .from('profiles' as any) as any)
      .update({ is_active: !suspend, updated_at: new Date().toISOString() })
      .eq('id', targetUserId);

    if (error) {
      return { success: false, error: error.message };
    }

    await logActivity({
      actionType: 'update',
      entityType: 'system' as any,
      description: `${suspend ? 'Suspended' : 'Activated'} access for ${target.email}`,
      entityId: targetUserId,
      metadata: { updated_by: ctx.email, is_active: !suspend },
    });

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Unauthorized' };
  }
}
