'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';

interface DashboardChartsProps {
  dailyVisitors?: any[];
  monthlyVisitors?: any[];
  yearlyVisitors?: any[];
  leadsThisMonth: any[];
  newUsersThisMonth: any[];
}

export function DashboardCharts({
  leadsThisMonth,
  newUsersThisMonth,
}: DashboardChartsProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      {/* Leads This Month - Line Chart */}
      <div className="bg-warm-black border border-gold/15 rounded-xl p-6 shadow-sm min-w-0">
        <div className="mb-6">
          <h3 className="font-cormorant text-xl font-bold text-ivory">Service Enquiries This Month</h3>
          <p className="text-[10px] text-muted uppercase tracking-wider mt-1">
            Visitors who opted for a service (daily progression)
          </p>
        </div>
        <div className="h-64 w-full min-w-0">
          {mounted && leadsThisMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={256} minWidth={0}>
              <LineChart data={leadsThisMonth} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d4af37" opacity={0.08} vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f1f1f',
                    borderColor: 'rgba(212, 175, 55, 0.2)',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: '#d4af37' }}
                />
                <Line
                  type="monotone"
                  dataKey="leads"
                  name="Enquiries"
                  stroke="#d4af37"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#1a1a1a', stroke: '#d4af37', strokeWidth: 1.5 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-muted">
              {mounted ? 'No enquiry data for this month.' : 'Loading chart...'}
            </div>
          )}
        </div>
      </div>

      {/* New Users This Month - Bar Chart */}
      <div className="bg-warm-black border border-gold/15 rounded-xl p-6 shadow-sm min-w-0">
        <div className="mb-6">
          <h3 className="font-cormorant text-xl font-bold text-ivory">Registered Visitors This Month</h3>
          <p className="text-[10px] text-muted uppercase tracking-wider mt-1">
            New account registrations (daily progression)
          </p>
        </div>
        <div className="h-64 w-full min-w-0">
          {mounted && newUsersThisMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={256} minWidth={0}>
              <BarChart data={newUsersThisMonth} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3b82f6" opacity={0.08} vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f1f1f',
                    borderColor: 'rgba(59, 130, 246, 0.2)',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: '#3b82f6' }}
                />
                <Bar dataKey="users" name="Registrations" fill="url(#blueGradient)" radius={[3, 3, 0, 0]} />
                <defs>
                  <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.3} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-muted">
              {mounted ? 'No registration data for this month.' : 'Loading chart...'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
