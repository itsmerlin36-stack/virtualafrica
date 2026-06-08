import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, Transaction } from '../../lib/supabase';
import { Wallet, TrendingUp, TrendingDown, RefreshCw, Plus, AlertCircle, CheckCircle } from 'lucide-react';

const AMOUNTS = [5, 10, 20, 50, 100];

export default function WalletPage() {
  const { profile, refreshProfile } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [topupAmount, setTopupAmount] = useState('');
  const [topupLoading, setTopupLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!profile?.id) return;
    supabase.from('transactions').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(30)
      .then(({ data }) => {
        if (data) setTransactions(data as Transaction[]);
        setLoading(false);
      });
  }, [profile?.id]);

  async function handleTopup(e: React.FormEvent) {
    e.preventDefault();
    const amount = parseFloat(topupAmount);
    if (!amount || amount < 1) {
      setMessage({ type: 'error', text: 'Minimum top-up amount is $1.' });
      return;
    }
    setTopupLoading(true);
    setMessage(null);

    const ref = `DEP-${Date.now()}`;
    const { error } = await supabase.from('transactions').insert({
      user_id: profile?.id,
      type: 'credit',
      category: 'deposit',
      amount,
      description: `Wallet top-up`,
      reference: ref,
      status: 'completed',
    });

    if (!error) {
      await supabase.from('profiles').update({ wallet_balance: (profile?.wallet_balance ?? 0) + amount }).eq('id', profile?.id);
      await refreshProfile();
      setMessage({ type: 'success', text: `$${amount.toFixed(2)} added to your wallet!` });
      setTopupAmount('');
      const { data } = await supabase.from('transactions').select('*').eq('user_id', profile?.id).order('created_at', { ascending: false }).limit(30);
      if (data) setTransactions(data as Transaction[]);
    } else {
      setMessage({ type: 'error', text: 'Top-up failed. Please try again.' });
    }
    setTopupLoading(false);
  }

  const totalIn = transactions.filter(t => t.type === 'credit' && t.status === 'completed').reduce((s, t) => s + t.amount, 0);
  const totalOut = transactions.filter(t => t.type === 'debit' && t.status === 'completed').reduce((s, t) => s + t.amount, 0);

  const categoryLabels: Record<string, string> = {
    deposit: 'Deposit',
    number_purchase: 'Number Purchase',
    subscription: 'Subscription',
    refund: 'Refund',
    withdrawal: 'Withdrawal',
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Wallet className="w-6 h-6 text-amber-400" /> Wallet
        </h1>
        <p className="text-slate-400 text-sm mt-1">Manage your balance and view transaction history</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="p-6 bg-gradient-to-br from-green-900/40 to-slate-900 border border-green-500/20 rounded-xl">
          <p className="text-slate-400 text-sm mb-1">Current Balance</p>
          <p className="text-3xl font-bold text-white">${(profile?.wallet_balance ?? 0).toFixed(2)}</p>
          <p className="text-green-400 text-xs mt-2">Available to spend</p>
        </div>
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl">
          <p className="text-slate-400 text-sm mb-1 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-green-400" /> Total Deposited
          </p>
          <p className="text-2xl font-bold text-white">${totalIn.toFixed(2)}</p>
        </div>
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl">
          <p className="text-slate-400 text-sm mb-1 flex items-center gap-1.5">
            <TrendingDown className="w-3.5 h-3.5 text-red-400" /> Total Spent
          </p>
          <p className="text-2xl font-bold text-white">${totalOut.toFixed(2)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top-up */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-green-400" /> Add Funds
          </h2>

          {message && (
            <div className={`flex items-center gap-2 p-3 rounded-lg text-sm mb-4 ${
              message.type === 'success'
                ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                : 'bg-red-500/10 border border-red-500/20 text-red-400'
            }`}>
              {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              {message.text}
            </div>
          )}

          {/* Quick amounts */}
          <div className="grid grid-cols-5 gap-2 mb-4">
            {AMOUNTS.map(a => (
              <button
                key={a}
                onClick={() => setTopupAmount(String(a))}
                className={`py-2 text-sm font-medium rounded-lg transition-colors ${
                  topupAmount === String(a)
                    ? 'bg-green-500 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                ${a}
              </button>
            ))}
          </div>

          <form onSubmit={handleTopup} className="space-y-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
              <input
                type="number"
                min="1"
                step="0.01"
                placeholder="Custom amount"
                value={topupAmount}
                onChange={e => setTopupAmount(e.target.value)}
                className="w-full pl-7 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-green-500 transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={topupLoading || !topupAmount}
              className="w-full py-3 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-400 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {topupLoading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</>
              ) : (
                <><Plus className="w-4 h-4" /> Add Funds</>
              )}
            </button>
          </form>

          <p className="text-slate-500 text-xs mt-3 text-center">
            This is a demo. No real payment is processed.
          </p>
        </div>

        {/* Transaction history */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Transaction History</h2>
            <button onClick={() => { setLoading(true); supabase.from('transactions').select('*').eq('user_id', profile?.id).order('created_at', { ascending: false }).limit(30).then(({ data }) => { if (data) setTransactions(data as Transaction[]); setLoading(false); }); }}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-12 bg-slate-800 rounded-lg animate-pulse" />)}
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-8">
              <Wallet className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {transactions.map(tx => (
                <div key={tx.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center ${tx.type === 'credit' ? 'bg-green-500/15' : 'bg-red-500/15'}`}>
                      {tx.type === 'credit'
                        ? <TrendingUp className="w-3.5 h-3.5 text-green-400" />
                        : <TrendingDown className="w-3.5 h-3.5 text-red-400" />
                      }
                    </div>
                    <div className="min-w-0">
                      <p className="text-white text-xs font-medium truncate">{categoryLabels[tx.category] || tx.category}</p>
                      <p className="text-slate-500 text-xs">{new Date(tx.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <p className={`font-semibold text-sm flex-shrink-0 ml-2 ${tx.type === 'credit' ? 'text-green-400' : 'text-red-400'}`}>
                    {tx.type === 'credit' ? '+' : '-'}${tx.amount.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
