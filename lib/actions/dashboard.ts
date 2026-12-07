'use server';

import { createServerClient } from '../supabase/server';
import { requireAdmin } from '../rbac';
import {
  format,
  subMonths,
  subDays,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfDay,
  endOfDay,
} from 'date-fns';

export async function fetchDashboardData() {
  await requireAdmin();
  const supabase = createServerClient();

  const now = new Date();
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);

  // 1. Call schema.txt admin_dashboard_metrics() RPC
  const { data: rpcMetrics } = await (supabase as any).rpc('admin_dashboard_metrics');
  const m = Array.isArray(rpcMetrics) ? rpcMetrics[0] : rpcMetrics || {};

  // 2. Call schema.txt admin_traffic_series() for daily, 6 months, and yearly
  const [
    { data: dailyRaw },
    { data: sixMonthRaw },
    { data: yearlyRaw },
    { count: totalLeadsCount },
    { count: totalUsersCount },
    { count: totalEventsCount },
    { data: leadsRaw },
    { data: usersRaw },
  ] = await Promise.all([
    (supabase as any).rpc('admin_traffic_series', { p_days: 30 }),
    (supabase as any).rpc('admin_traffic_series', { p_days: 180 }),
    (supabase as any).rpc('admin_traffic_series', { p_days: 365 }),
    (supabase.from('leads' as any) as any).select('*', { count: 'exact', head: true }).is('deleted_at', null),
    (supabase.from('profiles' as any) as any).select('*', { count: 'exact', head: true }),
    (supabase.from('events' as any) as any).select('*', { count: 'exact', head: true }).is('deleted_at', null),
    (supabase.from('leads' as any) as any)
      .select('created_at')
      .is('deleted_at', null)
      .gte('created_at', currentMonthStart.toISOString())
      .lte('created_at', currentMonthEnd.toISOString()),
    (supabase.from('profiles' as any) as any)
      .select('created_at')
      .gte('created_at', currentMonthStart.toISOString())
      .lte('created_at', currentMonthEnd.toISOString()),
  ]);

  const mapSeries = (rows: any[] | null) =>
    (rows || []).map((r) => ({
      name: r.day ? format(new Date(r.day), 'dd MMM') : r.label || '',
      visitors: Number(r.unique_visitors ?? r.visitors ?? 0),
      pageViews: Number(r.page_views ?? 0),
    }));

  const dailyVisitors =
    dailyRaw && dailyRaw.length > 0
      ? mapSeries(dailyRaw)
      : eachDayOfInterval({ start: startOfDay(subDays(now, 29)), end: now }).map((d) => ({
          name: format(d, 'dd MMM'),
          visitors: 0,
          pageViews: 0,
        }));

  const monthlyVisitors =
    sixMonthRaw && sixMonthRaw.length > 0
      ? mapSeries(sixMonthRaw)
      : Array.from({ length: 6 }, (_, i) => ({
          name: format(subMonths(now, 5 - i), 'MMM yyyy'),
          visitors: 0,
          pageViews: 0,
        }));

  const yearlyVisitors =
    yearlyRaw && yearlyRaw.length > 0
      ? mapSeries(yearlyRaw)
      : Array.from({ length: 12 }, (_, i) => ({
          name: format(subMonths(now, 11 - i), 'MMM yy'),
          visitors: 0,
          pageViews: 0,
        }));

  const leadsThisMonthData = (leadsRaw as { created_at: string }[]) || [];
  const usersThisMonthData = (usersRaw as { created_at: string }[]) || [];
  const daysInMonth = eachDayOfInterval({ start: currentMonthStart, end: now });

  const leadsThisMonth = daysInMonth.map((day) => {
    const dayStart = startOfDay(day);
    const dayEnd = endOfDay(day);
    return {
      name: format(day, 'dd MMM'),
      leads: leadsThisMonthData.filter((l) => {
        const d = new Date(l.created_at);
        return d >= dayStart && d <= dayEnd;
      }).length,
    };
  });

  const newUsersThisMonth = daysInMonth.map((day) => {
    const dayStart = startOfDay(day);
    const dayEnd = endOfDay(day);
    return {
      name: format(day, 'dd MMM'),
      users: usersThisMonthData.filter((u) => {
        const d = new Date(u.created_at);
        return d >= dayStart && d <= dayEnd;
      }).length,
    };
  });

  return {
    metrics: {
      totalVisitors: Number(m.lifetime_visitors ?? m.total_visitors ?? 0),
      totalPageViews: Number(m.total_page_views ?? 0),
      visitorsToday: Number(m.visitors_today ?? 0),
      visitorsThisMonth: Number(m.visitors_30d ?? m.visitors_month ?? 0),
      visitorsSixMonths: Number(m.visitors_180d ?? m.visitors_6m ?? 0),
      visitorsThisYear: Number(m.visitors_365d ?? m.visitors_year ?? 0),
      totalUsers: totalUsersCount || 0,
      totalLeads: totalLeadsCount || 0,
      totalEvents: totalEventsCount || 0,
      totalProjects: 0,
      publishedProjects: 0,
    },
    charts: {
      dailyVisitors,
      monthlyVisitors,
      yearlyVisitors,
      leadsThisMonth,
      newUsersThisMonth,
    },
  };
}
