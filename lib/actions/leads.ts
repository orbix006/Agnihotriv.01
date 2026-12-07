'use server';

import { createServerClient } from '../supabase/server';
import { mapUiToDbStatus, mapDbToUiStatus, UiStatus } from '../utils/leadStatusMapper';
import { requireAdmin } from '../rbac';

export interface LeadHistoryRow {
  id: string;
  lead_id: string;
  from_status: string | null;
  to_status: string;
  changed_by: string | null;
  changed_at: string;
  created_at: string;
  old_status?: string | null;
  new_status?: string | null;
  notes?: string | null;
}

export interface LeadWithUiStatus {
  id: string;
  recordType: 'lead' | 'service_request';
  category: 'form' | 'link';
  name: string;
  phone: string;
  email: string;
  city: string;
  pin_code: string;
  instrument: string;
  eventType: string;
  eventName: string;
  eventDate: string;
  sourceLink: string;
  message: string;
  status: string;
  uiStatus: UiStatus;
  internal_notes: string;
  is_read: boolean;
  created_at: string;
  updated_at: string;
}

function parseMeta(message: string | null | undefined, key: string): string {
  if (!message) return '';
  const regex = new RegExp(`${key}:\\s*([^|\\]\\n]+)`, 'i');
  const match = message.match(regex);
  return match ? match[1].trim() : '';
}

function stripMetaPrefix(message: string | null | undefined): string {
  if (!message) return '';
  return message.replace(/^\[[^\]]+\]\s*\n*/m, '').trim();
}

function mapLeadRow(row: any): LeadWithUiStatus {
  const src = row.source_page || '';
  const isLink = typeof src === 'string' && src.startsWith('link:');
  return {
    id: row.id,
    recordType: 'lead',
    category: isLink ? 'link' : 'form',
    name: row.full_name || '—',
    phone: row.mobile || '—',
    email: row.email || '—',
    city: row.city || '—',
    pin_code: row.pin_code || '—',
    instrument: row.interested_in || '—',
    eventType: parseMeta(row.message, 'Type') || row.interested_in || '—',
    eventName: parseMeta(row.message, 'Event') || '—',
    eventDate: parseMeta(row.message, 'Date') || '—',
    sourceLink: isLink ? src.replace(/^link:/, '') : src || '—',
    message: stripMetaPrefix(row.message) || '—',
    status: row.status || 'new',
    uiStatus: mapDbToUiStatus(row.status),
    internal_notes: row.latest_note || '',
    is_read: row.status !== 'new',
    created_at: row.created_at,
    updated_at: row.updated_at || row.created_at,
  };
}

function mapServiceRequestRow(row: any): LeadWithUiStatus {
  return {
    id: row.id,
    recordType: 'service_request',
    category: 'form',
    name: row.full_name || '—',
    phone: row.mobile || '—',
    email: row.email || '—',
    city: row.city || '—',
    pin_code: '—',
    instrument: row.service_type || '—',
    eventType: row.service_type || 'Performance Enquiry',
    eventName: row.venue || '—',
    eventDate: row.event_date ? String(row.event_date).slice(0, 10) : '—',
    sourceLink: row.source_page || '/',
    message: stripMetaPrefix(row.message) || '—',
    status: row.status || 'new',
    uiStatus: mapDbToUiStatus(row.status),
    internal_notes: '',
    is_read: row.status !== 'new',
    created_at: row.created_at,
    updated_at: row.updated_at || row.created_at,
  };
}

export async function fetchLeads(params: {
  category?: 'form' | 'link';
  search?: string;
  status?: UiStatus | 'All';
  dateFrom?: string;
  dateTo?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}) {
  await requireAdmin();
  const supabase = createServerClient();
  const category = params.category || 'form';
  const page = params.page || 1;
  const limit = params.limit || 12;
  const sortAsc = params.sortOrder === 'asc';

  // Fetch leads
  const { data: leadsData } = await (supabase.from('leads' as any) as any)
    .select('*')
    .is('deleted_at', null);

  const allLeads = ((leadsData as any[]) || []).map(mapLeadRow);

  const formAll = allLeads.filter((l) => l.category === 'form');
  const linkAll = allLeads.filter((l) => l.category === 'link');

  let pool = category === 'link' ? linkAll : formAll;

  if (params.search) {
    const q = params.search.toLowerCase();
    pool = pool.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.sourceLink.toLowerCase().includes(q)
    );
  }

  if (params.status && params.status !== 'All') {
    pool = pool.filter((l) => l.uiStatus === params.status);
  }

  if (params.dateFrom) {
    const fromTs = new Date(`${params.dateFrom}T00:00:00.000Z`).getTime();
    pool = pool.filter((l) => new Date(l.created_at).getTime() >= fromTs);
  }

  if (params.dateTo) {
    const toTs = new Date(`${params.dateTo}T23:59:59.999Z`).getTime();
    pool = pool.filter((l) => new Date(l.created_at).getTime() <= toTs);
  }

  pool.sort((a, b) => {
    const ta = new Date(a.created_at).getTime();
    const tb = new Date(b.created_at).getTime();
    return sortAsc ? ta - tb : tb - ta;
  });

  const totalCount = pool.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const offset = (page - 1) * limit;
  const paginated = pool.slice(offset, offset + limit);

  return {
    success: true,
    data: paginated,
    count: totalCount,
    totalPages,
    formCount: formAll.length,
    linkCount: linkAll.length,
  };
}

