import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { BarChart3, TrendingUp, Users, Phone, MessageSquare, DollarSign } from 'lucide-react';

export default function AdminReports() {
  const [data, setData] = useState({
    userGrowth: [] as { month: string; count: number }[],
    revenueByMonth: [] as { month: string; revenue: number }[],
    topCountries: [] as { name: string; code: string; flag_emoji: string; count: number }[],
    numberStats: { total: 0, available: 0, rented: 0 },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReports() {
      const [numStats, topCountries] = await Promise.all([
        supabase.from('virtual_numbers').select('status'),
        supabase.from('virtual_numbers')
          .select('country_code, countries(name, flag_emoji, code)')
          .eq('status', 'rented'),
      ]);

      const numbers = numStats.data ?? [];
      const available = numbers.filter(n => n.status === 'available').length;
      const rented = numbers.filter(n => n.status === 'rented').length;

      const countryCounts: Record<string, { name: string; code: string; flag_emoji: string; count: number }> = {};
      (topCountries.data ?? []).forEach((n: any) => {
        const code = n.country_code;
        if (!countryCounts[code]) {
          countryCounts[code] = {
            name: n.countries?.name ?? code,
            code,
            flag_emoji: n.countries?.flag_emoji ?? '',
            count: 0,
          };
        }
        countryCounts[code].count++;
      });
      const top = Object.values(countryCounts).sort((a, b) => b.count - a.count).slice(0, 5);

      setData({
        userGrowth: [],
        revenueByMonth: [],
        topCountries: top,
        numberStats: { total: numbers.length, available, rented },
      });
      setLoading(false);
    }
    loadReports();
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-amber-400" /> Reports
        </h1>
        <p className="text-slate-400 text-sm mt-1">Platform analytics and insights</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Numbers', value: data.numberStats.total, icon: Phone, color: 'text-green-400', bg: 'bg-green-400/10' },
          { label: 'Available', value: data.numberStats.available, icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-400/10' },
          { label: 'Rented', value: data.numberStats.rented, icon: Users, color: 'text-amber-400', bg: 'bg-amber-400/10' },
        ].map(card => (
          <div key={card.label} className="p-5 bg-slate-900 border border-slate-800 rounded-xl">
            {loading ? (
              <div className="space-y-2"><div className="h-9 w-9 bg-slate-800 rounded-lg animate-pulse" /><div className="h-7 w-16 bg-slate-800 rounded animate-pulse" /></div>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Countries */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Phone className="w-4 h-4 text-amber-400" /> Most Popular Countries
          </h2>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3,4,5].map(i => <div key={i} className="h-10 bg-slate-800 rounded animate-pulse" />)}
            </div>
          ) : data.topCountries.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No rental data yet</p>
          ) : (
            <div className="space-y-2">
              {data.topCountries.map((c, i) => (
                <div key={c.code} className="flex items-center gap-3">
                  <span className="text-slate-500 text-xs w-4">{i + 1}</span>
                  <span className="text-xl">{c.flag_emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white text-sm">{c.name}</span>
                      <span className="text-slate-400 text-xs">{c.count} rented</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full"
                        style={{ width: `${(c.count / (data.topCountries[0]?.count || 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Number utilization */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-amber-400" /> Number Utilization
          </h2>
          {loading ? (
            <div className="space-y-3">{[1,2].map(i => <div key={i} className="h-14 bg-slate-800 rounded animate-pulse" />)}</div>
          ) : (
            <div className="space-y-4">
              {[
                { label: 'Available', count: data.numberStats.available, total: data.numberStats.total, color: 'bg-green-500' },
                { label: 'Rented', count: data.numberStats.rented, total: data.numberStats.total, color: 'bg-blue-500' },
              ].map(item => (
                <div key={item.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-slate-300 text-sm">{item.label}</span>
                    <span className="text-white font-medium text-sm">{item.count} ({item.total > 0 ? Math.round((item.count / item.total) * 100) : 0}%)</span>
                  </div>
                  <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-700`}
                      style={{ width: `${item.total > 0 ? (item.count / item.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
