import { useEffect, useState } from 'react';
import { supabase, Transaction } from '../../lib/supabase';
import { CreditCard, Search, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';

const CATEGORY_LABELS: Record<string, string> = {
  deposit: 'Deposit',
  number_purchase: 'Number Purchase',
  subscription: 'Subscription',
  refund: 'Refund',
  withdrawal: 'Withdrawal',
};

export default function AdminPayments() {
  const [transactions, setTransactions] = useState<(Transaction & { profiles?: { full_name: string; email: string } })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  async function loadData() {
    setLoading(true);
    const { data } = await supabase
      .from('transactions')
      .select('*, profiles(full_name, email)')
      .order('created_at', { ascending: false })
      .limit(200);
    if (data) setTransactions(data as any);
    setLoading(false);
  }

  useEffect(() => { loadData(); }, []);

  const filtered = transactions.filter(t => {
    if (typeFilter !== 'all' && t.type !== typeFilter) return false;
    if (search) {
      const term = search.toLowerCase();
      const name = (t.profiles?.full_name ?? '').toLowerCase();
      const email = (t.profiles?.email ?? '').toLowerCase();
      if (!name.includes(term) && !email.includes(term) && !t.description?.toLowerCase().includes(term)) return false;
    }
    return true;
  });

  const totalIn = transactions.filter(t => t.type === 'credit' && t.status === 'completed').reduce((s, t) => s + t.amount, 0);
  const totalOut = transactions.filter(t => t.type === 'debit' && t.status === 'completed').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-amber-400" /> Payments
          </h1>
          <p className="text-slate-400 text-sm mt-1">{transactions.length} transactions</p>
        </div>
        <button onClick={loadData} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-3">
          <div className="w-9 h-9 bg-green-500/10 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-green-400" />
          </div>
          <div>
            <p className="text-slate-400 text-xs">Total Revenue</p>
            <p className="text-white font-bold text-lg">${totalIn.toFixed(2)}</p>
          </div>
        </div>
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-3">
          <div className="w-9 h-9 bg-red-500/10 rounded-lg flex items-center justify-center">
            <TrendingDown className="w-4 h-4 text-red-400" />
          </div>
          <div>
            <p className="text-slate-400 text-xs">Total Debits</p>
            <p className="text-white font-bold text-lg">${totalOut.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input type="text" placeholder="Search by user or description..." value={search} onChange={e => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-amber-500 w-72" />
        </div>
        <div className="flex bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
          {['all', 'credit', 'debit'].map(t => (
            <button key={t} onClick={() => setTypeFilter(t)}
              className={`px-4 py-2 text-xs font-medium capitalize transition-colors ${typeFilter === t ? 'bg-amber-500 text-white' : 'text-slate-400 hover:text-white'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/30">
                <th className="text-left px-4 py-3 text-slate-400 font-medium">User</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Category</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Description</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Amount</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                [...Array(8)].map((_, i) => <tr key={i}>{[...Array(6)].map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-slate-800 rounded animate-pulse" /></td>)}</tr>)
              ) : filtered.map(tx => (
                <tr key={tx.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-white text-xs font-medium">{(tx.profiles as any)?.full_name ?? 'Unknown'}</p>
                    <p className="text-slate-500 text-xs">{(tx.profiles as any)?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-300 text-xs">{CATEGORY_LABELS[tx.category] || tx.category}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs max-w-[200px] truncate">{tx.description}</td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold ${tx.type === 'credit' ? 'text-green-400' : 'text-red-400'}`}>
                      {tx.type === 'credit' ? '+' : '-'}${tx.amount.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${
                      tx.status === 'completed' ? 'bg-green-500/10 text-green-400' :
                      tx.status === 'pending' ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'
                    }`}>{tx.status}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{new Date(tx.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 && <div className="text-center py-8 text-slate-500 text-sm">No transactions found</div>}
      </div>
    </div>
  );
}