export async function fetchLeadById(id: string) {
  await requireAdmin();
  const supabase = createServerClient();

  const { data: leadData } = await (supabase.from('leads' as any) as any)
    .select('*')
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle();

  if (leadData) {
    const { data: notesData } = await (supabase.from('lead_notes' as any) as any)
      .select('note')
      .eq('lead_id', id)
      .order('created_at', { ascending: false })
      .limit(1);

    return {
      success: true,
      data: mapLeadRow({ ...leadData, latest_note: notesData?.[0]?.note || '' }),
    };
  }

  const { data: srData } = await (supabase.from('service_requests' as any) as any)
    .select('*')
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle();

  if (srData) {
    return { success: true, data: mapServiceRequestRow(srData) };
  }

  return { success: false, error: 'Lead not found' };
}

export async function fetchUnreadLeads() {
  await requireAdmin();
  const supabase = createServerClient();
  const { data, error } = await (supabase.from('notifications' as any) as any)
    .select('*')
    .eq('is_read', false)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    return { success: false, error: error.message, data: [] as any[] };
  }

  const mapped = ((data as any[]) || []).map((n) => ({
    id: n.entity_id || n.id,
    notificationId: n.id,
    name: n.title || 'New Notification',
    instrument: n.body || '',
    city: '',
    created_at: n.created_at,
  }));

  return { success: true, data: mapped };
}

export async function markLeadAsRead(leadOrNotificationId: string) {
  await requireAdmin();
  const supabase = createServerClient();

  await (supabase.from('notifications' as any) as any)
    .update({ is_read: true, read_at: new Date().toISOString() })
    .or(`id.eq.${leadOrNotificationId},entity_id.eq.${leadOrNotificationId}`);

  return { success: true };
}

export async function markAllLeadsAsRead() {
  await requireAdmin();
  const supabase = createServerClient();
  await (supabase as any).rpc('mark_all_notifications_read');
  return { success: true };
}

export async function fetchLeadHistory(leadId: string) {
  await requireAdmin();
  const supabase = createServerClient();
  const { data, error } = await (supabase.from('lead_status_history' as any) as any)
    .select('*')
    .eq('lead_id', leadId)
    .order('changed_at', { ascending: false });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data };
}

export async function updateLeadStatus(
  id: string,
  newUiStatus: UiStatus,
  _note?: string,
  recordType: 'lead' | 'service_request' = 'lead'
) {
  await requireAdmin();
  const supabase = createServerClient();
  const newDbStatus = mapUiToDbStatus(newUiStatus);
  const table = recordType === 'service_request' ? 'service_requests' : 'leads';

  const { data, error } = await (supabase.from(table as any) as any)
    .update({ status: newDbStatus, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  return {
    success: true,
    data: recordType === 'service_request' ? mapServiceRequestRow(data) : mapLeadRow(data),
  };
}

export async function updateLeadNotes(id: string, note: string) {
  const ctx = await requireAdmin();
  const supabase = createServerClient();

  const { error } = await (supabase.from('lead_notes' as any) as any).insert({
    lead_id: id,
    author_id: ctx.userId,
    note,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function deleteLead(id: string, recordType: 'lead' | 'service_request' = 'lead') {
  await requireAdmin();
  const supabase = createServerClient();

  if (recordType === 'service_request') {
    const { error } = await (supabase.from('service_requests' as any) as any)
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  const { error } = await (supabase as any).rpc('soft_delete_lead', { p_lead_id: id });
  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}
