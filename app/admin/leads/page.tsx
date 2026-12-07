'use client';

import React, { useState, useEffect, useTransition, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Inbox,
  Search,
  Mail,
  Phone,
  Calendar,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  Save,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Link2,
  FileText,
  X,
  ArrowUpDown,
} from 'lucide-react';
import {
  fetchLeads,
  fetchLeadById,
  updateLeadStatus,
  updateLeadNotes,
  deleteLead,
  markLeadAsRead,
  LeadWithUiStatus,
} from '@/lib/actions/leads';
import { UiStatus } from '@/lib/utils/leadStatusMapper';
import LeadTimeline from '@/components/admin/leads/LeadTimeline';
import { format } from 'date-fns';

const STATUSES: (UiStatus | 'All')[] = ['All', 'New', 'In Progress', 'Closed'];

function getStatusBadgeClasses(status: UiStatus) {
  switch (status) {
    case 'New':
      return 'bg-gold/15 text-gold border-gold/40';
    case 'In Progress':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    case 'Closed':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  }
}

function LeadsAdminContent() {
  const searchParams = useSearchParams();
  const leadIdParam = searchParams.get('leadId');

  const [category, setCategory] = useState<'form' | 'link'>('form');
  const [leads, setLeads] = useState<LeadWithUiStatus[]>([]);
  const [formCount, setFormCount] = useState(0);
  const [linkCount, setLinkCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Search, Filters, Sort & Pagination
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<UiStatus | 'All'>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);

  // Selection & Details
  const [selectedLead, setSelectedLead] = useState<LeadWithUiStatus | null>(null);
  const [notes, setNotes] = useState('');
  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<LeadWithUiStatus | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const showNotice = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const loadLeads = useCallback(async () => {
    setLoading(true);
    const res = await fetchLeads({
      category,
      search: debouncedSearch,
      status: statusFilter,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      sortOrder,
      page,
      limit: 12,
    });
    if (res.success && res.data) {
      setLeads(res.data);
      setTotalPages(res.totalPages);
      setFormCount(res.formCount);
      setLinkCount(res.linkCount);
      setSelectedLead((current) => {
        if (!current) return null;
        return res.data.find((l) => l.id === current.id) || current;
      });
    }
    setLoading(false);
  }, [category, debouncedSearch, statusFilter, dateFrom, dateTo, sortOrder, page]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  useEffect(() => {
    if (!leadIdParam) return;
    fetchLeadById(leadIdParam).then((res) => {
      if (res.success && res.data) {
        setCategory(res.data.category);
        setSelectedLead(res.data);
        setNotes(res.data.internal_notes || '');
        markLeadAsRead(res.data.id);
      }
    });
  }, [leadIdParam]);

  const handleSelectLead = (lead: LeadWithUiStatus) => {
    setSelectedLead(lead);
    setNotes(lead.internal_notes || '');
    if (!lead.is_read) {
      markLeadAsRead(lead.id);
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, is_read: true } : l)));
    }
  };

  const handleStatusChange = (newStatus: UiStatus) => {
    if (!selectedLead) return;
    startTransition(async () => {
      const res = await updateLeadStatus(selectedLead.id, newStatus, undefined, selectedLead.recordType);
      if (res.success && res.data) {
        setSelectedLead(res.data);
        loadLeads();
        showNotice('success', `Lead status updated to ${newStatus.toUpperCase()}.`);
      } else {
        showNotice('error', 'Failed to update status: ' + res.error);
      }
    });
  };

  const handleSaveNotes = () => {
    if (!selectedLead) return;
    startTransition(async () => {
      const res = await updateLeadNotes(selectedLead.id, notes);
      if (res.success) {
        showNotice('success', 'Internal notes saved.');
        loadLeads();
      } else {
        showNotice('error', 'Failed to save notes: ' + res.error);
      }
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    startTransition(async () => {
      const res = await deleteLead(target.id, target.recordType);
      if (res.success) {
        if (selectedLead?.id === target.id) setSelectedLead(null);
        showNotice('success', 'Lead deleted.');
        loadLeads();
      } else {
        showNotice('error', 'Failed to delete lead: ' + res.error);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gold/15 pb-6">
        <div>
          <h1 className="font-cormorant text-3xl text-ivory font-light flex items-center gap-2.5">
            <Inbox className="w-7 h-7 text-gold" />
            Leads Management
          </h1>
          <p className="text-xs text-muted mt-1 font-jost">
            Track and manage enquiries from website forms and dedicated enquiry links.
          </p>
        </div>

        <button
          onClick={loadLeads}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 bg-warm-black border border-gold/25 hover:border-gold text-xs text-gold rounded-lg transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Category Tabs: FROM FORM & FROM LINK */}
      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={() => {
            setCategory('form');
            setSelectedLead(null);
            setPage(1);
          }}
          className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider font-jost border transition-all ${
            category === 'form'
              ? 'bg-gold text-onyx border-gold font-semibold'
              : 'bg-warm-black text-muted border-gold/20 hover:border-gold/50 hover:text-ivory'
          }`}
        >
          <FileText className="w-4 h-4" />
          From Form
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] ${
              category === 'form' ? 'bg-onyx/20 text-onyx' : 'bg-gold/15 text-gold'
            }`}
          >
            {formCount}
          </span>
        </button>

        <button
          onClick={() => {
            setCategory('link');
            setSelectedLead(null);
            setPage(1);
          }}
          className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider font-jost border transition-all ${
            category === 'link'
              ? 'bg-gold text-onyx border-gold font-semibold'
              : 'bg-warm-black text-muted border-gold/20 hover:border-gold/50 hover:text-ivory'
          }`}
        >
          <Link2 className="w-4 h-4" />
          From Link
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] ${
              category === 'link' ? 'bg-onyx/20 text-onyx' : 'bg-gold/15 text-gold'
            }`}
          >
            {linkCount}
          </span>
        </button>
      </div>

      {/* Notice */}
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

      {/* Search, Status Filters, Date Range & Sort */}
      <div className="bg-warm-black border border-gold/15 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Name, Phone, or Email..."
              className="w-full bg-onyx border border-gold/20 rounded-lg pl-10 pr-4 py-2 text-xs text-ivory placeholder:text-muted/60 focus:outline-none focus:border-gold"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {STATUSES.map((st) => (
              <button
                key={st}
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-jost border transition-all ${
                  statusFilter === st
                    ? 'bg-gold text-onyx border-gold font-semibold'
                    : 'bg-onyx text-muted border-gold/15 hover:border-gold/40 hover:text-ivory'
                }`}
              >
                {st}
              </button>
            ))}

            <button
              onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-onyx border border-gold/20 rounded-lg text-xs text-ivory hover:border-gold"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-gold" />
              {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-gold/10 text-xs">
          <span className="text-[10px] uppercase tracking-wider text-muted">Submission Date:</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className="bg-onyx border border-gold/15 rounded px-2.5 py-1.5 text-xs text-ivory"
          />
          <span className="text-muted">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className="bg-onyx border border-gold/15 rounded px-2.5 py-1.5 text-xs text-ivory"
          />
          {(dateFrom || dateTo) && (
            <button
              onClick={() => {
                setDateFrom('');
                setDateTo('');
              }}
              className="text-[11px] text-gold hover:underline"
            >
              Clear dates
            </button>
          )}
        </div>
      </div>

      {/* Main Content: Table + Optional Detail Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div
          className={`${
            selectedLead ? 'xl:col-span-7' : 'xl:col-span-12'
          } bg-warm-black border border-gold/15 rounded-xl overflow-hidden shadow-lg`}
        >
          <div className="overflow-x-auto">
            {category === 'form' ? (
              /* FROM FORM TABLE */
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gold/15 bg-onyx/60 text-[10px] uppercase tracking-widest text-muted font-jost">
                    <th className="py-3.5 px-4">Name</th>
                    <th className="py-3.5 px-4">Phone</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Event Type</th>
                    <th className="py-3.5 px-4">Message</th>
                    <th className="py-3.5 px-4">Event Name</th>
                    <th className="py-3.5 px-4">Event Date</th>
                    <th className="py-3.5 px-4">Submitted</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gold/10 text-xs font-jost">
                  {loading ? (
                    <tr>
                      <td colSpan={10} className="py-14 text-center text-muted">
                        <Loader2 className="w-6 h-6 animate-spin text-gold mx-auto mb-2" />
                        Loading form enquiries...
                      </td>
                    </tr>
                  ) : leads.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-14 text-center text-muted">
                        No form enquiries found.
                      </td>
                    </tr>
                  ) : (
                    leads.map((lead) => (
                      <tr
                        key={`${lead.recordType}-${lead.id}`}
                        onClick={() => handleSelectLead(lead)}
                        className={`cursor-pointer transition-colors ${
                          selectedLead?.id === lead.id ? 'bg-gold/10' : 'hover:bg-gold/[0.03]'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-medium text-ivory whitespace-nowrap">{lead.name}</td>
                        <td className="py-3.5 px-4 text-muted whitespace-nowrap">{lead.phone}</td>
                        <td className="py-3.5 px-4 text-muted">{lead.email}</td>
                        <td className="py-3.5 px-4 text-muted whitespace-nowrap">{lead.eventType}</td>
                        <td className="py-3.5 px-4 text-muted max-w-[180px] truncate">{lead.message}</td>
                        <td className="py-3.5 px-4 text-muted whitespace-nowrap">{lead.eventName}</td>
                        <td className="py-3.5 px-4 text-muted whitespace-nowrap">{lead.eventDate}</td>
                        <td className="py-3.5 px-4 text-muted whitespace-nowrap text-[11px]">
                          {lead.created_at ? format(new Date(lead.created_at), 'dd MMM yyyy, HH:mm') : '—'}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[10px] uppercase tracking-wider font-medium ${getStatusBadgeClasses(
                              lead.uiStatus
                            )}`}
                          >
                            {lead.uiStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget(lead);
                            }}
                            className="p-1.5 text-muted hover:text-red-400 rounded transition-colors"
                            title="Delete lead"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              /* FROM LINK TABLE */
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gold/15 bg-onyx/60 text-[10px] uppercase tracking-widest text-muted font-jost">
                    <th className="py-3.5 px-4">Name</th>
                    <th className="py-3.5 px-4">Phone Number</th>
                    <th className="py-3.5 px-4">Email Address</th>
                    <th className="py-3.5 px-4">Source Link</th>
                    <th className="py-3.5 px-4">Submission Date</th>
                    <th className="py-3.5 px-4">Lead Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gold/10 text-xs font-jost">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-14 text-center text-muted">
                        <Loader2 className="w-6 h-6 animate-spin text-gold mx-auto mb-2" />
                        Loading link enquiries...
                      </td>
                    </tr>
                  ) : leads.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-14 text-center text-muted">
                        No link-based enquiries found.
                      </td>
                    </tr>
                  ) : (
                    leads.map((lead) => (
                      <tr
                        key={lead.id}
                        onClick={() => handleSelectLead(lead)}
                        className={`cursor-pointer transition-colors ${
                          selectedLead?.id === lead.id ? 'bg-gold/10' : 'hover:bg-gold/[0.03]'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-medium text-ivory whitespace-nowrap">{lead.name}</td>
                        <td className="py-3.5 px-4 text-muted whitespace-nowrap">{lead.phone}</td>
                        <td className="py-3.5 px-4 text-muted">{lead.email}</td>
                        <td className="py-3.5 px-4 text-gold whitespace-nowrap">{lead.sourceLink}</td>
                        <td className="py-3.5 px-4 text-muted whitespace-nowrap text-[11px]">
                          {lead.created_at ? format(new Date(lead.created_at), 'dd MMM yyyy, HH:mm') : '—'}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[10px] uppercase tracking-wider font-medium ${getStatusBadgeClasses(
                              lead.uiStatus
                            )}`}
                          >
                            {lead.uiStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget(lead);
                            }}
                            className="p-1.5 text-muted hover:text-red-400 rounded transition-colors"
                            title="Delete lead"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>

          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gold/10 flex items-center justify-between text-xs text-muted">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 border border-gold/20 rounded hover:border-gold disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 border border-gold/20 rounded hover:border-gold disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Selected Lead Detail Panel */}
        {selectedLead && (
          <div className="xl:col-span-5 bg-warm-black border border-gold/25 rounded-xl p-6 shadow-2xl space-y-6">
            <div className="flex items-start justify-between border-b border-gold/15 pb-4">
              <div>
                <h2 className="font-cormorant text-2xl text-ivory">{selectedLead.name}</h2>
                <p className="text-[11px] text-muted mt-0.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gold" />
                  {selectedLead.created_at
                    ? format(new Date(selectedLead.created_at), 'dd MMM yyyy • hh:mm a')
                    : '—'}
                </p>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="p-1.5 text-muted hover:text-ivory rounded-full hover:bg-white/5"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-jost">
              <div className="p-3 bg-onyx/60 rounded-lg border border-gold/10 flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gold shrink-0" />
                <span className="text-ivory truncate">{selectedLead.phone}</span>
              </div>
              <div className="p-3 bg-onyx/60 rounded-lg border border-gold/10 flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-gold shrink-0" />
                <span className="text-ivory truncate">{selectedLead.email}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider text-muted flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-gold" />
                Enquiry Message
              </label>
              <div className="p-4 bg-onyx/60 border border-gold/10 rounded-lg text-xs text-ivory/90 whitespace-pre-wrap leading-relaxed">
                {selectedLead.message}
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-gold/10">
              <label className="text-[10px] uppercase tracking-wider text-muted block">Update Lead Status</label>
              <div className="flex items-center gap-2 flex-wrap">
                {(['New', 'In Progress', 'Closed'] as UiStatus[]).map((st) => (
                  <button
                    key={st}
                    disabled={isPending}
                    onClick={() => handleStatusChange(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                      selectedLead.uiStatus === st
                        ? 'bg-gold text-onyx border-gold font-semibold'
                        : 'bg-onyx border-gold/20 text-muted hover:text-ivory hover:border-gold/50'
                    }`}
                  >
                    {st.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {selectedLead.recordType === 'lead' && (
              <>
                <div className="space-y-2 pt-2 border-t border-gold/10">
                  <label className="text-[10px] uppercase tracking-wider text-muted block">Internal Notes</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add private follow-up notes..."
                    className="w-full bg-onyx border border-gold/15 rounded-lg p-3 text-xs text-ivory focus:outline-none focus:border-gold"
                  />
                  <button
                    onClick={handleSaveNotes}
                    disabled={isPending}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gold text-onyx text-xs font-semibold rounded-lg hover:bg-gold-light transition-colors disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Notes
                  </button>
                </div>

                <div className="pt-2 border-t border-gold/10">
                  <LeadTimeline consultationId={selectedLead.id} />
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-warm-black border border-gold/30 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-cormorant text-2xl text-ivory">Delete Lead Permanently?</h3>
            <p className="text-xs text-muted font-jost leading-relaxed">
              Are you sure you want to delete the enquiry from <strong>{deleteTarget.name}</strong>?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs text-muted hover:text-ivory border border-gold/15 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 text-xs bg-red-600 text-white font-semibold rounded-lg hover:bg-red-500"
              >
                Delete Lead
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LeadsAdminPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      }
    >
      <LeadsAdminContent />
    </Suspense>
  );
}
