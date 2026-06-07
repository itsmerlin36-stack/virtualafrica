import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { LayoutDashboard, Users, Phone, DollarSign, MessageSquare, TrendingUp } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalNumbers: 0,
    activeNumbers: 0,
    totalRevenue: 0,
    totalSms: 0,
    openTickets: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      const [users, numbers, activeNums, revenue, sms, tickets] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('virtual_numbers').select('id', { count: 'exact', head: true }),
        supabase.from('virtual_numbers').select('id', { count: 'exact', head: true }).eq('status', 'rented'),
        supabase.from('transactions').select('amount').eq('type', 'credit').eq('status', 'completed'),
        supabase.from('sms_messages').select('id', { count: 'exact', head: true }),
        supabase.from('support_tickets').select('id', { count: 'exact', head: true }).eq('status', 'open'),
      ]);
      const totalRevenue = (revenue.data ?? []).reduce((s, t) => s + (t.amount ?? 0), 0);
      setStats({
        totalUsers: users.count ?? 0,
        totalNumbers: numbers.count ?? 0,
        activeNumbers: activeNums.count ?? 0,
        totalRevenue,
        totalSms: sms.count ?? 0,
        openTickets: tickets.count ?? 0,
      });
      setLoading(false);
    }
    loadStats();
  }, []);

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Total Numbers', value: stats.totalNumbers, icon: Phone, color: 'text-green-400', bg: 'bg-green-400/10' },
    { label: 'Active Rentals', value: stats.activeNumbers, icon: TrendingUp, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { label: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: DollarSign, color: 'text-amber-400', bg: 'bg-amber-400/10' },
    { label: 'SMS Processed', value: stats.totalSms, icon: MessageSquare, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
    { label: 'Open Tickets', value: stats.openTickets, icon: LayoutDashboard, color: 'text-red-400', bg: 'bg-red-400/10' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Admin Overview</h1>
        <p className="text-slate-400 text-sm mt-1">Platform statistics and health</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(card => (
          <div key={card.label} className="p-5 bg-slate-900 border border-slate-800 rounded-xl">
            {loading ? (
              <div className="space-y-2">
                <div className="h-9 w-9 bg-slate-800 rounded-lg animate-pulse" />
                <div className="h-7 w-20 bg-slate-800 rounded animate-pulse" />
                <div className="h-4 w-24 bg-slate-800 rounded animate-pulse" />
              </div>
            ) : (
              <>
                <div className={`w-9 h-9 ${card.bg} rounded-lg flex items-center justify-center mb-3`}>
                  <card.icon className={`w-4 h-4 ${card.color}`} />
                </div>
                <p className="text-2xl font-bold text-white">{card.value}</p>
                <p className="text-slate-400 text-xs mt-1">{card.label}</p>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
