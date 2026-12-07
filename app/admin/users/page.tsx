'use client';

import React, { useState, useEffect, useTransition, useCallback } from 'react';
import {
  ShieldCheck,
  Crown,
  UserCheck,
  UserX,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowUpCircle,
  ArrowDownCircle,
} from 'lucide-react';
import {
  fetchAllUsers,
  updateUserRole,
  toggleUserAccess,
  AdminUserRow,
} from '@/lib/actions/users';
import { AuthContext } from '@/lib/rbac';
import { format } from 'date-fns';

export default function UsersAdminPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [currentUser, setCurrentUser] = useState<AuthContext | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const showNotice = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4500);
  };

  const loadUsers = useCallback(async () => {
    setLoading(true);
    const res = await fetchAllUsers();
    if (res.success && res.data) {
      setUsers(res.data);
      if (res.currentUser) setCurrentUser(res.currentUser);
    } else {
      showNotice('error', res.error || 'Failed to load users.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = (user: AdminUserRow, newRole: 'admin' | 'user') => {
    setConfirmAction({
      title: newRole === 'admin' ? 'Promote to Admin' : 'Revoke Admin Role',
      message:
        newRole === 'admin'
          ? `Grant full Admin Panel access to ${user.email}?`
          : `Demote ${user.email} to a standard User? They will lose Admin Panel access.`,
      onConfirm: () => {
        setConfirmAction(null);
        startTransition(async () => {
          const res = await updateUserRole(user.id, newRole);
          if (res.success) {
            showNotice('success', `Updated role for ${user.email} to ${newRole.toUpperCase()}.`);
            loadUsers();
          } else {
            showNotice('error', res.error || 'Failed to update role.');
          }
        });
      },
    });
  };

  const handleToggleAccess = (user: AdminUserRow, suspend: boolean) => {
    setConfirmAction({
      title: suspend ? 'Suspend Account Access' : 'Restore Account Access',
      message: suspend
        ? `Suspend access for ${user.email}? They will no longer be able to access protected resources.`
        : `Restore account access for ${user.email}?`,
      onConfirm: () => {
        setConfirmAction(null);
        startTransition(async () => {
          const res = await toggleUserAccess(user.id, suspend);
          if (res.success) {
            showNotice('success', suspend ? `Account suspended for ${user.email}.` : `Account activated for ${user.email}.`);
            loadUsers();
          } else {
            showNotice('error', res.error || 'Failed to update access.');
          }
        });
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gold/15 pb-6">
        <div>
          <h1 className="font-cormorant text-3xl text-ivory font-light flex items-center gap-3">
            <ShieldCheck className="w-7 h-7 text-gold" />
            Users &amp; Role-Based Access Control
          </h1>
          <p className="text-xs text-muted mt-1 font-jost">
            Manage Admin permissions, User roles, and Primary Owner authority.
          </p>
        </div>

        <button
          onClick={loadUsers}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 bg-warm-black border border-gold/25 hover:border-gold text-xs text-gold rounded-lg transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Notification Banner */}
      {notification && (
        <div
          className={`p-4 rounded-lg border flex items-center gap-3 text-xs font-jost ${
            notification.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
              : 'bg-red-950/40 border-red-500/40 text-red-200'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-warm-black border border-gold/15 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gold/15 bg-onyx/60 text-[10px] uppercase tracking-widest text-muted font-jost">
                <th className="py-4 px-5">User / Email</th>
                <th className="py-4 px-5">Role</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5">Joined</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/10 text-xs font-jost">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-muted">
                    <Loader2 className="w-6 h-6 animate-spin text-gold mx-auto mb-2" />
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-muted">
                    No user profiles found.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isTargetOwner = u.role === 'super_admin' || u.email?.toLowerCase() === 'anubhuti.agnihotri1@gmail.com';
                  const isTargetAdmin = u.role === 'admin' || isTargetOwner;
                  const isSelf = currentUser?.userId === u.id;
                  const isSuspended = u.is_active === false;

                  return (
                    <tr key={u.id} className="hover:bg-gold/[0.02] transition-colors">
                      <td className="py-4 px-5">
                        <div className="font-medium text-ivory flex items-center gap-2">
                          {u.full_name || 'Unnamed User'}
                          {isSelf && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-gold/15 text-gold border border-gold/30 uppercase tracking-wider">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-muted mt-0.5">{u.email}</div>
                      </td>

                      <td className="py-4 px-5">
                        {isTargetOwner ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gold/20 text-gold border border-gold/40 text-[10px] uppercase tracking-wider font-semibold">
                            <Crown className="w-3 h-3" />
                            Primary Admin
                          </span>
                        ) : isTargetAdmin ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] uppercase tracking-wider font-semibold">
                            <ShieldCheck className="w-3 h-3" />
                            Admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 text-muted border border-white/10 text-[10px] uppercase tracking-wider">
                            User
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-5">
                        {isSuspended ? (
                          <span className="text-red-400 text-[11px] font-medium">Suspended</span>
                        ) : (
                          <span className="text-emerald-400 text-[11px] font-medium">Active</span>
                        )}
                      </td>

                      <td className="py-4 px-5 text-muted text-[11px]">
                        {u.created_at ? format(new Date(u.created_at), 'dd MMM yyyy') : '—'}
                      </td>

                      <td className="py-4 px-5 text-right">
                        {isTargetOwner ? (
                          <span className="text-[11px] text-muted/60 italic">Protected Owner</span>
                        ) : (
                          <div className="inline-flex items-center gap-2 justify-end flex-wrap">
                            {currentUser?.isOwner && (isTargetAdmin ? (
                              <button
                                disabled={isPending || isSelf}
                                onClick={() => handleRoleChange(u, 'user')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-amber-500/30 text-amber-300 hover:bg-amber-500/10 text-[11px] disabled:opacity-40 transition-colors"
                              >
                                <ArrowDownCircle className="w-3.5 h-3.5" />
                                Revoke Admin
                              </button>
                            ) : (
                              <button
                                disabled={isPending}
                                onClick={() => handleRoleChange(u, 'admin')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-gold/30 text-gold hover:bg-gold/10 text-[11px] disabled:opacity-40 transition-colors"
                              >
                                <ArrowUpCircle className="w-3.5 h-3.5" />
                                Make Admin
                              </button>
                            ))}

                            {!isSelf && (
                              <button
                                disabled={isPending}
                                onClick={() => handleToggleAccess(u, !isSuspended)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-[11px] disabled:opacity-40 transition-colors ${
                                  isSuspended
                                    ? 'border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10'
                                    : 'border-red-500/30 text-red-300 hover:bg-red-500/10'
                                }`}
                              >
                                {isSuspended ? (
                                  <>
                                    <UserCheck className="w-3.5 h-3.5" />
                                    Activate
                                  </>
                                ) : (
                                  <>
                                    <UserX className="w-3.5 h-3.5" />
                                    Suspend
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-warm-black border border-gold/30 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-cormorant text-2xl text-ivory">{confirmAction.title}</h3>
            <p className="text-xs text-muted font-jost leading-relaxed">{confirmAction.message}</p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 text-xs text-muted hover:text-ivory border border-gold/15 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction.onConfirm}
                className="px-4 py-2 text-xs bg-gold text-onyx font-semibold rounded-lg hover:bg-gold-light transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
