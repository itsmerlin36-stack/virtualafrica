import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, VirtualNumber, Country } from '../../lib/supabase';
import { Phone, Calendar, AlertCircle, RefreshCw, XCircle, CheckCircle } from 'lucide-react';

export default function MyNumbers() {
  const { profile, refreshProfile } = useAuth();
  const [numbers, setNumbers] = useState<VirtualNumber[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function loadNumbers() {
    const { data } = await supabase
      .from('virtual_numbers')
      .select('*, countries(*)')
      .eq('owner_id', profile?.id)
      .eq('status', 'rented');
    if (data) setNumbers(data as VirtualNumber[]);
    setLoading(false);
  }

  useEffect(() => {
    if (profile?.id) loadNumbers();
  }, [profile?.id]);

  async function handleCancel(number: VirtualNumber) {
    if (!confirm(`Cancel number ${number.number}? You will lose access immediately.`)) return;
    setCancelling(number.id);
    const { error } = await supabase.from('virtual_numbers').update({
      status: 'available',
      owner_id: null,
      expires_at: null,
    }).eq('id', number.id);

    await supabase.from('subscriptions').update({ status: 'cancelled' })
      .eq('virtual_number_id', number.id).eq('user_id', profile?.id).eq('status', 'active');

    setCancelling(null);
    if (!error) {
      setMessage({ type: 'success', text: `Number ${number.number} cancelled.` });
      loadNumbers();
    } else {
      setMessage({ type: 'error', text: 'Failed to cancel number.' });
    }
  }

  const isExpiringSoon = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    const diff = new Date(expiresAt).getTime() - Date.now();
    return diff < 7 * 24 * 60 * 60 * 1000;
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Phone className="w-6 h-6 text-green-400" /> My Numbers
          </h1>
          <p className="text-slate-400 text-sm mt-1">Manage your active virtual numbers</p>
        </div>
        <button onClick={() => { setLoading(true); loadNumbers(); }} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {message && (
        <div className={`flex items-center gap-2 p-3 rounded-xl text-sm mb-6 ${
          message.type === 'success'
            ? 'bg-green-500/10 border border-green-500/20 text-green-400'
            : 'bg-red-500/10 border border-red-500/20 text-red-400'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {message.text}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-24 bg-slate-900 rounded-xl animate-pulse" />)}
        </div>
      ) : numbers.length === 0 ? (
        <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-xl">
          <Phone className="w-10 h-10 text-slate-700 mx-auto mb-3" />
          <p className="text-white font-medium mb-1">No active numbers</p>
          <p className="text-slate-400 text-sm mb-4">Purchase a virtual number to get started</p>
          <a href="/dashboard/buy-number" className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 text-white text-sm font-medium rounded-lg hover:bg-green-400 transition-colors">
            Buy a Number
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {numbers.map(number => {
            const country = number.countries as Country | undefined;
            const expiring = isExpiringSoon(number.expires_at);
            return (
              <div key={number.id} className={`p-5 bg-slate-900 border rounded-xl transition-all ${expiring ? 'border-amber-500/30' : 'border-slate-800'}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center text-2xl">
                      {country?.flag_emoji}
                    </div>
                    <div>
                      <p className="text-white font-mono font-semibold text-lg">{number.number}</p>
                      <p className="text-slate-400 text-sm">{country?.name} · {country?.dial_code}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                      expiring ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-green-500/10 text-green-400'
                    }`}>
                      {expiring ? <AlertCircle className="w-3 h-3" /> : <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />}
                      {expiring ? 'Expiring soon' : 'Active'}
                    </div>

                    {number.expires_at && (
                      <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                        <Calendar className="w-3.5 h-3.5" />
                        Expires {new Date(number.expires_at).toLocaleDateString()}
                      </div>
                    )}

                    <div className="text-green-400 text-sm font-semibold">
                      ${number.monthly_price.toFixed(2)}/mo
                    </div>

                    <button
                      onClick={() => handleCancel(number)}
                      disabled={cancelling === number.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/10 transition-colors disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      {cancelling === number.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
